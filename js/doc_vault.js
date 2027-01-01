// ============================================================================
// DEA (SE) MUZAFFARGARH PORTAL — STI / STAFF DOCUMENT VAULT (v2.7)
// Phase 1: STIs First -> Phase 2: Regular Staff
// Features:
//  - Standard 7-document checklist per STI
//  - Auto-sorted on 5 TB Google Drive:
//      STI_Document_Vault / <EMIS> - <School Name> / <Staff Name> (<CNIC>) /
//  - 3 MB mobile cap
//  - In-browser Auto-Blur, Darkness & Low-Resolution rejection via pdf.js & Canvas
//  - School Head Verify / Return with Remarks workflow
//  - DEO District Compliance Dashboard + 1-click Delete (Supabase + Drive)
// ============================================================================

const STI_VAULT_CHECKLIST = [
  { key: 'CNIC', label: 'CNIC (Front & Back)', required: true },
  { key: 'Offer_Appointment_Letter', label: 'Offer / Appointment Letter', required: true },
  { key: 'Joining_Report', label: 'Joining Report', required: true },
  { key: 'Degrees', label: 'Academic & Professional Degrees', required: true },
  { key: 'Domicile', label: 'Domicile Certificate', required: true },
  { key: 'Bank_IBAN_Proof', label: 'Bank Account / IBAN Proof', required: true },
  { key: 'Affidavit', label: 'Affidavit / Undertaking', required: true }
];

const STI_VAULT_MAX_BYTES = 3 * 1024 * 1024; // 3 MB mobile cap

function getVaultWebhookUrl() {
  return (typeof PST_DRIVE_WEBHOOK_URL !== 'undefined' && PST_DRIVE_WEBHOOK_URL)
    ? PST_DRIVE_WEBHOOK_URL
    : 'https://script.google.com/macros/s/AKfycbyZXAb2oNPVNL_r6-JSbfk-foWgUUdxW-4-qAKRgdbxUnhfRuKj5W3AYe6vhk04OOuK/exec';
}

// --- IN-BROWSER DOCUMENT QUALITY ANALYZER (BLUR, DARKNESS & LOW-RES) ---
function analyzeCanvasQuality(canvas) {
  const w = canvas.width;
  const h = canvas.height;
  if (w < 420 || h < 300) {
    return { ok: false, score: 20, reason: `Image resolution too low (${w}×${h}px). Please upload a clearer scan/photo.` };
  }
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  // Sample downscaled copy for fast Laplacian variance + brightness on mobile
  const sw = Math.min(w, 600);
  const sh = Math.max(1, Math.round(h * (sw / w)));
  const tmp = document.createElement('canvas');
  tmp.width = sw;
  tmp.height = sh;
  const tctx = tmp.getContext('2d', { willReadFrequently: true });
  tctx.drawImage(canvas, 0, 0, sw, sh);
  const data = tctx.getImageData(0, 0, sw, sh).data;

  const gray = new Float32Array(sw * sh);
  let sumLum = 0;
  for (let i = 0, p = 0; i < data.length; i += 4, p++) {
    const lum = 0.299 * data[i] + 0.587 * data[i + 1] + 0.114 * data[i + 2];
    gray[p] = lum;
    sumLum += lum;
  }
  const avgLum = sumLum / (sw * sh);
  if (avgLum < 58) {
    return { ok: false, score: 25, reason: 'Document photo is too dark. Please retake in bright light or use a scanner app.' };
  }

  // Laplacian variance (sharpness measure)
  let lapSum = 0;
  let lapSqSum = 0;
  let count = 0;
  for (let y = 1; y < sh - 1; y++) {
    for (let x = 1; x < sw - 1; x++) {
      const idx = y * sw + x;
      const lap = 4 * gray[idx] - gray[idx - 1] - gray[idx + 1] - gray[idx - sw] - gray[idx + sw];
      lapSum += lap;
      lapSqSum += lap * lap;
      count++;
    }
  }
  const mean = lapSum / Math.max(1, count);
  const variance = (lapSqSum / Math.max(1, count)) - (mean * mean);
  if (variance < 32) {
    return { ok: false, score: 30, reason: 'Document appears blurry or out of focus. Please hold the camera steady and upload a sharp image/PDF.' };
  }
  const score = Math.min(100, Math.max(65, Math.round(60 + Math.min(40, variance / 8))));
  return { ok: true, score, reason: 'Clear & legible' };
}

