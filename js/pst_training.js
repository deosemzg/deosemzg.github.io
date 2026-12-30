// ============================================================================
// PST / ESE (BPS-14) ONLINE TRAINING CERTIFICATES & AUTO-QR VERIFICATION (v2.6)
// ============================================================================
// 17 Schools without Sanctioned BPS-14 (PST/ESE) Posts (Excluded automatically)
const PST_EXCLUDED_EMIS = new Set([
  '32310001', '32310010', '32310013',
  '32340001', '32340002', '32340007',
  '32330001', '32330002', '32330005', '32330006', '32330007',
  '32330010', '32330015', '32330020', '32330022', '32330034', '32330059'
]);

let pstCertTab = 'schools';        // 'schools' | 'staff'
let pstCertStatusFilter = 'All';   // 'All' | 'Pending' | 'Verified'
let pstCertSchoolFilter = 'All';
let pstCertSearchTimer = null;

function isPstExcludedSchool(schOrEmis) {
  const emis = typeof schOrEmis === 'string'
    ? schOrEmis.trim()
    : String(schOrEmis?.emis_code || '').trim();
  return PST_EXCLUDED_EMIS.has(emis);
}

function isEligiblePstStaff(st) {
  if (!st) return false;
  if (st.group === 'STI' || st.group === 'Non-Teaching') return false;
  const sch = getSchoolById(st.school_id);
  const emis = String(st.emis_code || sch?.emis_code || '').trim();
  if (isPstExcludedSchool(emis)) return false;
  const desig = String(st.designation || '').toUpperCase();
  const posted = String(st.posted_as || '').toUpperCase();
  const bps = Number(st.bps || 0);
  const isPstOrEse = /\b(PST|ESE|SESE)\b/.test(desig) || /\b(PST|ESE)\b/.test(posted) || desig.includes('PRIMARY SCHOOL TEACHER');
  return (bps === 14 && (isPstOrEse || st.group === 'Teaching')) || (isPstOrEse && bps <= 14);
}

function canCurrentUserSeePstTraining() {
  if (!session) return false;
  if (session.role === 'deo') return true;
  if (session.role === 'school') {
    const sch = getSchoolById(session.school_id);
    return !isPstExcludedSchool(sch || session.emis_code || '');
  }
  if (session.role === 'staff') {
    const me = getCurrentStaffRecord();
    return isEligiblePstStaff(me);
  }
  return false;
}

function getEligiblePstSchools() {
  return getVisibleSchools().filter(s => !isPstExcludedSchool(s));
}

function getEligiblePstStaffList() {
  return getVisibleStaff().filter(isEligiblePstStaff);
}

function normalizeNameTokens(name) {
  return String(name || '')
    .toLowerCase()
    .replace(/\b(mr|mrs|ms|miss|dr|muhammad|mohammad|m\.?|ch|rana|syed|malik|haji|hafiz|qari|sb|sahib)\b\.?/g, ' ')
    .replace(/[^a-z\s]/g, ' ')
    .split(/\s+/)
    .filter(w => w.length >= 2);
}

function namesRoughlyMatch(expectedName, pdfName) {
  if (!expectedName || !pdfName) return true;
  const a = normalizeNameTokens(expectedName);
  const b = normalizeNameTokens(pdfName);
  if (!a.length || !b.length) return true;
  const setB = new Set(b);
  const matches = a.filter(t => setB.has(t) || b.some(x => x.startsWith(t) || t.startsWith(x)));
  return matches.length >= 1;
}

async function hashTokenSimple(str) {
  const clean = String(str || '').trim();
  if (window.crypto && window.crypto.subtle) {
    const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(clean));
    return Array.from(new Uint8Array(buf)).map(b => b.toString(16).padStart(2, '0')).join('');
  }
  let h = 0;
  for (let i = 0; i < clean.length; i++) { h = ((h << 5) - h) + clean.charCodeAt(i); h |= 0; }
  return 'h_' + Math.abs(h).toString(16);
}

function validatePesrpQrUrl(qrText) {
  const raw = String(qrText || '').trim();
  const m = raw.match(/^https?:\/\/lms\.pesrp\.edu\.pk\/verify-certificate\?token=([A-Za-z0-9%+/=_-]{20,})/i);
  if (!m) {
    return { ok: false, reason: 'QR Code does not link to official PESRP LMS verification (lms.pesrp.edu.pk/verify-certificate?token=...).' };
  }
  try {
    const decodedToken = decodeURIComponent(m[1]);
    const jsonStr = atob(decodedToken);
    const obj = JSON.parse(jsonStr);
    if (!obj || typeof obj !== 'object' || !obj.iv || !obj.value || !obj.mac) {
      return { ok: false, reason: 'QR verification token is malformed or tampered (missing encrypted PESRP payload).' };
    }
  } catch (e) {
    return { ok: false, reason: 'QR verification token failed cryptographic structure check.' };
  }
  return { ok: true, url: raw, token: m[1] };
}

