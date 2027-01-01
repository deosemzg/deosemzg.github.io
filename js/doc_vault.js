// ============================================================================
// DEA (SE) MUZAFFARGARH PORTAL — MY DOCUMENTS MODULE (v2.7)
// Phase 1: STIs First -> Phase 2: Regular Staff
// Features:
//  - 15 Optional Standard PDF Slots (upload only what applies — e.g. BS or Graduation/Masters)
//  - Multiple Extension Orders & Multiple Extension Joining Reports support
//  - Upload Custom Documents with custom names + Rename anytime (Portal + Supabase + Drive)
//  - Clear & readable PDF upload (3 MB max) with in-browser Auto-Blur, Darkness & Low-Res check
//  - In-Portal PDF Viewer Modal + Direct Download for every document
//  - All-in-One Combined PDF: View All-in-One in Portal & Download All-in-One PDF (STI, Head & DEO)
//  - Auto-sorted on 5 TB Google Drive:
//      STI_Document_Vault / <EMIS> - <School Name> / <Staff Name> (<CNIC>) /
//  - School Head Verify / Return with Remarks + 1-click Delete (Supabase + Drive)
// ============================================================================

const STI_VAULT_CHECKLIST = [
  { key: 'CNIC', label: 'CNIC (Front & Back)', category: 'Identity & Bank', required: false },
  { key: 'Bank_Blank_Cheque', label: 'Bank Account Blank Cheque Pic (PDF)', category: 'Identity & Bank', required: false },
  { key: 'SSC_Matric', label: 'SSC / Matric', category: 'Academic Qualifications', required: false },
  { key: 'Intermediate', label: 'Intermediate (FA / FSc / ICS)', category: 'Academic Qualifications', required: false },
  { key: 'Graduation', label: 'Graduation (BA / BSc / B.Com)', category: 'Academic Qualifications', required: false },
  { key: 'BS', label: 'BS (4-Year / BS Hons)', category: 'Academic Qualifications', required: false },
  { key: 'Masters', label: 'Masters (MA / MSc)', category: 'Academic Qualifications', required: false },
  { key: 'MPhil', label: 'M.Phil / MS', category: 'Academic Qualifications', required: false },
  { key: 'PhD', label: 'Ph.D', category: 'Academic Qualifications', required: false },
  { key: 'BEd', label: 'B.Ed', category: 'Professional Qualifications', required: false },
  { key: 'MEd', label: 'M.Ed', category: 'Professional Qualifications', required: false },
  { key: 'First_Appointment_Order', label: 'First Appointment Order', category: 'Appointment & Extension Orders', required: false },
  { key: 'First_Joining_Report', label: 'First Joining Report', category: 'Appointment & Extension Orders', required: false },
  { key: 'Extension_Order', label: 'Extension Order #1', category: 'Appointment & Extension Orders', required: false },
  { key: 'Extension_Joining_Report', label: 'Extension Joining Report #1', category: 'Appointment & Extension Orders', required: false }
];

const STI_VAULT_MAX_BYTES = 3 * 1024 * 1024; // 3 MB mobile cap

function getVaultWebhookUrl() {
  return (typeof PST_DRIVE_WEBHOOK_URL !== 'undefined' && PST_DRIVE_WEBHOOK_URL)
    ? PST_DRIVE_WEBHOOK_URL
    : 'https://script.google.com/macros/s/AKfycbyZXAb2oNPVNL_r6-JSbfk-foWgUUdxW-4-qAKRgdbxUnhfRuKj5W3AYe6vhk04OOuK/exec';
}

function isCustomOrExtraDocType(docType) {
  const k = String(docType || '');
  return k.startsWith('CUSTOM_') || k.startsWith('EXT_ORDER_') || k.startsWith('EXT_JOIN_');
}

function getVaultDocDisplayTitle(docOrKey) {
  if (!docOrKey) return '';
  if (typeof docOrKey === 'string') {
    const found = STI_VAULT_CHECKLIST.find(item => item.key === docOrKey);
    return found ? found.label : docOrKey.replace(/_/g, ' ');
  }
  const found = STI_VAULT_CHECKLIST.find(item => item.key === docOrKey.doc_type);
  if (found) return found.label;
  if (docOrKey.file_name) {
    return String(docOrKey.file_name).replace(/\.pdf$/i, '').trim() || String(docOrKey.doc_type || 'Custom Document');
  }
  return String(docOrKey.doc_type || 'Custom Document').replace(/_/g, ' ');
}

function extractDriveIdFromUrl(url) {
  const raw = String(url || '').trim();
  if (!raw) return '';
  const m1 = raw.match(/\/file\/d\/([a-zA-Z0-9_-]+)/);
  if (m1 && m1[1]) return m1[1];
  const m2 = raw.match(/[?&]id=([a-zA-Z0-9_-]+)/);
  if (m2 && m2[1]) return m2[1];
  return '';
}

function getDrivePreviewUrl(url) {
  const id = extractDriveIdFromUrl(url);
  return id ? `https://drive.google.com/file/d/${id}/preview` : String(url || '#');
}