async function verifyUploadedDocQuality(file) {
  if (!file) return { ok: false, score: 0, reason: 'No file selected.' };
  if (file.size > STI_VAULT_MAX_BYTES) {
    return { ok: false, score: 0, reason: `File is ${(file.size / (1024 * 1024)).toFixed(2)} MB — maximum allowed size is 3 MB.` };
  }
  const isPdf = file.type === 'application/pdf' || /\.pdf$/i.test(file.name);
  const isImg = /^image\/(jpeg|jpg|png|webp)$/i.test(file.type) || /\.(jpe?g|png|webp)$/i.test(file.name);
  if (!isPdf && !isImg) {
    return { ok: false, score: 0, reason: 'Only PDF, JPG, or PNG files are accepted.' };
  }

  try {
    const canvas = document.createElement('canvas');
    if (isPdf) {
      if (typeof pdfjsLib === 'undefined') return { ok: true, score: 90, reason: 'PDF accepted' };
      pdfjsLib.GlobalWorkerOptions.workerSrc = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';
      const buf = await file.arrayBuffer();
      const pdf = await pdfjsLib.getDocument({ data: buf }).promise;
      const page = await pdf.getPage(1);
      const vp = page.getViewport({ scale: 1.35 });
      canvas.width = Math.round(vp.width);
      canvas.height = Math.round(vp.height);
      await page.render({ canvasContext: canvas.getContext('2d'), viewport: vp }).promise;
      return analyzeCanvasQuality(canvas);
    } else {
      const url = URL.createObjectURL(file);
      try {
        const img = await new Promise((resolve, reject) => {
          const im = new Image();
          im.onload = () => resolve(im);
          im.onerror = reject;
          im.src = url;
        });
        canvas.width = img.naturalWidth;
        canvas.height = img.naturalHeight;
        canvas.getContext('2d').drawImage(img, 0, 0);
        return analyzeCanvasQuality(canvas);
      } finally {
        URL.revokeObjectURL(url);
      }
    }
  } catch (e) {
    return { ok: false, score: 0, reason: 'Could not read document file. Please upload a valid, uncorrupted PDF or image.' };
  }
}

function fileToBase64Vault(file) {
  return new Promise((resolve, reject) => {
    const r = new FileReader();
    r.onload = () => resolve(String(r.result || '').split(',')[1] || '');
    r.onerror = reject;
    r.readAsDataURL(file);
  });
}