async function verifyPstCertificatePdf(file, expectedTeacherName, staffId) {
  if (!file) return { ok: false, reason: 'Please select a PDF file.' };
  if (!/\.pdf$/i.test(file.name) && file.type !== 'application/pdf') {
    return { ok: false, reason: 'Only official PDF certificates are accepted (no photos or screenshots).' };
  }
  if (typeof pdfjsLib === 'undefined') {
    return { ok: false, reason: 'PDF engine is still loading. Please refresh and try again.' };
  }
  if (typeof jsQR === 'undefined') {
    return { ok: false, reason: 'QR Code scanner library is still loading. Please refresh and try again.' };
  }

  try {
    if (pdfjsLib.GlobalWorkerOptions && !pdfjsLib.GlobalWorkerOptions.workerSrc) {
      pdfjsLib.GlobalWorkerOptions.workerSrc = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';
    }
    const arrayBuf = await file.arrayBuffer();
    const pdf = await pdfjsLib.getDocument({ data: arrayBuf }).promise;
    const page = await pdf.getPage(1);

    // 1. Extract text to verify authentic PECTAA/PST Certificate & holder name
    const textContent = await page.getTextContent();
    const fullText = textContent.items.map(it => it.str).join(' ').replace(/\s+/g, ' ').trim();
    const hasOfficialKeywords = /(PECTAA|Punjab Education Curriculum|CERTIFICATE|PRIMARY SCHOOL TEACHERS|PSTs|Empowering Teachers|Artificial Intelligence|Advance Teaching)/i.test(fullText);
    if (!hasOfficialKeywords) {
      return { ok: false, reason: 'Rejected: This PDF does not match an official PECTAA / PESRP PST Training Certificate.' };
    }

    let certHolderName = '';
    const nameMatch = fullText.match(/presented to\s+(.+?)\s+(?:TRAINING OF|on|for|Mr\.|Chief Executive)/i);
    if (nameMatch && nameMatch[1]) {
      certHolderName = nameMatch[1].trim();
    }

    // 2. Render page at high resolution (3x) and scan QR code regions
    const viewport = page.getViewport({ scale: 3.0 });
    const canvas = document.createElement('canvas');
    canvas.width = Math.round(viewport.width);
    canvas.height = Math.round(viewport.height);
    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    await page.render({ canvasContext: ctx, viewport }).promise;

    const W = canvas.width, H = canvas.height;
    const regions = [
      [0, Math.floor(H * 0.55), Math.floor(W * 0.30), Math.floor(H * 0.45)],         // Bottom-left (standard PECTAA QR position)
      [Math.floor(W * 0.70), Math.floor(H * 0.55), Math.floor(W * 0.30), Math.floor(H * 0.45)], // Bottom-right
      [0, 0, Math.floor(W * 0.30), Math.floor(H * 0.40)],                             // Top-left
      [Math.floor(W * 0.70), 0, Math.floor(W * 0.30), Math.floor(H * 0.40)],          // Top-right
      [0, 0, W, H]                                                                     // Full page fallback
    ];

    let qrCodeData = '';
    for (const [rx, ry, rw, rh] of regions) {
      if (rw <= 20 || rh <= 20) continue;
      const imgData = ctx.getImageData(rx, ry, rw, rh);
      const found = jsQR(imgData.data, imgData.width, imgData.height, { inversionAttempts: 'attemptBoth' });
      if (found && found.data) {
        qrCodeData = found.data.trim();
        break;
      }
    }

    if (!qrCodeData) {
      return { ok: false, reason: 'Auto-Rejected: No scannable QR Code found inside this PDF. Upload the original PDF downloaded from PESRP LMS.' };
    }

    // 3. Validate PESRP LMS URL + encrypted token structure
    const qrCheck = validatePesrpQrUrl(qrCodeData);
    if (!qrCheck.ok) {
      return { ok: false, reason: 'Auto-Rejected: ' + qrCheck.reason };
    }

    // 4. Duplicate QR Token check across district
    const tokenHash = await hashTokenSimple(qrCheck.token);
    const existingDup = (state.pstCertificates || []).find(c => c.qr_token_hash === tokenHash && c.staff_id !== staffId);
    if (existingDup) {
      return {
        ok: false,
        reason: `Auto-Rejected (Duplicate Certificate): This QR certificate was already submitted by ${existingDup.staff_name} (${existingDup.emis_code}).`
      };
    }

    // 5. Name match check (blocks uploading someone else's certificate)
    if (certHolderName && expectedTeacherName && !namesRoughlyMatch(expectedTeacherName, certHolderName)) {
      return {
        ok: false,
        reason: `Auto-Rejected (Name Mismatch): Certificate is issued to "${certHolderName}", which does not match teacher "${expectedTeacherName}".`
      };
    }

    return {
      ok: true,
      qrUrl: qrCheck.url,
      tokenHash,
      certHolderName: certHolderName || expectedTeacherName || 'Verified Teacher'
    };
  } catch (err) {
    return { ok: false, reason: 'Auto-Rejected: Could not read PDF (' + (err.message || 'corrupted file') + ').' };
  }
}

async function uploadPstCertPdfToDrive(file, emis, staffName, schoolName = '') {
  const webhook = state.settings?.driveWebhookUrl;
  if (!webhook) throw new Error('Google Drive Webhook URL is not configured in Settings.');
  const base64 = await new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || '').split(',')[1] || '');
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
  const safeName = String(staffName || 'Teacher').replace(/[^A-Za-z0-9_-]+/g, '_').slice(0, 40);
  const cleanFileName = `PST_Cert_${emis || 'MZG'}_${safeName}.pdf`;
  const resp = await fetch(webhook, {
    method: 'POST',
    headers: { 'Content-Type': 'text/plain;charset=utf-8' },
    body: JSON.stringify({
      action: 'upload',
      module_title: 'PST_Training_Certificates',
      school_folder: schoolName ? `${emis || 'MZG'} - ${schoolName}` : (emis || 'General'),
      filename: cleanFileName,
      mimeType: 'application/pdf',
      base64
    })
  });
  const txt = await resp.text();
  let json = {};
  try { json = JSON.parse(txt); } catch (e) {}
  if (!resp.ok || (!json.url && !json.fileUrl && !json.viewUrl)) {
    throw new Error(json.error || 'Google Drive upload failed — please retry on stable internet.');
  }
  return { url: json.viewUrl || json.fileUrl || json.url, fileName: cleanFileName };
}


async function deletePstCertificate(certId) {
  const cert = (state.pstCertificates || []).find(c => c.id === certId);
  if (!cert) return;
  if (!confirm(`Delete verified certificate of "${cert.staff_name}"?\n\nThis will move the PDF to Google Drive Trash and reset their status back to Pending.`)) return;

  // 1. Delete from Supabase
  if (isLiveMode) {
    await sbRemove('pst_training_certificates', cert.id);
  }
  state.pstCertificates = (state.pstCertificates || []).filter(c => c.id !== cert.id);
  saveState();

  // 2. Also move PDF to Trash in Google Drive (best-effort)
  const webhook = state.settings?.driveWebhookUrl;
  if (webhook && cert.file_url) {
    try {
      await fetch(webhook, {
        method: 'POST',
        headers: { 'Content-Type': 'text/plain;charset=utf-8' },
        body: JSON.stringify({ action: 'delete', fileUrl: cert.file_url })
      });
    } catch (e) {}
  }

  renderPstTraining();
  toast(`Deleted certificate for ${cert.staff_name} — status reset to Pending ✓`, 'success');
}