function getDriveDownloadUrl(url) {
  const id = extractDriveIdFromUrl(url);
  return id ? `https://drive.google.com/uc?export=download&id=${id}` : String(url || '#');
}

// --- IN-PORTAL PDF VIEWER MODAL (SINGLE PDF OR MERGED ALL-IN-ONE PDF) ---
let _activeBlobViewerUrl = null;
function openInPortalPdfViewer(title, previewUrl, downloadUrl, downloadFilename = '') {
  if (_activeBlobViewerUrl && _activeBlobViewerUrl !== previewUrl) {
    try { URL.revokeObjectURL(_activeBlobViewerUrl); } catch (e) {}
    _activeBlobViewerUrl = null;
  }
  if (String(previewUrl).startsWith('blob:')) {
    _activeBlobViewerUrl = previewUrl;
  }
  const dlAttr = downloadFilename ? `download="${escapeHtml(downloadFilename)}"` : 'download';
  openModal(`PDF Viewer — ${title}`, `
    <div class="space-y-3">
      <div class="flex flex-wrap items-center justify-between gap-2 bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 text-xs">
        <span class="font-bold text-slate-700 truncate">${escapeHtml(title)}</span>
        <div class="flex flex-wrap items-center gap-2 shrink-0">
          <a href="${escapeHtml(downloadUrl || previewUrl)}" ${dlAttr} target="_blank" rel="noopener noreferrer" class="px-3 py-1.5 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-semibold inline-flex items-center gap-1.5">
            <i data-lucide="download" class="w-3.5 h-3.5"></i> Download PDF
          </a>
          <a href="${escapeHtml(previewUrl)}" target="_blank" rel="noopener noreferrer" class="px-3 py-1.5 rounded-lg border border-slate-300 bg-white hover:bg-slate-100 text-slate-700 text-xs font-semibold inline-flex items-center gap-1.5">
            <i data-lucide="external-link" class="w-3.5 h-3.5"></i> Full Screen
          </a>
        </div>
      </div>
      <div class="w-full rounded-xl overflow-hidden border border-slate-300 bg-slate-900/5" style="height: 74vh;">
        <iframe src="${escapeHtml(previewUrl)}" class="w-full h-full border-0" allow="autoplay"></iframe>
      </div>
    </div>
  `, 'max-w-5xl');
  if (typeof lucide !== 'undefined') lucide.createIcons();
}

// --- ALL-IN-ONE COMBINED PDF BUILDER (VIEW IN PORTAL OR DOWNLOAD) ---
function getOrderedDocsForStaff(staffId) {
  const docs = (state.stiDocumentVault || []).filter(d => d.staff_id === staffId);
  const orderMap = new Map(STI_VAULT_CHECKLIST.map((item, idx) => [item.key, idx]));
  return docs.slice().sort((a, b) => {
    const ia = orderMap.has(a.doc_type) ? orderMap.get(a.doc_type) : (String(a.doc_type).startsWith('EXT_') ? 50 : 100);
    const ib = orderMap.has(b.doc_type) ? orderMap.get(b.doc_type) : (String(b.doc_type).startsWith('EXT_') ? 50 : 100);
    if (ia !== ib) return ia - ib;
    return String(a.uploaded_at || '').localeCompare(String(b.uploaded_at || ''));
  });
}

function base64ToUint8Array(b64) {
  const bin = atob(b64);
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
  return bytes;
}

async function buildAndOpenAllInOnePdf(staffId, mode = 'download') {
  const st = state.staff.find(x => x.id === staffId);
  if (!st) return toast('Staff record not found.', 'error');
  const docs = getOrderedDocsForStaff(staffId);
  if (!docs.length) return toast('No documents uploaded yet for this staff member.', 'error');
  if (typeof PDFLib === 'undefined' || !PDFLib.PDFDocument) {
    return toast('PDF merger library is still loading. Please try again in a moment.', 'error');
  }

  toast(`Preparing All-in-One PDF (${docs.length} document${docs.length === 1 ? '' : 's'})...`, 'info');
  try {
    const mergedPdf = await PDFLib.PDFDocument.create();
    let mergedCount = 0;

    for (let i = 0; i < docs.length; i++) {
      const doc = docs[i];
      const res = await fetch(getVaultWebhookUrl(), {
        method: 'POST',
        headers: { 'Content-Type': 'text/plain;charset=utf-8' },
        body: JSON.stringify({ action: 'fetch_base64', fileUrl: doc.file_url })
      });
      const json = await res.json();
      if (!json || !json.ok || !json.base64) {
        console.warn('Skipped document during merge:', doc.doc_type, json && json.error);
        continue;
      }
      const bytes = base64ToUint8Array(json.base64);
      const srcPdf = await PDFLib.PDFDocument.load(bytes, { ignoreEncryption: true });
      const copiedPages = await mergedPdf.copyPages(srcPdf, srcPdf.getPageIndices());
      copiedPages.forEach(p => mergedPdf.addPage(p));
      mergedCount++;
    }

    if (mergedCount === 0) {
      throw new Error('Could not fetch PDFs from Drive. Make sure Apps Script Webhook v2.7 is deployed as New Version.');
    }

    const finalBytes = await mergedPdf.save();
    const blob = new Blob([finalBytes], { type: 'application/pdf' });
    const blobUrl = URL.createObjectURL(blob);
    const cleanStaffName = String(st.name || 'Staff').replace(/[^a-zA-Z0-9]+/g, '_');
    const outFileName = `${cleanStaffName}_All_Documents.pdf`;

    if (mode === 'view') {
      openInPortalPdfViewer(`${st.name} — All-in-One Documents (${mergedCount} PDFs)`, blobUrl, blobUrl, outFileName);
    } else {
      const a = document.createElement('a');
      a.href = blobUrl;
      a.download = outFileName;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      setTimeout(() => { try { URL.revokeObjectURL(blobUrl); } catch (e) {} }, 60000);
      toast(`Downloaded All-in-One PDF (${mergedCount} documents merged) ✓`);
    }
  } catch (err) {
    toast(err.message || 'Failed to build All-in-One PDF', 'error');
  }
}