async function uploadDocToStiVault(staffRec, docKey, file, statusEl) {
  const sch = getSchoolById(staffRec.school_id);
  const emis = String(sch?.emis_code || staffRec.emis_code || '').trim();
  const schoolFolder = `${emis} - ${sch?.school_name || 'School'}`;
  const staffFolder = `${staffRec.name || 'Staff'} (${staffRec.cnic || staffRec.personal_no || 'ID'})`;
  const ext = (file.name.split('.').pop() || 'pdf').toLowerCase();
  const cleanFileName = `${docKey}_${String(staffRec.name || 'Staff').replace(/[^a-zA-Z0-9]+/g, '_')}.${ext}`;

  if (statusEl) statusEl.textContent = 'Checking document clarity, brightness & resolution...';
  const quality = await verifyUploadedDocQuality(file);
  if (!quality.ok) {
    throw new Error(quality.reason);
  }

  if (statusEl) statusEl.textContent = `Quality Passed (${quality.score}/100) — Uploading to Google Drive...`;
  const base64 = await fileToBase64Vault(file);
  const webhookRes = await fetch(getVaultWebhookUrl(), {
    method: 'POST',
    headers: { 'Content-Type': 'text/plain;charset=utf-8' },
    body: JSON.stringify({
      action: 'upload',
      module_title: 'STI_Document_Vault',
      school_folder: schoolFolder,
      staff_folder: staffFolder,
      filename: cleanFileName,
      mimeType: file.type || 'application/pdf',
      base64
    })
  });
  const json = await webhookRes.json();
  if (!json || !json.ok || !json.fileUrl) {
    throw new Error((json && json.error) || 'Drive upload failed');
  }

  // Delete previous Drive file if replacing
  if (!Array.isArray(state.stiDocumentVault)) state.stiDocumentVault = [];
  const existing = state.stiDocumentVault.find(d => d.staff_id === staffRec.id && d.doc_type === docKey);
  if (existing && existing.file_url) {
    fetch(getVaultWebhookUrl(), {
      method: 'POST',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify({ action: 'delete', fileUrl: existing.file_url })
    }).catch(() => {});
  }

  const rec = {
    id: existing ? existing.id : (crypto.randomUUID ? crypto.randomUUID() : ('vault-' + Date.now())),
    school_id: staffRec.school_id,
    emis_code: emis,
    staff_id: staffRec.id,
    staff_name: staffRec.name || '',
    cnic_no: staffRec.cnic || '',
    staff_group: staffRec.group || 'STI',
    doc_type: docKey,
    file_url: json.fileUrl,
    file_name: cleanFileName,
    file_size_kb: Math.max(1, Math.round(file.size / 1024)),
    quality_score: quality.score,
    verify_status: session?.role === 'school' || session?.role === 'deo' ? 'Verified' : 'Pending',
    head_remarks: '',
    uploaded_by_role: session?.role || 'staff',
    uploaded_at: new Date().toISOString(),
    verified_at: (session?.role === 'school' || session?.role === 'deo') ? new Date().toISOString() : null
  };

  if (existing) {
    Object.assign(existing, rec);
  } else {
    state.stiDocumentVault.push(rec);
  }
  saveState();
  await sbWrite('sti_document_vault', rec, 'staff_id,doc_type');
  return rec;
}

async function updateVaultDocStatus(docId, newStatus, remarks = '') {
  const doc = (state.stiDocumentVault || []).find(d => d.id === docId);
  if (!doc) return;
  doc.verify_status = newStatus;
  doc.head_remarks = remarks;
  doc.verified_at = newStatus === 'Verified' ? new Date().toISOString() : null;
  saveState();
  await sbUpdate('sti_document_vault', doc.id, {
    verify_status: doc.verify_status,
    head_remarks: doc.head_remarks,
    verified_at: doc.verified_at
  });
  if (typeof updateAccordionGroupBadges === 'function') updateAccordionGroupBadges();
  renderDocumentVault();
  toast(newStatus === 'Verified' ? 'Document verified ✓' : 'Document returned to staff for re-upload', 'info');
}

async function deleteVaultDoc(docId) {
  const doc = (state.stiDocumentVault || []).find(d => d.id === docId);
  if (!doc) return;
  confirmAction('Delete Vault Document', `Delete "${doc.doc_type}" for ${doc.staff_name}? This will also move the file to Google Drive Trash.`, async () => {
    if (doc.file_url) {
      fetch(getVaultWebhookUrl(), {
        method: 'POST',
        headers: { 'Content-Type': 'text/plain;charset=utf-8' },
        body: JSON.stringify({ action: 'delete', fileUrl: doc.file_url })
      }).catch(() => {});
    }
    state.stiDocumentVault = (state.stiDocumentVault || []).filter(d => d.id !== docId);
    saveState();
    await sbRemove('sti_document_vault', docId);
    if (typeof updateAccordionGroupBadges === 'function') updateAccordionGroupBadges();
    renderDocumentVault();
    toast('Document deleted from Vault & Google Drive');
  });
}

let vaultPhaseFilter = 'STI';
let vaultSearchQuery = '';