async function syncPstCertificatesWithDrive() {
  const webhook = state.settings?.driveWebhookUrl;
  if (!webhook) return toast('Google Drive Webhook URL is not configured in Settings.', 'error');
  const certs = (state.pstCertificates || []).filter(c => c.file_url);
  if (!certs.length) return toast('No uploaded certificates to verify in Google Drive.', 'info');

  const btn = document.getElementById('pst-sync-drive');
  if (btn) { btn.disabled = true; btn.textContent = 'Syncing Drive...'; }
  try {
    const resp = await fetch(webhook, {
      method: 'POST',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify({
        action: 'check_exists',
        items: certs.map(c => ({ id: c.id, fileUrl: c.file_url }))
      })
    });
    const json = await resp.json().catch(() => ({}));
    if (!json.ok || !Array.isArray(json.missingIds)) {
      throw new Error(json.error || 'Update your Google Apps Script with the v2.6 Drive Sync code first.');
    }
    if (json.missingIds.length === 0) {
      toast(`All ${certs.length} certificate PDF(s) are intact in Google Drive ✓`, 'success');
    } else {
      for (const delId of json.missingIds) {
        if (isLiveMode) await sbRemove('pst_training_certificates', delId);
      }
      const missingSet = new Set(json.missingIds);
      state.pstCertificates = (state.pstCertificates || []).filter(c => !missingSet.has(c.id));
      saveState();
      toast(`Synced with Drive: removed ${json.missingIds.length} deleted certificate(s) & reset status to Pending ✓`, 'success');
    }
    renderPstTraining();
  } catch (err) {
    toast(err.message || 'Drive sync failed', 'error');
    if (btn) { btn.disabled = false; btn.textContent = 'Sync Drive'; }
  }
}

function openUploadPstCertModal(staffId) {
  const st = state.staff.find(x => x.id === staffId);
  if (!st) return toast('Staff record not found.', 'error');
  const sch = getSchoolById(st.school_id);
  const existing = (state.pstCertificates || []).find(c => c.staff_id === st.id);

  openModal(`Upload & Auto-Verify PST Certificate — ${st.name}`, `
    <div class="space-y-4 text-xs">
      <div class="p-3 rounded-xl bg-emerald-50 border border-emerald-200 flex flex-wrap items-center justify-between gap-2">
        <div>
          <div class="font-bold text-emerald-950">${escapeHtml(st.name)} <span class="font-normal text-emerald-700">(${escapeHtml(st.designation || 'PST')} • BPS-${st.bps})</span></div>
          <div class="text-[11px] text-emerald-800">CNIC: ${escapeHtml(st.cnic || '-')} • ${escapeHtml(sch?.school_name || '')} (${escapeHtml(sch?.emis_code || st.emis_code || '')})</div>
        </div>
        ${existing ? `<span class="px-2.5 py-1 rounded-full bg-emerald-700 text-white font-bold text-[10px]">Already Verified ✓</span>` : `<span class="px-2.5 py-1 rounded-full bg-amber-100 text-amber-800 font-bold text-[10px]">Pending Upload</span>`}
      </div>

      <div class="p-3 rounded-xl bg-slate-50 border border-slate-200 text-[11px] text-slate-600 space-y-1">
        <div class="font-bold text-slate-800">Automatic QR Security Checks:</div>
        <div>1. Must be the original <strong>PDF</strong> downloaded from <strong>PESRP LMS</strong> (no screenshots/photos).</div>
        <div>2. Embedded QR code is auto-scanned and must verify to <code>lms.pesrp.edu.pk/verify-certificate?token=...</code>.</div>
        <div>3. Duplicate tokens or mismatched teacher names are <strong>auto-rejected</strong>.</div>
      </div>

      <div>
        <label class="block font-bold text-slate-700 mb-1.5">Select PESRP LMS Certificate PDF *</label>
        <input id="pst-cert-file" type="file" accept="application/pdf,.pdf" class="w-full px-3 py-2.5 border-2 border-dashed border-emerald-300 rounded-xl bg-white text-xs cursor-pointer" />
      </div>

      <div id="pst-verify-status" class="hidden p-3 rounded-xl text-xs font-semibold"></div>

      <div class="flex justify-end gap-2 pt-2 border-t border-slate-200">
        <button type="button" onclick="closeModal()" class="px-4 py-2 rounded-lg border border-slate-300 text-slate-700 font-semibold">Cancel</button>
        <button type="button" id="pst-cert-submit" disabled class="px-5 py-2 rounded-lg bg-emerald-700 hover:bg-emerald-800 disabled:opacity-40 text-white font-bold">Verify &amp; Save Certificate</button>
      </div>
    </div>
  `, 'max-w-lg');

  let verifiedResult = null;
  let selectedFile = null;
  const fileInp = document.getElementById('pst-cert-file');
  const statusEl = document.getElementById('pst-verify-status');
  const saveBtn = document.getElementById('pst-cert-submit');

  fileInp.addEventListener('change', async () => {
    verifiedResult = null;
    selectedFile = fileInp.files && fileInp.files[0] ? fileInp.files[0] : null;
    saveBtn.disabled = true;
    if (!selectedFile) { statusEl.classList.add('hidden'); return; }

    statusEl.className = 'p-3 rounded-xl text-xs font-semibold bg-blue-50 border border-blue-200 text-blue-800';
    statusEl.textContent = 'Scanning PDF & verifying embedded PESRP LMS QR Code...';
    statusEl.classList.remove('hidden');

    const res = await verifyPstCertificatePdf(selectedFile, st.name, st.id);
    if (!res.ok) {
      statusEl.className = 'p-3 rounded-xl text-xs font-semibold bg-rose-50 border border-rose-300 text-rose-800';
      statusEl.innerHTML = `<div class="font-extrabold">✗ ${escapeHtml(res.reason)}</div>`;
      saveBtn.disabled = true;
      return;
    }

    verifiedResult = res;
    statusEl.className = 'p-3 rounded-xl text-xs font-semibold bg-emerald-50 border border-emerald-300 text-emerald-900 space-y-1';
    statusEl.innerHTML = `
      <div class="font-extrabold text-emerald-800">✓ Original PESRP LMS QR Code Verified!</div>
      <div class="text-[11px]">Certificate Holder: <strong>${escapeHtml(res.certHolderName)}</strong></div>
      <div class="text-[10px] font-mono text-emerald-700 break-all">QR Link: ${escapeHtml(res.qrUrl.slice(0, 75))}...</div>
    `;
    saveBtn.disabled = false;
  });

  saveBtn.addEventListener('click', async () => {
    if (!verifiedResult || !selectedFile) return;
    saveBtn.disabled = true;
    saveBtn.textContent = 'Uploading to Drive & Saving...';
    try {
      const emis = String(sch?.emis_code || st.emis_code || '').trim();
      const driveRes = await uploadPstCertPdfToDrive(selectedFile, emis, st.name, sch?.school_name || '');
      const rec = {
        id: existing ? existing.id : (crypto.randomUUID ? crypto.randomUUID() : ('pst-' + Date.now() + '-' + Math.random().toString(36).slice(2, 8))),
        school_id: st.school_id,
        emis_code: emis,
        staff_id: st.id,
        staff_name: st.name,
        cnic_no: st.cnic || '',
        designation: st.designation || 'PST',
        bps: Number(st.bps || 14),
        cert_holder_name: verifiedResult.certHolderName,
        qr_url: verifiedResult.qrUrl,
        qr_token_hash: verifiedResult.tokenHash,
        file_url: driveRes.url,
        file_name: driveRes.fileName,
        verified_status: 'Verified',
        uploaded_by_role: session?.role || 'staff',
        uploaded_at: new Date().toISOString()
      };

      if (isLiveMode) {
        const ok = await sbWrite('pst_training_certificates', rec);
        if (!ok) {
          saveBtn.disabled = false;
          saveBtn.textContent = 'Verify & Save Certificate';
          return toast('Database save failed — ensure Section 18 SQL has been run in Supabase.', 'error');
        }
      }
      if (!Array.isArray(state.pstCertificates)) state.pstCertificates = [];
      const idx = state.pstCertificates.findIndex(x => x.staff_id === st.id);
      if (idx >= 0) state.pstCertificates[idx] = rec; else state.pstCertificates.push(rec);
      saveState();
      closeModal();
      renderPstTraining();
      toast(`Certificate verified & saved for ${st.name} ✓`, 'success');
    } catch (err) {
      saveBtn.disabled = false;
      saveBtn.textContent = 'Verify & Save Certificate';
      toast(err.message || 'Upload failed', 'error');
    }
  });
}