// --- IN-BROWSER PDF QUALITY ANALYZER (BLUR, DARKNESS & LOW-RES) ---
function analyzeCanvasQuality(canvas) {
  const w = canvas.width;
  const h = canvas.height;
  if (w < 420 || h < 300) {
    return { ok: false, score: 20, reason: `PDF page resolution too low (${w}×${h}px). Please scan and upload a clear, readable PDF.` };
  }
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
    return { ok: false, score: 25, reason: 'Document scan is too dark. Please rescan in bright light and upload a clear, readable PDF.' };
  }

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
    return { ok: false, score: 30, reason: 'PDF appears blurry or unreadable. Please scan clearly and upload a sharp PDF.' };
  }
  const score = Math.min(100, Math.max(65, Math.round(60 + Math.min(40, variance / 8))));
  return { ok: true, score, reason: 'Clear & readable PDF' };
}

async function verifyUploadedDocQuality(file) {
  if (!file) return { ok: false, score: 0, reason: 'No file selected.' };
  if (file.size > STI_VAULT_MAX_BYTES) {
    return { ok: false, score: 0, reason: `File is ${(file.size / (1024 * 1024)).toFixed(2)} MB — maximum allowed size is 3 MB.` };
  }
  const isPdf = file.type === 'application/pdf' || /\.pdf$/i.test(file.name);
  if (!isPdf) {
    return { ok: false, score: 0, reason: 'Only clear, readable PDF (.pdf) files are accepted.' };
  }

  try {
    const canvas = document.createElement('canvas');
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
  } catch (e) {
    return { ok: false, score: 0, reason: 'Could not read PDF file. Please upload a valid, uncorrupted PDF.' };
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

async function uploadDocToStiVault(staffRec, docKey, file, statusEl, customTitle = '') {
  const sch = getSchoolById(staffRec.school_id);
  const emis = String(sch?.emis_code || staffRec.emis_code || '').trim();
  const schoolFolder = `${emis} - ${sch?.school_name || 'School'}`;
  const staffFolder = `${staffRec.name || 'Staff'} (${staffRec.cnic || staffRec.personal_no || 'ID'})`;

  const cleanCustom = String(customTitle || '').replace(/[\\/:*?"<>|]+/g, ' ').trim();
  const cleanFileName = cleanCustom
    ? `${cleanCustom}.pdf`
    : `${docKey}_${String(staffRec.name || 'Staff').replace(/[^a-zA-Z0-9]+/g, '_')}.pdf`;

  if (statusEl) statusEl.textContent = 'Checking PDF clarity, brightness & readability...';
  const quality = await verifyUploadedDocQuality(file);
  if (!quality.ok) {
    throw new Error(quality.reason);
  }

  if (statusEl) statusEl.textContent = `Clear PDF Passed (${quality.score}/100) — Uploading to Google Drive...`;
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
      mimeType: 'application/pdf',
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

async function renameVaultDoc(docId, reopenModal = false, modalStaffId = '') {
  const doc = (state.stiDocumentVault || []).find(d => d.id === docId);
  if (!doc) return;
  const currentTitle = getVaultDocDisplayTitle(doc);
  const entered = prompt('Enter new document name:', currentTitle);
  if (entered === null) return;
  const cleanTitle = entered.replace(/[\\/:*?"<>|]+/g, ' ').trim();
  if (!cleanTitle) return toast('Document name cannot be empty.', 'error');
  const newFileName = cleanTitle.toLowerCase().endsWith('.pdf') ? cleanTitle : `${cleanTitle}.pdf`;
  doc.file_name = newFileName;
  saveState();
  await sbUpdate('sti_document_vault', doc.id, { file_name: newFileName });
  if (doc.file_url) {
    fetch(getVaultWebhookUrl(), {
      method: 'POST',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify({ action: 'rename', fileUrl: doc.file_url, filename: newFileName })
    }).catch(() => {});
  }
  toast(`Renamed to "${cleanTitle}" ✓`);
  if (reopenModal && modalStaffId) openStaffVaultModal(modalStaffId);
  else renderDocumentVault();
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
  renderDocumentVault();
  toast(newStatus === 'Verified' ? 'Document verified ✓' : 'Document returned to staff for re-upload', 'info');
}

async function deleteVaultDoc(docId, reopenModal = false, modalStaffId = '') {
  const doc = (state.stiDocumentVault || []).find(d => d.id === docId);
  if (!doc) return;
  confirmAction('Delete Document', `Delete "${getVaultDocDisplayTitle(doc)}" for ${doc.staff_name}? This will also move the PDF to Google Drive Trash.`, async () => {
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
    if (reopenModal && modalStaffId) openStaffVaultModal(modalStaffId);
    else renderDocumentVault();
    toast('Document deleted from My Documents & Google Drive');
  });
}

function openCustomUploadModal(staffId, presetType = 'CUSTOM', defaultTitle = '', reopenModal = false) {
  const st = state.staff.find(x => x.id === staffId);
  if (!st) return;
  const heading = presetType === 'EXT_ORDER'
    ? 'Add Another Extension Order'
    : presetType === 'EXT_JOIN'
      ? 'Add Another Extension Joining Report'
      : 'Upload Custom Document';
  openModal(`${heading} — ${st.name}`, `
    <form id="custom-doc-upload-form" class="space-y-4 text-xs">
      <div>
        <label class="block font-semibold text-slate-700 mb-1">Document Name *</label>
        <input id="cdoc-title" type="text" required value="${escapeHtml(defaultTitle)}" placeholder="e.g. Extension Order #2 (2026), Domicile, Experience Certificate..." class="w-full px-3 py-2 border border-slate-300 rounded-lg outline-none focus:ring-2 focus:ring-emerald-600" />
        <p class="text-[11px] text-slate-400 mt-1">You can rename this document anytime after uploading.</p>
      </div>
      <div>
        <label class="block font-semibold text-slate-700 mb-1">Select Clear, Readable PDF (Max 3 MB) *</label>
        <input id="cdoc-file" type="file" accept=".pdf,application/pdf" required class="w-full px-3 py-2 border border-slate-300 rounded-lg bg-white" />
      </div>
      <div id="cdoc-status" class="hidden text-[11px] font-semibold text-blue-700"></div>
      <div class="flex justify-end gap-2 pt-3 border-t border-slate-200">
        <button type="button" onclick="closeModal()" class="px-4 py-2 rounded-lg border border-slate-300 text-slate-700 font-semibold">Cancel</button>
        <button id="cdoc-submit-btn" type="submit" class="px-5 py-2 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white font-semibold">Upload PDF</button>
      </div>
    </form>
  `, 'max-w-md');

  document.getElementById('custom-doc-upload-form').addEventListener('submit', async e => {
    e.preventDefault();
    const title = document.getElementById('cdoc-title').value.trim();
    const fileInput = document.getElementById('cdoc-file');
    const file = fileInput.files && fileInput.files[0];
    if (!title || !file) return;
    const statusEl = document.getElementById('cdoc-status');
    const submitBtn = document.getElementById('cdoc-submit-btn');
    if (statusEl) {
      statusEl.className = 'text-[11px] font-semibold text-blue-700';
      statusEl.textContent = 'Analyzing PDF clarity & readability...';
    }
    if (submitBtn) submitBtn.disabled = true;
    try {
      const docKey = `${presetType}_${Date.now()}`;
      await uploadDocToStiVault(st, docKey, file, statusEl, title);
      toast(`"${title}" uploaded ✓`);
      closeModal();
      if (reopenModal) openStaffVaultModal(staffId);
      else renderDocumentVault();
    } catch (err) {
      if (statusEl) {
        statusEl.className = 'text-[11px] font-bold text-rose-700 bg-rose-50 border border-rose-200 rounded-lg px-2.5 py-1.5';
        statusEl.textContent = 'Rejected: ' + (err.message || 'Upload failed');
      }
      if (submitBtn) submitBtn.disabled = false;
      toast(err.message || 'PDF rejected', 'error');
    }
  });
}

let vaultPhaseFilter = 'STI';
let vaultSearchQuery = '';

function renderSingleDocCardHtml(st, itemOrDoc, isExtra, isAdminView) {
  const doc = isExtra ? itemOrDoc : (state.stiDocumentVault || []).find(d => d.staff_id === st.id && d.doc_type === itemOrDoc.key);
  const docKey = isExtra ? itemOrDoc.doc_type : itemOrDoc.key;
  const title = isExtra ? getVaultDocDisplayTitle(itemOrDoc) : itemOrDoc.label;
  const dlUrl = doc ? getDriveDownloadUrl(doc.file_url) : '';
  const previewUrl = doc ? getDrivePreviewUrl(doc.file_url) : '';

  const badge = !doc
    ? `<span class="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-slate-100 text-slate-500">Optional</span>`
    : doc.verify_status === 'Verified'
      ? `<span class="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-800">Verified ✓</span>`
      : doc.verify_status === 'Returned'
        ? `<span class="px-2 py-0.5 rounded-full text-[10px] font-bold bg-rose-100 text-rose-700">Returned — Re-upload</span>`
        : `<span class="px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-100 text-amber-800">Awaiting Verification</span>`;

  return `
    <div class="glass-surface rounded-xl p-3.5 border border-slate-200/80 space-y-2.5">
      <div class="flex items-center justify-between gap-2">
        <div class="text-xs font-bold text-slate-900 flex items-center gap-1.5 min-w-0">
          <span class="truncate">${escapeHtml(title)}</span>
          ${isExtra ? `<span class="px-1.5 py-0.5 rounded text-[9px] font-bold bg-indigo-50 text-indigo-700 shrink-0">Custom</span>` : ''}
        </div>
        ${badge}
      </div>
      ${doc && doc.head_remarks ? `<div class="text-[11px] text-rose-700 bg-rose-50 border border-rose-200 rounded-lg px-2.5 py-1.5"><strong>Head Remarks:</strong> ${escapeHtml(doc.head_remarks)}</div>` : ''}
      <div class="flex flex-wrap items-center justify-between gap-2 pt-0.5">
        <div class="flex flex-wrap items-center gap-1.5">
          ${doc ? `<button type="button" data-vault-view-title="${escapeHtml(title)}" data-vault-view-preview="${escapeHtml(previewUrl)}" data-vault-view-dl="${escapeHtml(dlUrl)}" class="px-2.5 py-1 rounded-lg bg-blue-50 hover:bg-blue-100 text-blue-700 text-[11px] font-semibold inline-flex items-center gap-1"><i data-lucide="eye" class="w-3.5 h-3.5"></i> View</button>` : `<span class="text-[11px] text-slate-400">Not uploaded (Optional PDF)</span>`}
          ${doc ? `<a href="${escapeHtml(dlUrl)}" target="_blank" rel="noopener noreferrer" download class="px-2.5 py-1 rounded-lg bg-emerald-50 hover:bg-emerald-100 text-emerald-800 text-[11px] font-semibold inline-flex items-center gap-1"><i data-lucide="download" class="w-3.5 h-3.5"></i> Download (${doc.file_size_kb} KB)</a>` : ''}
          ${doc && isExtra ? `<button type="button" data-vault-rename="${doc.id}" class="px-2.5 py-1 rounded-lg bg-indigo-50 hover:bg-indigo-100 text-indigo-700 text-[11px] font-semibold">Rename</button>` : ''}
          ${isAdminView && doc && doc.verify_status !== 'Verified' ? `<button type="button" data-vault-verify="${doc.id}" class="px-2.5 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-[11px] font-semibold">Verify ✓</button>` : ''}
          ${isAdminView && doc && doc.verify_status !== 'Returned' ? `<button type="button" data-vault-return="${doc.id}" class="px-2.5 py-1 rounded-lg bg-amber-100 hover:bg-amber-200 text-amber-900 text-[11px] font-semibold">Return</button>` : ''}
          ${doc && (isAdminView || isExtra) ? `<button type="button" data-vault-del="${doc.id}" class="px-2.5 py-1 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-700 text-[11px] font-semibold">Delete</button>` : ''}
        </div>
        <label class="px-3 py-1 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white text-[11px] font-semibold cursor-pointer shrink-0">
          ${doc ? 'Replace PDF' : 'Upload PDF'}
          <input type="file" accept=".pdf,application/pdf" class="hidden" data-vault-upload-staff="${st.id}" data-vault-upload-doc="${escapeHtml(docKey)}" data-vault-upload-title="${isExtra ? escapeHtml(title) : ''}" />
        </label>
      </div>
      <div id="vault-status-${st.id}-${escapeHtml(docKey)}" class="hidden text-[11px] font-semibold text-emerald-700"></div>
    </div>
  `;
}

function renderStaffDocsSectionsHtml(st, isAdminView) {
  const myDocs = (state.stiDocumentVault || []).filter(d => d.staff_id === st.id);
  const categories = [...new Set(STI_VAULT_CHECKLIST.map(i => i.category))];
  const extraExtDocs = myDocs.filter(d => String(d.doc_type).startsWith('EXT_ORDER_') || String(d.doc_type).startsWith('EXT_JOIN_'));
  const customDocs = myDocs.filter(d => String(d.doc_type).startsWith('CUSTOM_'));
  const nextExtOrderNum = myDocs.filter(d => d.doc_type === 'Extension_Order' || String(d.doc_type).startsWith('EXT_ORDER_')).length + 1;
  const nextExtJoinNum = myDocs.filter(d => d.doc_type === 'Extension_Joining_Report' || String(d.doc_type).startsWith('EXT_JOIN_')).length + 1;

  const sectionsHtml = categories.map(cat => {
    const catItems = STI_VAULT_CHECKLIST.filter(i => i.category === cat);
    const isExtCat = cat === 'Appointment & Extension Orders';
    return `
      <div class="space-y-2.5">
        <div class="flex flex-wrap items-center justify-between gap-2 px-1">
          <div class="text-[11px] font-extrabold uppercase tracking-wider text-slate-500">${escapeHtml(cat)}</div>
          ${isExtCat ? `
            <div class="flex flex-wrap items-center gap-1.5">
              <button type="button" data-add-custom-doc="${st.id}" data-custom-type="EXT_ORDER" data-custom-default="Extension Order #${nextExtOrderNum}" class="px-2.5 py-1 rounded-lg bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 text-emerald-800 text-[11px] font-bold">+ Add Extension Order</button>
              <button type="button" data-add-custom-doc="${st.id}" data-custom-type="EXT_JOIN" data-custom-default="Extension Joining Report #${nextExtJoinNum}" class="px-2.5 py-1 rounded-lg bg-blue-50 hover:bg-blue-100 border border-blue-200 text-blue-800 text-[11px] font-bold">+ Add Extension Joining</button>
            </div>
          ` : ''}
        </div>
        <div class="grid grid-cols-1 md:grid-cols-2 gap-3">
          ${catItems.map(item => renderSingleDocCardHtml(st, item, false, isAdminView)).join('')}
          ${isExtCat ? extraExtDocs.map(doc => renderSingleDocCardHtml(st, doc, true, isAdminView)).join('') : ''}
        </div>
      </div>
    `;
  }).join('');

  const customSectionHtml = `
    <div class="space-y-2.5 pt-2 border-t border-slate-200">
      <div class="flex flex-wrap items-center justify-between gap-2 px-1">
        <div class="text-[11px] font-extrabold uppercase tracking-wider text-slate-500">Custom / Additional Documents (Renameable)</div>
        <button type="button" data-add-custom-doc="${st.id}" data-custom-type="CUSTOM" data-custom-default="" class="px-3 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-[11px] font-bold inline-flex items-center gap-1">
          <i data-lucide="file-plus-2" class="w-3.5 h-3.5"></i> + Upload Custom Document
        </button>
      </div>
      ${customDocs.length
        ? `<div class="grid grid-cols-1 md:grid-cols-2 gap-3">${customDocs.map(doc => renderSingleDocCardHtml(st, doc, true, isAdminView)).join('')}</div>`
        : `<div class="glass-surface rounded-xl p-4 text-xs text-slate-500 border border-dashed border-slate-300 text-center">Need to upload any other document (e.g. Domicile, Experience Certificate, NOC)? Click <strong>+ Upload Custom Document</strong> and give it any name.</div>`}
    </div>
  `;

  return sectionsHtml + customSectionHtml;
}

function bindVaultCommonButtons(reopenModal = false, modalStaffId = '') {
  bindVaultUploadInputs(reopenModal, modalStaffId);

  document.querySelectorAll('[data-vault-view-preview]').forEach(btn => {
    btn.addEventListener('click', () => {
      openInPortalPdfViewer(btn.dataset.vaultViewTitle, btn.dataset.vaultViewPreview, btn.dataset.vaultViewDl);
    });
  });
  document.querySelectorAll('[data-vault-rename]').forEach(btn => {
    btn.addEventListener('click', () => renameVaultDoc(btn.dataset.vaultRename, reopenModal, modalStaffId));
  });
  document.querySelectorAll('[data-add-custom-doc]').forEach(btn => {
    btn.addEventListener('click', () => {
      openCustomUploadModal(btn.dataset.addCustomDoc, btn.dataset.customType || 'CUSTOM', btn.dataset.customDefault || '', reopenModal);
    });
  });
  document.querySelectorAll('[data-all-in-one-download]').forEach(btn => {
    btn.addEventListener('click', () => buildAndOpenAllInOnePdf(btn.dataset.allInOneDownload, 'download'));
  });
  document.querySelectorAll('[data-all-in-one-view]').forEach(btn => {
    btn.addEventListener('click', () => buildAndOpenAllInOnePdf(btn.dataset.allInOneView, 'view'));
  });
  document.querySelectorAll('[data-vault-del]').forEach(btn => {
    btn.addEventListener('click', () => deleteVaultDoc(btn.dataset.vaultDel, reopenModal, modalStaffId));
  });
}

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
    const uploadedCount = myDocs.length;
    const verifiedCount = myDocs.filter(d => d.verify_status === 'Verified').length;

    main.innerHTML = `
      <div class="space-y-4">
        <div class="glass-surface rounded-2xl p-5 border-l-4 border-emerald-600 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 class="text-base font-extrabold text-slate-900">My Documents (${escapeHtml(me.name)})</h3>
            <p class="text-xs text-slate-600 mt-0.5">Upload clear, readable <strong>PDF</strong> files (max 3 MB each). All documents are <strong>optional</strong> — upload only those that apply to your record, add multiple Extension Orders/Joinings, or upload Custom Documents with your own name.</p>
          </div>
          <div class="flex flex-wrap items-center gap-2">
            <span class="px-3 py-1.5 rounded-xl bg-blue-50 border border-blue-200 text-xs font-extrabold text-blue-800">${uploadedCount} Uploaded</span>
            <span class="px-3 py-1.5 rounded-xl bg-emerald-50 border border-emerald-200 text-xs font-extrabold text-emerald-800">${verifiedCount} Verified</span>
            ${uploadedCount > 0 ? `
              <button type="button" data-all-in-one-view="${me.id}" class="px-3 py-1.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold inline-flex items-center gap-1.5 shadow-sm">
                <i data-lucide="eye" class="w-3.5 h-3.5"></i> View All-in-One PDF
              </button>
              <button type="button" data-all-in-one-download="${me.id}" class="px-3 py-1.5 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold inline-flex items-center gap-1.5 shadow-sm">
                <i data-lucide="download" class="w-3.5 h-3.5"></i> Download All-in-One PDF
              </button>
            ` : ''}
          </div>
        </div>
        ${renderStaffDocsSectionsHtml(me, false)}
      </div>
    `;
    bindVaultCommonButtons(false, '');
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

  const staffIdSet = new Set(filtered.map(s => s.id));
  const matchingDocs = state.stiDocumentVault.filter(d => staffIdSet.has(d.staff_id));
  const totalUploaded = matchingDocs.length;
  const totalVerified = matchingDocs.filter(d => d.verify_status === 'Verified').length;
  const totalPendingVerify = matchingDocs.filter(d => d.verify_status === 'Pending').length;
  const staffWithAtLeastOne = new Set(matchingDocs.map(d => d.staff_id)).size;

  const rowsHtml = filtered.slice(0, 120).map(st => {
    const sch = schoolMap.get(st.school_id);
    const docs = state.stiDocumentVault.filter(d => d.staff_id === st.id);
    const vCount = docs.filter(d => d.verify_status === 'Verified').length;
    const pCount = docs.filter(d => d.verify_status === 'Pending').length;
    return `
      <tr class="hover:bg-slate-50 border-b border-slate-100 text-xs">
        <td class="px-3 py-2.5 font-semibold text-slate-900">
          ${escapeHtml(st.name)}
          <div class="text-[11px] text-slate-500">${escapeHtml(formatFatherRelation(st.gender, st.parentage))} • <span class="font-mono">${escapeHtml(st.cnic || '-')}</span></div>
        </td>
        <td class="px-3 py-2.5">${escapeHtml(sch?.school_name || '-')}<div class="text-[10px] font-mono text-slate-400">${escapeHtml(sch?.emis_code || '')}</div></td>
        <td class="px-3 py-2.5"><span class="px-2 py-0.5 rounded-full text-[10px] font-bold ${st.group==='STI'?'bg-amber-100 text-amber-800':'bg-emerald-100 text-emerald-800'}">${escapeHtml(st.group)}</span></td>
        <td class="px-3 py-2.5">
          <div class="flex flex-wrap items-center gap-1.5">
            <span class="px-2 py-0.5 rounded-full text-[10px] font-bold bg-blue-50 text-blue-700">${docs.length} PDF${docs.length === 1 ? '' : 's'}</span>
            ${vCount > 0 ? `<span class="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-800">${vCount} Verified</span>` : ''}
          </div>
          ${pCount > 0 ? `<div class="text-[10px] text-amber-700 font-bold mt-0.5">${pCount} awaiting verification</div>` : ''}
        </td>
        <td class="px-3 py-2.5 text-right whitespace-nowrap">
          <div class="inline-flex flex-wrap items-center justify-end gap-1.5">
            ${docs.length > 0 ? `
              <button type="button" data-all-in-one-view="${st.id}" class="px-2.5 py-1.5 rounded-lg bg-blue-50 hover:bg-blue-100 text-blue-700 text-[11px] font-semibold" title="View All-in-One PDF in Portal">View All</button>
              <button type="button" data-all-in-one-download="${st.id}" class="px-2.5 py-1.5 rounded-lg bg-emerald-50 hover:bg-emerald-100 text-emerald-800 text-[11px] font-semibold" title="Download All-in-One Combined PDF">All-in-One PDF</button>
            ` : ''}
            <button data-open-staff-vault="${st.id}" class="px-3 py-1.5 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white text-[11px] font-semibold">Manage (${docs.length})</button>
          </div>
        </td>
      </tr>
    `;
  }).join('');

  main.innerHTML = `
    <div class="space-y-4">
      <div class="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <div class="glass-surface rounded-xl p-3.5 shadow-sm">
          <div class="text-[11px] font-semibold text-slate-500 uppercase">Target Staff (${escapeHtml(vaultPhaseFilter)})</div>
          <div class="text-xl font-extrabold text-slate-900 mt-1">${filtered.length} <span class="text-xs font-semibold text-slate-400">(${staffWithAtLeastOne} uploaded)</span></div>
        </div>
        <div class="glass-surface rounded-xl p-3.5 shadow-sm">
          <div class="text-[11px] font-semibold text-blue-700 uppercase">Uploaded PDFs</div>
          <div class="text-xl font-extrabold text-blue-700 mt-1">${totalUploaded}</div>
        </div>
        <div class="glass-surface rounded-xl p-3.5 shadow-sm">
          <div class="text-[11px] font-semibold text-emerald-700 uppercase">Verified PDFs</div>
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
          <div class="text-[11px] text-slate-500 font-medium">All Docs Optional • Clear PDF Only (3 MB max) • All-in-One PDF View &amp; Download</div>
        </div>
        <div class="overflow-x-auto">
          <table class="w-full text-left border-collapse">
            <thead class="bg-slate-50 border-b border-slate-200 text-[11px] font-bold text-slate-600 uppercase">
              <tr>
                <th class="px-3 py-2.5">Staff Member</th>
                <th class="px-3 py-2.5">School</th>
                <th class="px-3 py-2.5">Group</th>
                <th class="px-3 py-2.5">Documents</th>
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
  document.querySelectorAll('[data-all-in-one-download]').forEach(b => {
    b.addEventListener('click', () => buildAndOpenAllInOnePdf(b.dataset.allInOneDownload, 'download'));
  });
  document.querySelectorAll('[data-all-in-one-view]').forEach(b => {
    b.addEventListener('click', () => buildAndOpenAllInOnePdf(b.dataset.allInOneView, 'view'));
  });
  lucide.createIcons();
}

function openStaffVaultModal(staffId) {
  const st = state.staff.find(x => x.id === staffId);
  if (!st) return;
  const sch = getSchoolById(st.school_id);
  const docs = (state.stiDocumentVault || []).filter(d => d.staff_id === st.id);

  openModal(`My Documents — ${st.name} (${sch?.emis_code || ''})`, `
    <div class="space-y-4">
      <div class="text-xs text-slate-600 bg-emerald-50/70 border border-emerald-200 rounded-xl p-3 flex flex-wrap items-center justify-between gap-3">
        <div class="min-w-0">
          <div><strong>Drive Folder:</strong> <span class="font-mono text-[11px]">STI_Document_Vault / ${escapeHtml(sch?.emis_code || '')} - ${escapeHtml(sch?.school_name || '')} / ${escapeHtml(st.name)} (${escapeHtml(st.cnic || st.personal_no || '')})</span></div>
          <div class="text-[11px] text-emerald-800 mt-0.5">All documents are optional (clear PDFs, max 3 MB). Supports multiple Extension Orders/Joinings and custom renameable PDFs.</div>
        </div>
        ${docs.length > 0 ? `
          <div class="flex flex-wrap items-center gap-2 shrink-0">
            <button type="button" data-all-in-one-view="${st.id}" class="px-3 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold inline-flex items-center gap-1"><i data-lucide="eye" class="w-3.5 h-3.5"></i> View All-in-One</button>
            <button type="button" data-all-in-one-download="${st.id}" class="px-3 py-1.5 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold inline-flex items-center gap-1"><i data-lucide="download" class="w-3.5 h-3.5"></i> Download All-in-One PDF</button>
          </div>
        ` : ''}
      </div>
      ${renderStaffDocsSectionsHtml(st, true)}
    </div>
  `, 'max-w-4xl');

  bindVaultCommonButtons(true, staffId);
  document.querySelectorAll('[data-vault-verify]').forEach(b => b.addEventListener('click', async () => {
    await updateVaultDocStatus(b.dataset.vaultVerify, 'Verified', '');
    openStaffVaultModal(staffId);
  }));
  document.querySelectorAll('[data-vault-return]').forEach(b => b.addEventListener('click', async () => {
    const reason = prompt('Reason for returning PDF (shown to staff):', 'PDF is unclear or incomplete — please re-upload a clear PDF.');
    if (reason === null) return;
    await updateVaultDocStatus(b.dataset.vaultReturn, 'Returned', reason.trim());
    openStaffVaultModal(staffId);
  }));
  if (typeof lucide !== 'undefined') lucide.createIcons();
}

function bindVaultUploadInputs(reopenModal = false, modalStaffId = '') {
  document.querySelectorAll('[data-vault-upload-staff]').forEach(inp => {
    inp.addEventListener('change', async e => {
      const file = e.target.files && e.target.files[0];
      if (!file) return;
      const stId = inp.dataset.vaultUploadStaff;
      const docKey = inp.dataset.vaultUploadDoc;
      const customTitle = inp.dataset.vaultUploadTitle || '';
      const st = state.staff.find(x => x.id === stId);
      const statusEl = document.getElementById(`vault-status-${stId}-${docKey}`);
      if (statusEl) {
        statusEl.className = 'text-[11px] font-semibold text-blue-700';
        statusEl.textContent = 'Analyzing PDF clarity & readability...';
      }
      try {
        await uploadDocToStiVault(st, docKey, file, statusEl, customTitle);
        toast(`${customTitle || getVaultDocDisplayTitle(docKey)} uploaded ✓`);
        if (reopenModal && modalStaffId) openStaffVaultModal(modalStaffId);
        else renderDocumentVault();
      } catch (err) {
        if (statusEl) {
          statusEl.className = 'text-[11px] font-bold text-rose-700 bg-rose-50 border border-rose-200 rounded-lg px-2.5 py-1.5';
          statusEl.textContent = 'Rejected: ' + (err.message || 'Upload failed');
        }
        toast(err.message || 'PDF rejected', 'error');
      } finally {
        e.target.value = '';
      }
    });
  });
}