function renderDocumentVault() {
  if (!Array.isArray(state.stiDocumentVault)) state.stiDocumentVault = [];
  const role = session?.role || 'deo';
  const main = document.getElementById('main-content');

  // --- STAFF / STI SELF VIEW ---
  if (role === 'staff') {
    const me = getCurrentStaffRecord();
    if (!me) {
      main.innerHTML = `<div class="glass-surface rounded-xl p-6 text-center text-xs text-slate-500">Staff record not found.</div>`;
      return;
    }
    const myDocs = state.stiDocumentVault.filter(d => d.staff_id === me.id);
    const verifiedCount = myDocs.filter(d => d.verify_status === 'Verified').length;

    main.innerHTML = `
      <div class="space-y-4">
        <div class="glass-surface rounded-2xl p-5 border-l-4 border-emerald-600 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 class="text-base font-extrabold text-slate-900">My Document Vault (${escapeHtml(me.name)})</h3>
            <p class="text-xs text-slate-600 mt-0.5">Upload clear, sharp PDF or JPG/PNG files (max 3 MB each). Blurry or dark photos are automatically rejected.</p>
          </div>
          <div class="px-3.5 py-2 rounded-xl bg-emerald-50 border border-emerald-200 text-xs font-extrabold text-emerald-800">
            ${verifiedCount} / ${STI_VAULT_CHECKLIST.length} Verified
          </div>
        </div>
        <div class="grid grid-cols-1 md:grid-cols-2 gap-3">
          ${STI_VAULT_CHECKLIST.map(item => {
            const doc = myDocs.find(d => d.doc_type === item.key);
            const badge = !doc
              ? `<span class="px-2 py-0.5 rounded-full text-[10px] font-bold bg-slate-100 text-slate-600">Pending Upload</span>`
              : doc.verify_status === 'Verified'
                ? `<span class="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-800">Verified ✓</span>`
                : doc.verify_status === 'Returned'
                  ? `<span class="px-2 py-0.5 rounded-full text-[10px] font-bold bg-rose-100 text-rose-700">Returned — Re-upload</span>`
                  : `<span class="px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-100 text-amber-800">Awaiting Head Verification</span>`;
            return `
              <div class="glass-surface rounded-xl p-4 space-y-2.5">
                <div class="flex items-center justify-between gap-2">
                  <div class="text-xs font-bold text-slate-900">${escapeHtml(item.label)}</div>
                  ${badge}
                </div>
                ${doc && doc.head_remarks ? `<div class="text-[11px] text-rose-700 bg-rose-50 border border-rose-200 rounded-lg px-2.5 py-1.5"><strong>Head Remarks:</strong> ${escapeHtml(doc.head_remarks)}</div>` : ''}
                <div class="flex flex-wrap items-center justify-between gap-2 pt-1">
                  ${doc ? `<a href="${escapeHtml(doc.file_url)}" target="_blank" rel="noopener noreferrer" class="text-[11px] font-semibold text-emerald-700 hover:underline flex items-center gap-1"><i data-lucide="external-link" class="w-3.5 h-3.5"></i> View Uploaded (${doc.file_size_kb} KB)</a>` : `<span class="text-[11px] text-slate-400">No file uploaded yet</span>`}
                  <label class="px-3 py-1.5 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white text-[11px] font-semibold cursor-pointer">
                    ${doc ? 'Replace File' : 'Upload File'}
                    <input type="file" accept=".pdf,image/jpeg,image/png,image/webp" class="hidden" data-vault-upload-staff="${me.id}" data-vault-upload-doc="${item.key}" />
                  </label>
                </div>
                <div id="vault-status-${me.id}-${item.key}" class="hidden text-[11px] font-semibold text-emerald-700"></div>
              </div>
            `;
          }).join('')}
        </div>
      </div>
    `;
    bindVaultUploadInputs();
    lucide.createIcons();
    return;
  }

  // --- DEO & SCHOOL HEAD VIEW ---
  const visibleStaff = getVisibleStaff().filter(s => vaultPhaseFilter === 'All' ? true : (vaultPhaseFilter === 'STI' ? s.group === 'STI' : s.group !== 'STI'));
  const schoolMap = new Map(state.schools.map(s => [s.id, s]));
  const q = vaultSearchQuery.toLowerCase();
  const filtered = visibleStaff.filter(st => {
    if (!q) return true;
    const sch = schoolMap.get(st.school_id);
    return (st.name || '').toLowerCase().includes(q) ||
      (st.cnic || '').includes(q) ||
      (sch?.school_name || '').toLowerCase().includes(q) ||
      (sch?.emis_code || '').includes(q);
  });

  const totalReq = filtered.length * STI_VAULT_CHECKLIST.length;
  const staffIdSet = new Set(filtered.map(s => s.id));
  const matchingDocs = state.stiDocumentVault.filter(d => staffIdSet.has(d.staff_id));
  const totalUploaded = matchingDocs.length;
  const totalVerified = matchingDocs.filter(d => d.verify_status === 'Verified').length;
  const totalPendingVerify = matchingDocs.filter(d => d.verify_status === 'Pending').length;

  const rowsHtml = filtered.slice(0, 120).map(st => {
    const sch = schoolMap.get(st.school_id);
    const docs = state.stiDocumentVault.filter(d => d.staff_id === st.id);
    const vCount = docs.filter(d => d.verify_status === 'Verified').length;
    const pCount = docs.filter(d => d.verify_status === 'Pending').length;
    const pct = Math.round((vCount / STI_VAULT_CHECKLIST.length) * 100);
    return `
      <tr class="hover:bg-slate-50 border-b border-slate-100 text-xs">
        <td class="px-3 py-2.5 font-semibold text-slate-900">
          ${escapeHtml(st.name)}
          <div class="text-[11px] text-slate-500">${escapeHtml(formatFatherRelation(st.gender, st.parentage))} • <span class="font-mono">${escapeHtml(st.cnic || '-')}</span></div>
        </td>
        <td class="px-3 py-2.5">${escapeHtml(sch?.school_name || '-')}<div class="text-[10px] font-mono text-slate-400">${escapeHtml(sch?.emis_code || '')}</div></td>
        <td class="px-3 py-2.5"><span class="px-2 py-0.5 rounded-full text-[10px] font-bold ${st.group==='STI'?'bg-amber-100 text-amber-800':'bg-emerald-100 text-emerald-800'}">${escapeHtml(st.group)}</span></td>
        <td class="px-3 py-2.5">
          <div class="flex items-center gap-2">
            <div class="w-20 h-2 rounded-full bg-slate-200 overflow-hidden"><div class="h-full bg-emerald-600" style="width:${pct}%"></div></div>
            <span class="font-bold text-slate-700">${vCount}/${STI_VAULT_CHECKLIST.length}</span>
          </div>
          ${pCount > 0 ? `<div class="text-[10px] text-amber-700 font-bold mt-0.5">${pCount} awaiting verification</div>` : ''}
        </td>
        <td class="px-3 py-2.5 text-right whitespace-nowrap">
          <button data-open-staff-vault="${st.id}" class="px-3 py-1.5 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white text-[11px] font-semibold">Manage Docs (${docs.length}/${STI_VAULT_CHECKLIST.length})</button>
        </td>
      </tr>
    `;
  }).join('');

  main.innerHTML = `
    <div class="space-y-4">
      <div class="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <div class="glass-surface rounded-xl p-3.5 shadow-sm">
          <div class="text-[11px] font-semibold text-slate-500 uppercase">Target Staff (${escapeHtml(vaultPhaseFilter)})</div>
          <div class="text-xl font-extrabold text-slate-900 mt-1">${filtered.length}</div>
        </div>
        <div class="glass-surface rounded-xl p-3.5 shadow-sm">
          <div class="text-[11px] font-semibold text-blue-700 uppercase">Uploaded Docs</div>
          <div class="text-xl font-extrabold text-blue-700 mt-1">${totalUploaded} <span class="text-xs font-semibold text-slate-400">/ ${totalReq}</span></div>
        </div>
        <div class="glass-surface rounded-xl p-3.5 shadow-sm">
          <div class="text-[11px] font-semibold text-emerald-700 uppercase">Verified Docs</div>
          <div class="text-xl font-extrabold text-emerald-700 mt-1">${totalVerified}</div>
        </div>
        <div class="glass-surface rounded-xl p-3.5 shadow-sm">
          <div class="text-[11px] font-semibold text-amber-700 uppercase">Awaiting Head Verify</div>
          <div class="text-xl font-extrabold text-amber-700 mt-1">${totalPendingVerify}</div>
        </div>
      </div>

      <div class="glass-surface rounded-xl shadow-sm overflow-hidden">
        <div class="p-4 border-b border-slate-200 flex flex-wrap items-center justify-between gap-3">
          <div class="flex flex-wrap items-center gap-2 flex-1">
            <input id="vault-search" value="${escapeHtml(vaultSearchQuery)}" placeholder="Search Staff Name, CNIC, School, EMIS..." class="w-full max-w-xs px-3 py-2 border border-slate-300 rounded-lg text-xs outline-none focus:ring-2 focus:ring-emerald-600" />
            <select id="vault-phase-filter" class="px-3 py-2 border border-slate-300 rounded-lg text-xs font-semibold">
              <option value="STI" ${vaultPhaseFilter==='STI'?'selected':''}>Phase 1: STIs Only</option>
              <option value="Regular" ${vaultPhaseFilter==='Regular'?'selected':''}>Phase 2: Regular Staff</option>
              <option value="All" ${vaultPhaseFilter==='All'?'selected':''}>All Active Staff</option>
            </select>
          </div>
          <div class="text-[11px] text-slate-500 font-medium">Auto-sorted on Drive • 3 MB max • Auto-blur/darkness check</div>
        </div>
        <div class="overflow-x-auto">
          <table class="w-full text-left border-collapse">
            <thead class="bg-slate-50 border-b border-slate-200 text-[11px] font-bold text-slate-600 uppercase">
              <tr>
                <th class="px-3 py-2.5">Staff Member</th>
                <th class="px-3 py-2.5">School</th>
                <th class="px-3 py-2.5">Group</th>
                <th class="px-3 py-2.5">Verified Progress</th>
                <th class="px-3 py-2.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody>${rowsHtml || '<tr><td colspan="5" class="p-6 text-center text-xs text-slate-400">No matching staff found for this phase.</td></tr>'}</tbody>
          </table>
        </div>
      </div>
    </div>
  `;

  document.getElementById('vault-search')?.addEventListener('input', e => {
    vaultSearchQuery = e.target.value;
    const pos = e.target.selectionStart;
    renderDocumentVault();
    const inp = document.getElementById('vault-search');
    if (inp) { inp.focus(); inp.setSelectionRange(pos, pos); }
  });
  document.getElementById('vault-phase-filter')?.addEventListener('change', e => {
    vaultPhaseFilter = e.target.value;
    renderDocumentVault();
  });
  document.querySelectorAll('[data-open-staff-vault]').forEach(b => {
    b.addEventListener('click', () => openStaffVaultModal(b.dataset.openStaffVault));
  });
  lucide.createIcons();
}