function renderPstTraining(searchQuery = '') {
  if (!canCurrentUserSeePstTraining()) {
    document.getElementById('main-content').innerHTML = `
      <div class="glass-surface rounded-2xl p-8 text-center text-sm text-slate-600">
        This module applies only to eligible <strong>PST / ESE (BPS-14)</strong> teachers and schools with sanctioned BPS-14 posts.
      </div>`;
    return;
  }

  const certs = Array.isArray(state.pstCertificates) ? state.pstCertificates : [];
  const certByStaffId = new Map(certs.map(c => [c.staff_id, c]));

  // STAFF ROLE VIEW (Personal PST/ESE BS-14 Portal)
  if (session.role === 'staff') {
    const me = getCurrentStaffRecord();
    const sch = getSchoolById(me?.school_id || session.school_id);
    const myCert = me ? certByStaffId.get(me.id) : null;
    document.getElementById('main-content').innerHTML = `
      <div class="max-w-2xl mx-auto space-y-4">
        <div class="glass-surface rounded-2xl p-6 shadow-sm space-y-4">
          <div class="flex items-start justify-between gap-3 flex-wrap">
            <div>
              <span class="px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800 text-[10px] font-bold uppercase tracking-wider">PESRP / PECTAA Online Training</span>
              <h3 class="text-lg font-extrabold text-slate-900 mt-1">PST / ESE (BPS-14) Training Completion Certificate</h3>
              <p class="text-xs text-slate-500 mt-0.5">${escapeHtml(me?.name || '')} (${escapeHtml(me?.designation || 'PST')} • BPS-${me?.bps || 14}) — ${escapeHtml(sch?.school_name || '')}</p>
            </div>
            ${myCert
              ? `<span class="px-3 py-1 rounded-full bg-emerald-700 text-white text-xs font-extrabold shadow-sm">Verified &amp; Submitted ✓</span>`
              : `<span class="px-3 py-1 rounded-full bg-rose-100 text-rose-800 text-xs font-extrabold">Pending Upload</span>`}
          </div>

          ${myCert ? `
            <div class="p-4 rounded-xl bg-emerald-50/80 border border-emerald-200 space-y-2 text-xs">
              <div class="font-bold text-emerald-950">Your certificate has been auto-verified via PESRP LMS QR Code and your name is cleared from the DEO (SE) Defaulter List.</div>
              <div class="text-[11px] text-emerald-800">Certificate Holder: <strong>${escapeHtml(myCert.cert_holder_name || myCert.staff_name)}</strong> • Uploaded: <strong>${new Date(myCert.uploaded_at).toLocaleString()}</strong></div>
              <div class="flex flex-wrap gap-2 pt-2">
                <a href="${escapeHtml(myCert.file_url)}" target="_blank" rel="noopener noreferrer" class="px-4 py-2 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white font-bold inline-flex items-center gap-1.5">
                  <i data-lucide="file-text" class="w-4 h-4"></i> View / Download My Certificate PDF
                </a>
                <a href="${escapeHtml(myCert.qr_url)}" target="_blank" rel="noopener noreferrer" class="px-4 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white font-bold inline-flex items-center gap-1.5">
                  <i data-lucide="qr-code" class="w-4 h-4"></i> Verify Live on PESRP LMS
                </a>
                <button id="pst-self-reupload" class="px-3.5 py-2 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-slate-700 font-semibold">Replace PDF</button>
              </div>
            </div>
          ` : `
            <div class="p-4 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-950 space-y-2">
              <div class="font-bold">Action Required by DEO (SE) Muzaffargarh</div>
              <p>Download your official PDF Completion Certificate from <strong>lms.pesrp.edu.pk</strong> and upload it below. The portal will automatically scan the QR code and verify your certificate immediately.</p>
              <button id="pst-self-upload" class="mt-2 px-5 py-2.5 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white font-bold inline-flex items-center gap-2 shadow-sm">
                <i data-lucide="upload" class="w-4 h-4"></i> Upload &amp; Auto-Verify Certificate PDF
              </button>
            </div>
          `}
        </div>
      </div>`;
    document.getElementById('pst-self-upload')?.addEventListener('click', () => openUploadPstCertModal(me.id));
    document.getElementById('pst-self-reupload')?.addEventListener('click', () => openUploadPstCertModal(me.id));
    lucide.createIcons();
    return;
  }

  // DEO ADMIN & ELIGIBLE SCHOOL HEAD VIEW
  const isDeo = session.role === 'deo';
  const eligibleSchools = getEligiblePstSchools();
  const eligibleStaff = getEligiblePstStaffList();
  const schoolById = new Map(state.schools.map(s => [s.id, s]));
  const q = searchQuery.trim().toLowerCase();

  const staffRows = eligibleStaff.map(st => {
    const sch = schoolById.get(st.school_id);
    const cert = certByStaffId.get(st.id) || null;
    return { st, sch, cert, status: cert ? 'Verified' : 'Pending' };
  });

  const totalPsts = staffRows.length;
  const verifiedPsts = staffRows.filter(r => r.status === 'Verified').length;
  const pendingPsts = totalPsts - verifiedPsts;

  const schoolRows = eligibleSchools.map(sch => {
    const mine = staffRows.filter(r => r.st.school_id === sch.id);
    const ver = mine.filter(r => r.status === 'Verified').length;
    const pend = mine.length - ver;
    const pct = mine.length > 0 ? Math.round((ver / mine.length) * 100) : 0;
    const status = mine.length === 0 ? 'No PSTs Added' : (pend === 0 ? 'Completed' : (ver > 0 ? 'In Progress' : 'Pending'));
    return { sch, total: mine.length, verified: ver, pending: pend, pct, status };
  });

  const completedSchools = schoolRows.filter(r => r.status === 'Completed').length;
  const pendingSchools = schoolRows.filter(r => r.pending > 0).length;

  const filteredStaff = staffRows.filter(r => {
    if (isDeo && pstCertSchoolFilter !== 'All' && r.st.school_id !== pstCertSchoolFilter) return false;
    if (pstCertStatusFilter !== 'All' && r.status !== pstCertStatusFilter) return false;
    if (!q) return true;
    return (r.st.name || '').toLowerCase().includes(q)
      || (r.st.cnic || '').toLowerCase().includes(q)
      || (r.st.designation || '').toLowerCase().includes(q)
      || (r.sch?.school_name || '').toLowerCase().includes(q)
      || (r.sch?.emis_code || '').includes(q);
  });

  const filteredSchools = schoolRows.filter(r => {
    if (pstCertStatusFilter === 'Pending' && r.pending === 0) return false;
    if (pstCertStatusFilter === 'ZeroUploaded' && r.status !== 'Pending') return false;
    if (pstCertStatusFilter === 'InProgress' && r.status !== 'In Progress') return false;
    if (pstCertStatusFilter === 'Verified' && r.status !== 'Completed') return false;
    if (!q) return true;
    return (r.sch.school_name || '').toLowerCase().includes(q)
      || (r.sch.emis_code || '').includes(q)
      || (r.sch.head_name || '').toLowerCase().includes(q);
  });

  let tableHtml = '';
  if (pstCertTab === 'staff' || !isDeo) {
    const bodyRows = filteredStaff.map((r, i) => {
      const waMsg = `Assalam-o-Alaikum ${r.st.name}, your PST/ESE (BS-14) Online Training Certificate PDF is still pending on DEA (SE) Muzaffargarh Portal (deosemzg.github.io). Kindly log in with your CNIC and upload your PESRP LMS Certificate PDF today. — Office of DEO (SE) Muzaffargarh`;
      return `
        <tr class="hover:bg-slate-50 border-b border-slate-100 text-xs">
          <td class="px-3 py-2.5 font-mono text-slate-400">${i + 1}</td>
          ${isDeo ? `<td class="px-3 py-2.5"><div class="font-semibold text-slate-900">${escapeHtml(r.sch?.school_name || '')}</div><div class="text-[10px] font-mono text-emerald-700">${escapeHtml(r.sch?.emis_code || '')}</div></td>` : ''}
          <td class="px-3 py-2.5 font-semibold text-slate-900">${escapeHtml(r.st.name)}<div class="text-[10px] text-slate-500 font-mono">${escapeHtml(r.st.cnic || '-')}</div></td>
          <td class="px-3 py-2.5">${escapeHtml(r.st.designation || 'PST')} <span class="text-[10px] text-slate-500">(BPS-${r.st.bps})</span></td>
          <td class="px-3 py-2.5 font-mono whitespace-nowrap">${escapeHtml(r.st.whatsapp_no || r.st.cell_no || '-')} ${renderWaIconBtn(r.st.whatsapp_no || r.st.cell_no, waMsg, 'Send WhatsApp Reminder to Teacher')}</td>
          <td class="px-3 py-2.5 text-center">
            ${r.cert
              ? `<span class="px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 text-[10px] font-bold">Verified ✓</span><div class="text-[10px] text-slate-400 mt-0.5">${new Date(r.cert.uploaded_at).toLocaleDateString()}</div>`
              : `<span class="px-2 py-0.5 rounded-full bg-rose-100 text-rose-700 text-[10px] font-bold">Pending</span>`}
          </td>
          <td class="px-3 py-2.5 text-right whitespace-nowrap">
            ${r.cert ? `
              <a href="${escapeHtml(r.cert.file_url)}" target="_blank" rel="noopener noreferrer" class="px-2 py-1 rounded bg-emerald-50 hover:bg-emerald-100 text-emerald-800 font-bold mr-1">PDF</a>
              <a href="${escapeHtml(r.cert.qr_url)}" target="_blank" rel="noopener noreferrer" class="px-2 py-1 rounded bg-indigo-50 hover:bg-indigo-100 text-indigo-800 font-bold mr-1" title="Verify Live on PESRP LMS">QR Live</a>
            ` : ''}
            <button data-pst-upload="${r.st.id}" class="px-2.5 py-1 rounded bg-slate-100 hover:bg-emerald-600 text-slate-700 hover:text-white font-semibold transition">${r.cert ? 'Replace' : 'Upload PDF'}</button>
            ${r.cert ? `<button data-pst-del="${r.cert.id}" class="px-2 py-1 rounded bg-rose-50 hover:bg-rose-600 text-rose-700 hover:text-white font-semibold ml-1 transition" title="Delete from Portal &amp; Google Drive">Delete</button>` : ''}
          </td>
        </tr>`;
    }).join('');

    tableHtml = `
      <div class="overflow-x-auto">
        <table class="w-full text-left border-collapse">
          <thead class="bg-slate-50 border-b border-slate-200 text-[11px] font-bold text-slate-600 uppercase">
            <tr>
              <th class="px-3 py-2.5">Sr.</th>
              ${isDeo ? '<th class="px-3 py-2.5">School &amp; EMIS</th>' : ''}
              <th class="px-3 py-2.5">Teacher &amp; CNIC</th>
              <th class="px-3 py-2.5">Designation</th>
              <th class="px-3 py-2.5">WhatsApp / Cell</th>
              <th class="px-3 py-2.5 text-center">QR Status</th>
              <th class="px-3 py-2.5 text-right">Certificate</th>
            </tr>
          </thead>
          <tbody>${bodyRows || `<tr><td colspan="${isDeo?7:6}" class="p-8 text-center text-xs text-slate-400">No matching PST / ESE (BPS-14) staff records found.</td></tr>`}</tbody>
        </table>
      </div>`;
  } else {
    const bodyRows = filteredSchools.map((r, i) => {
      const badge = r.status === 'Completed' ? 'bg-emerald-100 text-emerald-800' : r.status === 'In Progress' ? 'bg-amber-100 text-amber-800' : 'bg-rose-100 text-rose-700';
      const waMsg = `Assalam-o-Alaikum ${r.sch.head_name || 'Head'} Sb, ${r.sch.school_name} (${r.sch.emis_code}) has ${r.pending} pending PST/ESE (BS-14) Training Certificate(s) out of ${r.total}. Kindly direct your PSTs to upload their PESRP LMS PDF Certificates on deosemzg.github.io urgently. — Office of DEO (SE) Muzaffargarh`;
      return `
        <tr class="hover:bg-slate-50 border-b border-slate-100 text-xs">
          <td class="px-3 py-2.5 font-mono text-slate-400">${i + 1}</td>
          <td class="px-3 py-2.5 font-mono font-bold text-emerald-800">${escapeHtml(r.sch.emis_code)}</td>
          <td class="px-3 py-2.5 font-semibold text-slate-900">${escapeHtml(r.sch.school_name)}</td>
          <td class="px-3 py-2.5">${escapeHtml(r.sch.head_name || '-')}<div class="text-[11px] font-mono text-slate-500 flex items-center gap-1">${escapeHtml(r.sch.head_phone_whatsapp || '-')} ${renderWaIconBtn(r.sch.head_phone_whatsapp, waMsg, 'Send WhatsApp Reminder to Head')}</div></td>
          <td class="px-3 py-2.5 text-center font-bold">${r.total}</td>
          <td class="px-3 py-2.5 text-center font-bold text-emerald-700">${r.verified}</td>
          <td class="px-3 py-2.5 text-center font-bold text-rose-700">${r.pending}</td>
          <td class="px-3 py-2.5 text-center"><span class="px-2 py-0.5 rounded-full text-[10px] font-bold ${badge}">${r.status} (${r.pct}%)</span></td>
          <td class="px-3 py-2.5 text-right">
            <button data-pst-open-sch="${r.sch.id}" class="px-2.5 py-1 rounded bg-emerald-50 hover:bg-emerald-100 text-emerald-800 font-semibold">View PSTs</button>
          </td>
        </tr>`;
    }).join('');

    tableHtml = `
      <div class="overflow-x-auto">
        <table class="w-full text-left border-collapse">
          <thead class="bg-slate-50 border-b border-slate-200 text-[11px] font-bold text-slate-600 uppercase">
            <tr>
              <th class="px-3 py-2.5">Sr.</th>
              <th class="px-3 py-2.5">EMIS</th>
              <th class="px-3 py-2.5">School Name</th>
              <th class="px-3 py-2.5">Head &amp; WhatsApp</th>
              <th class="px-3 py-2.5 text-center">Total PSTs</th>
              <th class="px-3 py-2.5 text-center">Verified</th>
              <th class="px-3 py-2.5 text-center">Pending</th>
              <th class="px-3 py-2.5 text-center">Status</th>
              <th class="px-3 py-2.5 text-right">Action</th>
            </tr>
          </thead>
          <tbody>${bodyRows || '<tr><td colspan="9" class="p-8 text-center text-xs text-slate-400">No schools match this filter.</td></tr>'}</tbody>
        </table>
      </div>`;
  }

  document.getElementById('main-content').innerHTML = `
    <div class="space-y-4">
      <div class="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <div class="glass-surface rounded-xl p-3.5 shadow-sm">
          <div class="text-[11px] font-semibold text-slate-500 uppercase">Eligible PST / ESE (BS-14)</div>
          <div class="text-2xl font-extrabold text-slate-900 mt-1">${totalPsts}</div>
          <div class="text-[10px] text-slate-500">${eligibleSchools.length} Eligible School(s) (17 non-PST schools excluded)</div>
        </div>
        <div class="glass-surface rounded-xl p-3.5 shadow-sm">
          <div class="text-[11px] font-semibold text-emerald-700 uppercase">QR Verified Certificates</div>
          <div class="text-2xl font-extrabold text-emerald-700 mt-1">${verifiedPsts}</div>
          <div class="text-[10px] text-emerald-700">${totalPsts ? Math.round((verifiedPsts / totalPsts) * 100) : 0}% Completed</div>
        </div>
        <div class="glass-surface rounded-xl p-3.5 shadow-sm">
          <div class="text-[11px] font-semibold text-rose-700 uppercase">Pending Defaulter PSTs</div>
          <div class="text-2xl font-extrabold text-rose-700 mt-1">${pendingPsts}</div>
          <div class="text-[10px] text-rose-600">Auto-clears on valid QR upload</div>
        </div>
        <div class="glass-surface rounded-xl p-3.5 shadow-sm">
          <div class="text-[11px] font-semibold text-indigo-700 uppercase">Schools Status</div>
          <div class="text-2xl font-extrabold text-indigo-800 mt-1">${completedSchools} <span class="text-xs font-medium text-slate-400">Complete</span></div>
          <div class="text-[10px] text-amber-700">${pendingSchools} School(s) have pending PSTs</div>
        </div>
      </div>

      ${isDeo ? `
        <div class="flex flex-wrap items-center gap-2">
          <button id="pst-tab-schools" class="px-4 py-2 rounded-lg ${pstCertTab==='schools'?'bg-emerald-700 text-white shadow-sm':'bg-white/80 border border-slate-300 text-slate-700'} text-xs font-bold">School-Wise PSTs &amp; Status (${eligibleSchools.length})</button>
          <button id="pst-tab-staff" class="px-4 py-2 rounded-lg ${pstCertTab==='staff'?'bg-emerald-700 text-white shadow-sm':'bg-white/80 border border-slate-300 text-slate-700'} text-xs font-bold">Staff-Wise PST / ESE (${totalPsts})</button>
        </div>
      ` : ''}

      <div class="glass-surface rounded-xl shadow-sm overflow-hidden">
        <div class="p-4 border-b border-slate-200 flex flex-wrap items-center justify-between gap-3">
          <div class="flex flex-wrap items-center gap-2 flex-1">
            <input id="pst-search" value="${escapeHtml(searchQuery)}" placeholder="Search Teacher, CNIC, School, EMIS..." class="w-full sm:max-w-xs px-3 py-2 border border-slate-300 rounded-lg text-xs outline-none focus:ring-2 focus:ring-emerald-600" />
            ${isDeo && pstCertTab === 'staff' ? `
              <select id="pst-school-filter" class="px-3 py-2 border border-slate-300 rounded-lg text-xs bg-white max-w-[220px]">
                <option value="All">All Eligible Schools (${eligibleSchools.length})</option>
                ${eligibleSchools.map(s => `<option value="${s.id}" ${pstCertSchoolFilter===s.id?'selected':''}>${escapeHtml(s.school_name)} (${s.emis_code})</option>`).join('')}
              </select>
            ` : ''}
            <select id="pst-status-filter" class="px-3 py-2 border border-slate-300 rounded-lg text-xs bg-white font-semibold">
              ${isDeo && pstCertTab === 'schools' ? `
                <option value="All" ${pstCertStatusFilter==='All'?'selected':''}>All Eligible Schools (${eligibleSchools.length})</option>
                <option value="Pending" ${pstCertStatusFilter==='Pending'?'selected':''}>Schools with Pending PSTs (${pendingSchools})</option>
                <option value="ZeroUploaded" ${pstCertStatusFilter==='ZeroUploaded'?'selected':''}>0% Pending (No Upload Yet)</option>
                <option value="InProgress" ${pstCertStatusFilter==='InProgress'?'selected':''}>In Progress / Partial</option>
                <option value="Verified" ${pstCertStatusFilter==='Verified'?'selected':''}>100% Completed (${completedSchools})</option>
              ` : `
                <option value="All" ${pstCertStatusFilter==='All'?'selected':''}>All PST / ESE (${totalPsts})</option>
                <option value="Pending" ${pstCertStatusFilter==='Pending'?'selected':''}>Pending Defaulters (${pendingPsts})</option>
                <option value="Verified" ${pstCertStatusFilter==='Verified'?'selected':''}>Verified Only (${verifiedPsts})</option>
              `}
            </select>
          </div>
          <div class="flex flex-wrap items-center gap-2">
            <button id="pst-sync-drive" class="px-3 py-2 rounded-lg border border-emerald-600 text-emerald-800 bg-emerald-50 hover:bg-emerald-100 text-xs font-bold flex items-center gap-1" title="Check Google Drive and auto-remove any manually deleted certificates"><i data-lucide="refresh-cw" class="w-3.5 h-3.5"></i> Sync Drive</button>
            <button id="pst-exp-wa" class="px-3 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold">WhatsApp Copy</button>
            ${isDeo && pstCertTab === 'schools' ? `
              <button id="pst-exp-pend-xlsx" class="px-3 py-2 rounded-lg bg-orange-600 hover:bg-orange-700 text-white text-xs font-semibold flex items-center gap-1" title="Download Only Schools with Pending PSTs (Excel)"><i data-lucide="file-spreadsheet" class="w-3.5 h-3.5"></i> Pending Excel</button>
              <button id="pst-exp-pend-pdf" class="px-3 py-2 rounded-lg bg-rose-700 hover:bg-rose-800 text-white text-xs font-semibold flex items-center gap-1" title="Download Only Schools with Pending PSTs (PDF)"><i data-lucide="file-text" class="w-3.5 h-3.5"></i> Pending PDF</button>
            ` : ''}
            <button id="pst-exp-excel" class="px-3 py-2 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-semibold flex items-center gap-1"><i data-lucide="file-spreadsheet" class="w-3.5 h-3.5"></i> ${isDeo && pstCertTab === 'schools' ? 'Total Status Excel' : 'Excel'}</button>
            <button id="pst-exp-pdf" class="px-3 py-2 rounded-lg bg-slate-800 hover:bg-slate-900 text-white text-xs font-semibold flex items-center gap-1"><i data-lucide="file-text" class="w-3.5 h-3.5"></i> ${isDeo && pstCertTab === 'schools' ? 'Total Status PDF' : 'PDF'}</button>
          </div>
        </div>
        ${tableHtml}
      </div>
    </div>
  `;

  document.getElementById('pst-tab-staff')?.addEventListener('click', () => { pstCertTab = 'staff'; pstCertStatusFilter = 'All'; renderPstTraining(searchQuery); });
  document.getElementById('pst-tab-schools')?.addEventListener('click', () => { pstCertTab = 'schools'; pstCertStatusFilter = 'All'; renderPstTraining(searchQuery); });
  document.getElementById('pst-search')?.addEventListener('input', e => {
    const val = e.target.value, pos = e.target.selectionStart;
    clearTimeout(pstCertSearchTimer);
    pstCertSearchTimer = setTimeout(() => {
      renderPstTraining(val);
      const inp = document.getElementById('pst-search');
      if (inp) { inp.focus(); inp.setSelectionRange(pos, pos); }
    }, 180);
  });
  document.getElementById('pst-school-filter')?.addEventListener('change', e => { pstCertSchoolFilter = e.target.value; renderPstTraining(searchQuery); });
  document.getElementById('pst-status-filter')?.addEventListener('change', e => { pstCertStatusFilter = e.target.value; renderPstTraining(searchQuery); });
  document.querySelectorAll('[data-pst-upload]').forEach(b => b.addEventListener('click', () => openUploadPstCertModal(b.dataset.pstUpload)));
  document.querySelectorAll('[data-pst-del]').forEach(b => b.addEventListener('click', () => deletePstCertificate(b.dataset.pstDel)));
  document.getElementById('pst-sync-drive')?.addEventListener('click', syncPstCertificatesWithDrive);
  document.querySelectorAll('[data-pst-open-sch]').forEach(b => b.addEventListener('click', () => {
    pstCertTab = 'staff';
    pstCertSchoolFilter = b.dataset.pstOpenSch;
    renderPstTraining('');
  }));

  // Exports (Staff-Wise or School-Wise matching active tab & filter)
  document.getElementById('pst-exp-wa')?.addEventListener('click', () => {
    if (pstCertTab === 'schools' && isDeo) {
      const target = pstCertStatusFilter === 'All' ? filteredSchools.filter(r => r.pending > 0) : filteredSchools;
      if (!target.length) return toast('No schools in this list to copy.', 'info');
      const lines = target.map((r, i) => `${i + 1}. ${r.sch.emis_code} - ${r.sch.school_name} (${r.sch.head_name || 'Head'}, ${r.sch.head_phone_whatsapp || '-'}) — Pending: ${r.pending}/${r.total}`);
      const msg = `*OFFICE OF THE DEO (SE) MUZAFFARGARH*\n*PST/ESE (BS-14) Training Certificates — School-Wise (${pstCertStatusFilter === 'All' ? 'Pending' : pstCertStatusFilter})*\nTotal Schools: ${target.length}\n\n${lines.join('\n')}`;
      navigator.clipboard?.writeText(msg).then(() => toast(`Copied ${target.length} school(s) for WhatsApp ✓`));
    } else {
      const target = pstCertStatusFilter === 'All' ? filteredStaff.filter(r => r.status === 'Pending') : filteredStaff;
      if (!target.length) return toast('No staff records in this list to copy.', 'info');
      const lines = target.map((r, i) => `${i + 1}. ${r.st.name} (${r.st.designation} BS-${r.st.bps}) — ${r.sch?.school_name || ''} (${r.sch?.emis_code || ''}) | ${r.st.whatsapp_no || r.st.cell_no || '-'}`);
      const msg = `*OFFICE OF THE DEO (SE) MUZAFFARGARH*\n*PST/ESE (BS-14) Training Certificates — Staff-Wise (${pstCertStatusFilter === 'All' ? 'Pending Defaulters' : pstCertStatusFilter})*\nTotal Staff: ${target.length}\n\n${lines.join('\n')}`;
      navigator.clipboard?.writeText(msg).then(() => toast(`Copied ${target.length} PST/ESE record(s) for WhatsApp ✓`));
    }
  });

  document.getElementById('pst-exp-pend-xlsx')?.addEventListener('click', () => {
    const pend = schoolRows.filter(r => r.pending > 0);
    if (!pend.length) return toast('No pending schools found!', 'info');
    const data = pend.map((r, i) => ({
      'Sr.': i + 1, 'EMIS Code': r.sch.emis_code, 'School Name': r.sch.school_name,
      'Head Name': r.sch.head_name || '', 'Head WhatsApp': r.sch.head_phone_whatsapp || '',
      'Total PST/ESE': r.total, 'Verified': r.verified, 'Pending': r.pending, 'Completion %': r.pct + '%', 'Status': r.status
    }));
    exportToExcel('LMS_Certificates_PSTs_Pending_Schools', data);
  });
  document.getElementById('pst-exp-pend-pdf')?.addEventListener('click', () => {
    const pend = schoolRows.filter(r => r.pending > 0);
    if (!pend.length) return toast('No pending schools found!', 'info');
    const headers = ['Sr.', 'EMIS', 'School Name', 'Head & WhatsApp', 'Total PST', 'Verified', 'Pending', 'Status'];
    const body = pend.map((r, i) => [
      String(i + 1), r.sch.emis_code, r.sch.school_name, `${r.sch.head_name || '-'} (${r.sch.head_phone_whatsapp || '-'})`,
      String(r.total), String(r.verified), String(r.pending), `${r.status} (${r.pct}%)`
    ]);
    exportToPDF(`LMS Certificates (PSTs) — Pending Schools Status (${pend.length})`, headers, body, 'LMS_Certificates_PSTs_Pending_Schools');
  });

  document.getElementById('pst-exp-excel')?.addEventListener('click', () => {
    if (pstCertTab === 'schools' && isDeo) {
      const data = filteredSchools.map((r, i) => ({
        'Sr.': i + 1, 'EMIS Code': r.sch.emis_code, 'School Name': r.sch.school_name,
        'Head Name': r.sch.head_name || '', 'Head WhatsApp': r.sch.head_phone_whatsapp || '',
        'Total PST/ESE': r.total, 'Verified': r.verified, 'Pending': r.pending, 'Completion %': r.pct + '%', 'Status': r.status
      }));
      exportToExcel(`PST_Training_School_Wise_${pstCertStatusFilter}`, data);
    } else {
      const data = filteredStaff.map((r, i) => ({
        'Sr.': i + 1, 'EMIS Code': r.sch?.emis_code || '', 'School Name': r.sch?.school_name || '',
        'Teacher Name': r.st.name, 'CNIC': r.st.cnic || '', 'Designation': r.st.designation || '',
        'BPS': r.st.bps || 14, 'WhatsApp / Cell': r.st.whatsapp_no || r.st.cell_no || '',
        'Status': r.status, 'Certificate PDF URL': r.cert?.file_url || '', 'PESRP Verify URL': r.cert?.qr_url || ''
      }));
      exportToExcel(`PST_Training_Staff_Wise_${pstCertStatusFilter}`, data);
    }
  });

  document.getElementById('pst-exp-pdf')?.addEventListener('click', () => {
    if (pstCertTab === 'schools' && isDeo) {
      const headers = ['Sr.', 'EMIS', 'School Name', 'Head & WhatsApp', 'Total PST', 'Verified', 'Pending', 'Status'];
      const body = filteredSchools.map((r, i) => [
        String(i + 1), r.sch.emis_code, r.sch.school_name, `${r.sch.head_name || '-'} (${r.sch.head_phone_whatsapp || '-'})`,
        String(r.total), String(r.verified), String(r.pending), `${r.status} (${r.pct}%)`
      ]);
      exportToPDF(`PST/ESE (BS-14) Training Certificates — School-Wise (${pstCertStatusFilter})`, headers, body, `PST_Training_School_Wise_${pstCertStatusFilter}`);
    } else {
      const headers = isDeo
        ? ['Sr.', 'EMIS', 'School Name', 'Teacher Name', 'CNIC', 'Designation', 'Cell/WA', 'Status']
        : ['Sr.', 'Teacher Name', 'CNIC', 'Designation', 'Cell/WA', 'Status'];
      const body = filteredStaff.map((r, i) => isDeo
        ? [String(i + 1), r.sch?.emis_code || '', r.sch?.school_name || '', r.st.name, r.st.cnic || '-', `${r.st.designation} (BS-${r.st.bps})`, r.st.whatsapp_no || r.st.cell_no || '-', r.status]
        : [String(i + 1), r.st.name, r.st.cnic || '-', `${r.st.designation} (BS-${r.st.bps})`, r.st.whatsapp_no || r.st.cell_no || '-', r.status]
      );
      exportToPDF(`PST/ESE (BS-14) Training Certificates — Staff-Wise (${pstCertStatusFilter})`, headers, body, `PST_Training_Staff_Wise_${pstCertStatusFilter}`);
    }
  });

  lucide.createIcons();
}