function openStaffVaultModal(staffId) {
  const st = state.staff.find(x => x.id === staffId);
  if (!st) return;
  const sch = getSchoolById(st.school_id);
  const docs = (state.stiDocumentVault || []).filter(d => d.staff_id === st.id);

  const cardsHtml = STI_VAULT_CHECKLIST.map(item => {
    const doc = docs.find(d => d.doc_type === item.key);
    return `
      <div class="p-3.5 rounded-xl border border-slate-200 bg-slate-50/70 space-y-2">
        <div class="flex flex-wrap items-center justify-between gap-2">
          <div class="text-xs font-bold text-slate-900">${escapeHtml(item.label)}</div>
          ${!doc
            ? `<span class="px-2 py-0.5 rounded-full text-[10px] font-bold bg-slate-200 text-slate-600">Not Uploaded</span>`
            : `<span class="px-2 py-0.5 rounded-full text-[10px] font-bold ${doc.verify_status==='Verified'?'bg-emerald-100 text-emerald-800':doc.verify_status==='Returned'?'bg-rose-100 text-rose-700':'bg-amber-100 text-amber-800'}">${escapeHtml(doc.verify_status)} • Quality ${doc.quality_score || 100}%</span>`}
        </div>
        <div class="flex flex-wrap items-center justify-between gap-2">
          <div class="flex flex-wrap items-center gap-2">
            ${doc ? `<a href="${escapeHtml(doc.file_url)}" target="_blank" rel="noopener noreferrer" class="px-2.5 py-1 rounded-lg bg-blue-50 hover:bg-blue-100 text-blue-700 text-[11px] font-semibold">View File (${doc.file_size_kb} KB)</a>` : ''}
            ${doc && doc.verify_status !== 'Verified' ? `<button type="button" data-vault-verify="${doc.id}" class="px-2.5 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-[11px] font-semibold">Verify ✓</button>` : ''}
            ${doc && doc.verify_status !== 'Returned' ? `<button type="button" data-vault-return="${doc.id}" class="px-2.5 py-1 rounded-lg bg-amber-100 hover:bg-amber-200 text-amber-900 text-[11px] font-semibold">Return</button>` : ''}
            ${doc ? `<button type="button" data-vault-del="${doc.id}" class="px-2.5 py-1 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-700 text-[11px] font-semibold">Delete</button>` : ''}
          </div>
          <label class="px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-900 text-white text-[11px] font-semibold cursor-pointer">
            ${doc ? 'Replace' : 'Upload'}
            <input type="file" accept=".pdf,image/jpeg,image/png,image/webp" class="hidden" data-vault-upload-staff="${st.id}" data-vault-upload-doc="${item.key}" />
          </label>
        </div>
        <div id="vault-status-${st.id}-${item.key}" class="hidden text-[11px] font-semibold text-emerald-700"></div>
      </div>
    `;
  }).join('');

  openModal(`Document Vault — ${st.name} (${sch?.emis_code || ''})`, `
    <div class="space-y-3">
      <div class="text-xs text-slate-600 bg-emerald-50/70 border border-emerald-200 rounded-xl p-3">
        <strong>Drive Folder:</strong> <span class="font-mono text-[11px]">STI_Document_Vault / ${escapeHtml(sch?.emis_code || '')} - ${escapeHtml(sch?.school_name || '')} / ${escapeHtml(st.name)} (${escapeHtml(st.cnic || st.personal_no || '')})</span>
      </div>
      <div class="space-y-2.5">${cardsHtml}</div>
    </div>
  `, 'max-w-3xl');

  bindVaultUploadInputs(true, staffId);
  document.querySelectorAll('[data-vault-verify]').forEach(b => b.addEventListener('click', async () => {
    await updateVaultDocStatus(b.dataset.vaultVerify, 'Verified', '');
    openStaffVaultModal(staffId);
  }));
  document.querySelectorAll('[data-vault-return]').forEach(b => b.addEventListener('click', async () => {
    const reason = prompt('Reason for returning document (shown to staff):', 'Document is unclear or incomplete — please re-upload.');
    if (reason === null) return;
    await updateVaultDocStatus(b.dataset.vaultReturn, 'Returned', reason.trim());
    openStaffVaultModal(staffId);
  }));
  document.querySelectorAll('[data-vault-del]').forEach(b => b.addEventListener('click', () => deleteVaultDoc(b.dataset.vaultDel)));
}

function bindVaultUploadInputs(reopenModal = false, modalStaffId = '') {
  document.querySelectorAll('[data-vault-upload-staff]').forEach(inp => {
    inp.addEventListener('change', async e => {
      const file = e.target.files && e.target.files[0];
      if (!file) return;
      const stId = inp.dataset.vaultUploadStaff;
      const docKey = inp.dataset.vaultUploadDoc;
      const st = state.staff.find(x => x.id === stId);
      const statusEl = document.getElementById(`vault-status-${stId}-${docKey}`);
      if (statusEl) {
        statusEl.className = 'text-[11px] font-semibold text-blue-700';
        statusEl.textContent = 'Analyzing document quality...';
      }
      try {
        await uploadDocToStiVault(st, docKey, file, statusEl);
        toast(`${docKey.replace(/_/g, ' ')} uploaded & sorted on Drive ✓`);
        if (typeof updateAccordionGroupBadges === 'function') updateAccordionGroupBadges();
        if (reopenModal && modalStaffId) openStaffVaultModal(modalStaffId);
        else renderDocumentVault();
      } catch (err) {
        if (statusEl) {
          statusEl.className = 'text-[11px] font-bold text-rose-700 bg-rose-50 border border-rose-200 rounded-lg px-2.5 py-1.5';
          statusEl.textContent = 'Rejected: ' + (err.message || 'Upload failed');
        }
        toast(err.message || 'Document rejected', 'error');
      } finally {
        e.target.value = '';
      }
    });
  });
}
