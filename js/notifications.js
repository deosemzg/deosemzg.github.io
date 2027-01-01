// ============================================================================
// NOTIFICATIONS & CIRCULARS LIBRARY (GOOGLE DRIVE DUAL UPLOAD + SEEN TRACKING)
// ============================================================================
const NOTIF_CATEGORIES = ['BISE', 'SED', 'CEO (DEA)', 'DEO (SE)', 'Exams', 'Accounts', 'General'];

function toDrivePreviewUrl(url) {
  if (!url) return '';
  const m = String(url).match(/\/d\/([a-zA-Z0-9_-]+)/) || String(url).match(/[?&]id=([a-zA-Z0-9_-]+)/);
  if (m && m[1]) return `https://drive.google.com/file/d/${m[1]}/preview`;
  return url;
}

function toDriveDownloadUrl(url) {
  if (!url) return '';
  const m = String(url).match(/\/d\/([a-zA-Z0-9_-]+)/) || String(url).match(/[?&]id=([a-zA-Z0-9_-]+)/);
  if (m && m[1]) return `https://drive.google.com/uc?export=download&id=${m[1]}`;
  return url;
}

function isRecentNotif(issueDate, createdAt) {
  const ref = issueDate ? new Date(issueDate) : (createdAt ? new Date(createdAt) : null);
  if (!ref || isNaN(ref.getTime())) return false;
  return (Date.now() - ref.getTime()) <= 3 * 86400000;
}

async function uploadNotifFileToDrive(file, cleanName) {
  const webhook = state.settings?.driveWebhookUrl;
  if (!webhook) throw new Error('Google Drive Webhook URL is not configured in Settings.');
  const base64 = await new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || '').split(',')[1] || '');
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
  const bodyStr = JSON.stringify({
    emis_code: 'DEO-MZG',
    school_name: 'DEO_SE_Muzaffargarh',
    module_title: 'Notifications_Circulars',
    filename: cleanName,
    mimeType: file.type || 'application/pdf',
    base64: base64
  });
  const resp = await fetch(webhook, {
    method: 'POST',
    headers: { 'Content-Type': 'text/plain;charset=utf-8' },
    body: bodyStr
  });
  const txt = await resp.text();
  let json = {};
  try { json = JSON.parse(txt); } catch (e) {}
  if (!resp.ok || (!json.url && !json.fileUrl && !json.viewUrl)) {
    throw new Error(json.error || 'Drive upload failed — you can paste the Google Drive link manually.');
  }
  return json.viewUrl || json.fileUrl || json.url;
}

async function markNotificationSeen(notifId) {
  if (!session || session.role !== 'school') return;
  const emis = String(session.emis_code || getSchoolById(session.school_id)?.emis_code || '').trim();
  if (!emis) return;
  const n = (state.notificationsLibrary || []).find(x => x.id === notifId);
  if (!n) return;
  if (!Array.isArray(n.seen_by)) n.seen_by = [];
  if (n.seen_by.includes(emis)) return;
  n.seen_by.push(emis);
  saveState();
  if (typeof updateNotificationsBadge === 'function') updateNotificationsBadge();
  await sbUpdate('notifications_library', n.id, { seen_by: n.seen_by });
}

function renderNotificationsLibrary(searchQuery = '', catFilter = 'All', monthFilter = 'All') {
  const isDeo = session?.role === 'deo';
  const isSchool = session?.role === 'school';
  const isStaff = session?.role === 'staff';
  const meStaff = isStaff ? getCurrentStaffRecord() : null;
  const myStaffGroup = meStaff?.group || session?.staff_group || 'Teaching';
  const myEmis = isSchool ? String(session.emis_code || getSchoolById(session.school_id)?.emis_code || '').trim() : '';
  const all = (state.notificationsLibrary || []).filter(n => {
    if (isDeo) return true;
    if (typeof isDateExpired === 'function' && n.expires_at && isDateExpired(n.expires_at)) return false;
    const aud = Array.isArray(n.target_audience) && n.target_audience.length ? n.target_audience : ['Head', 'Teaching', 'Non-Teaching', 'STI'];
    if (isSchool) return aud.includes('Head');
    if (isStaff) return aud.includes(myStaffGroup);
    return true;
  }).slice().sort((a, b) => {
    if (a.is_pinned !== b.is_pinned) return a.is_pinned ? -1 : 1;
    return String(b.issue_date || b.created_at || '').localeCompare(String(a.issue_date || a.created_at || ''));
  });

  const months = [...new Set(all.map(n => String(n.issue_date || '').slice(0, 7)).filter(Boolean))].sort().reverse();
  const q = (searchQuery || '').toLowerCase();
  const filtered = all.filter(n => {
    if (catFilter !== 'All' && n.category !== catFilter) return false;
    if (monthFilter !== 'All' && !String(n.issue_date || '').startsWith(monthFilter)) return false;
    if (!q) return true;
    return (n.title || '').toLowerCase().includes(q) ||
      (n.letter_no || '').toLowerCase().includes(q) ||
      (n.category || '').toLowerCase().includes(q) ||
      (n.description || '').toLowerCase().includes(q);
  });

  const totalSchools = Math.max(1, state.schools.length);

  const cardsHtml = filtered.map(n => {
    const seenArr = Array.isArray(n.seen_by) ? n.seen_by : [];
    const iHaveSeen = myEmis && seenArr.includes(myEmis);
    const isNew = isRecentNotif(n.issue_date, n.created_at);
    const catColors = {
      BISE: 'bg-purple-100 text-purple-800',
      SED: 'bg-emerald-100 text-emerald-800',
      'CEO (DEA)': 'bg-blue-100 text-blue-800',
      'DEO (SE)': 'bg-teal-100 text-teal-800',
      Exams: 'bg-amber-100 text-amber-800',
      Accounts: 'bg-cyan-100 text-cyan-800',
      General: 'bg-slate-100 text-slate-700'
    };
    return `
      <div class="glass-surface rounded-xl p-4 shadow-sm border ${n.is_pinned ? 'border-amber-300 bg-amber-50/30' : 'border-slate-200'} flex flex-col justify-between gap-3">
        <div>
          <div class="flex flex-wrap items-center justify-between gap-2">
            <div class="flex flex-wrap items-center gap-1.5">
              <span class="px-2 py-0.5 rounded-full text-[10px] font-bold ${catColors[n.category] || catColors.General}">${escapeHtml(n.category)}</span>
              ${n.is_pinned ? '<span class="px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-500 text-white">PINNED</span>' : ''}
              ${isNew ? '<span class="px-2 py-0.5 rounded-full text-[10px] font-bold bg-rose-600 text-white">NEW</span>' : ''}
              ${n.letter_no ? `<span class="text-[11px] font-mono font-semibold text-slate-500">No. ${escapeHtml(n.letter_no)}</span>` : ''}
            </div>
            <span class="text-[11px] font-mono text-slate-500">${escapeHtml(formatDateDMY(n.issue_date) || '')}${n.expires_at ? ' • Exp: ' + escapeHtml(formatDateDMY(n.expires_at)) : ''}</span>
            ${isDeo && typeof isDateExpired === 'function' && n.expires_at && isDateExpired(n.expires_at) ? `<span class="px-2 py-0.5 rounded-full text-[10px] font-bold bg-slate-200 text-slate-700">Expired (Hidden from Heads)</span>` : ''}
            ${isDeo ? `<button type="button" data-notif-ext="${n.id}" class="px-2 py-0.5 rounded bg-indigo-50 hover:bg-indigo-100 text-indigo-700 text-[10px] font-bold">Extend Date</button>` : ''}
          </div>
          <h4 class="text-sm font-extrabold text-slate-900 mt-2 leading-snug">${escapeHtml(n.title)}</h4>
          ${n.description ? `<p class="text-xs text-slate-600 mt-1 leading-relaxed">${escapeHtml(n.description)}</p>` : ''}
          ${isDeo ? `<div class="mt-2 flex flex-wrap items-center gap-1"><span class="text-[10px] text-slate-400 font-semibold">Visible to:</span>${(Array.isArray(n.target_audience) && n.target_audience.length ? n.target_audience : ['Head','Teaching','Non-Teaching','STI']).map(a => `<span class="px-1.5 py-0.5 rounded bg-slate-100 text-slate-600 text-[9px] font-bold">${escapeHtml(a==='Head'?'School Heads':a)}</span>`).join('')}</div>` : ''}
        </div>
        <div class="pt-3 border-t border-slate-200/80 flex flex-wrap items-center justify-between gap-2 text-xs">
          <div class="flex items-center gap-2">
            ${isDeo ? `
              <button data-notif-seen-def="${n.id}" class="px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 text-[11px] font-bold" title="View Unseen Schools & Export Defaulters">
                👁 ${seenArr.length}/${totalSchools} Schools Viewed
              </button>
            ` : isSchool ? `
              <span class="px-2 py-0.5 rounded-full text-[10px] font-bold ${iHaveSeen ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'}">
                ${iHaveSeen ? '✓ Acknowledged' : 'Unread'}
              </span>
            ` : `<span class="text-[11px] text-slate-400">${escapeHtml(n.issued_by || 'DEO (SE)')}</span>`}
          </div>
          <div class="flex flex-wrap items-center gap-1.5">
            ${n.file_url ? `
              <button data-notif-preview="${n.id}" class="px-3 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-[11px] font-bold">View</button>
              <a data-notif-dl="${n.id}" href="${escapeHtml(toDriveDownloadUrl(n.file_url))}" target="_blank" rel="noopener" class="px-3 py-1.5 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white text-[11px] font-bold">Download</a>
            ` : ''}
            ${isSchool && !iHaveSeen ? `<button data-notif-ack="${n.id}" class="px-2.5 py-1.5 rounded-lg border border-emerald-600 text-emerald-700 hover:bg-emerald-50 text-[11px] font-bold">Mark Seen</button>` : ''}
            ${isDeo ? `
              <button data-notif-pin="${n.id}" class="px-2 py-1.5 rounded-lg border border-slate-300 hover:bg-amber-50 text-slate-700 text-[11px] font-semibold" title="Pin / Unpin">${n.is_pinned ? 'Unpin' : 'Pin'}</button>
              <button data-notif-del="${n.id}" class="px-2 py-1.5 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-700 text-[11px] font-semibold">Delete</button>
            ` : ''}
          </div>
        </div>
      </div>
    `;
  }).join('');

  document.getElementById('main-content').innerHTML = `
    <div class="space-y-4">
      <div class="glass-surface rounded-xl p-4 shadow-sm flex flex-wrap items-center justify-between gap-3">
        <div class="flex flex-wrap items-center gap-2 flex-1">
          <input id="notif-search" value="${escapeHtml(searchQuery)}" placeholder="Search title, letter no, keyword..." class="w-full sm:max-w-xs px-3 py-2 border border-slate-300 rounded-lg text-xs" />
          <select id="notif-cat" class="px-3 py-2 border border-slate-300 rounded-lg text-xs bg-white">
            <option value="All" ${catFilter==='All'?'selected':''}>All Categories (${all.length})</option>
            ${NOTIF_CATEGORIES.map(c => `<option value="${c}" ${catFilter===c?'selected':''}>${c} (${all.filter(x=>x.category===c).length})</option>`).join('')}
          </select>
          <select id="notif-month" class="px-3 py-2 border border-slate-300 rounded-lg text-xs bg-white">
            <option value="All" ${monthFilter==='All'?'selected':''}>All Months</option>
            ${months.map(m => `<option value="${m}" ${monthFilter===m?'selected':''}>${m}</option>`).join('')}
          </select>
        </div>
        <div class="flex flex-wrap items-center gap-2">
          <button id="notif-reload-btn" class="px-3 py-2 rounded-lg border border-slate-300 hover:bg-slate-100 text-slate-700 text-xs font-semibold">↻ Refresh</button>
          ${isDeo ? `
            <button id="notif-batch-btn" class="px-3 py-2 rounded-lg border border-indigo-600 text-indigo-700 hover:bg-indigo-50 text-xs font-bold">Drive Quick-Add / Rename</button>
            <button id="notif-add-btn" class="px-4 py-2 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold">+ Add Notification</button>
          ` : ''}
        </div>
      </div>

      <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
        ${cardsHtml || '<div class="md:col-span-2 glass-surface rounded-xl p-8 text-center text-xs text-slate-400">No notifications or circulars found matching your filter.</div>'}
      </div>
    </div>
  `;

  document.getElementById('notif-search').addEventListener('input', e => renderNotificationsLibrary(e.target.value, document.getElementById('notif-cat').value, document.getElementById('notif-month').value));
  document.getElementById('notif-cat').addEventListener('change', e => renderNotificationsLibrary(document.getElementById('notif-search').value, e.target.value, document.getElementById('notif-month').value));
  document.getElementById('notif-month').addEventListener('change', e => renderNotificationsLibrary(document.getElementById('notif-search').value, document.getElementById('notif-cat').value, e.target.value));

  document.getElementById('notif-reload-btn')?.addEventListener('click', async () => {
    if (!initSupabase()) return toast('Not connected to Supabase', 'error');
    isLiveMode = true;
    await syncFromSupabase();
    renderNotificationsLibrary(searchQuery, catFilter, monthFilter);
    toast(`Loaded ${(state.notificationsLibrary || []).length} notification(s)`);
  });
  document.getElementById('notif-add-btn')?.addEventListener('click', openAddNotificationModal);
  document.getElementById('notif-batch-btn')?.addEventListener('click', openBatchDriveNotificationsModal);

  document.querySelectorAll('[data-notif-preview]').forEach(btn => {
    btn.addEventListener('click', async () => {
      const n = state.notificationsLibrary.find(x => x.id === btn.dataset.notifPreview);
      if (!n) return;
      await markNotificationSeen(n.id);
      const isImg = /\.(png|jpe?g|webp|gif)$/i.test(n.file_name || '') || n.file_type === 'image';
      const previewUrl = toDrivePreviewUrl(n.file_url);
      openModal(`${n.category}: ${n.title}`, `
        <div class="space-y-3 text-xs">
          <div class="flex flex-wrap items-center justify-between gap-2 p-2.5 rounded-lg bg-slate-50 border">
            <div><strong>Letter No:</strong> ${escapeHtml(n.letter_no || '-')} | <strong>Date:</strong> ${escapeHtml(formatDateDMY(n.issue_date))}</div>
            <div class="flex gap-2">
              <a href="${escapeHtml(n.file_url)}" target="_blank" rel="noopener" class="px-3 py-1 rounded bg-indigo-600 text-white font-semibold">Open Original</a>
              <a href="${escapeHtml(toDriveDownloadUrl(n.file_url))}" target="_blank" rel="noopener" class="px-3 py-1 rounded bg-emerald-700 text-white font-semibold">Download</a>
            </div>
          </div>
          ${isImg
            ? `<div class="text-center"><img src="${escapeHtml(n.file_url)}" alt="${escapeHtml(n.title)}" class="max-h-[65vh] mx-auto rounded-lg border" /></div>`
            : `<iframe src="${escapeHtml(previewUrl)}" class="w-full h-[65vh] rounded-lg border border-slate-200 bg-slate-100"></iframe>`
          }
        </div>
      `, 'max-w-4xl');
      if (isSchool) renderNotificationsLibrary(searchQuery, catFilter, monthFilter);
    });
  });

  document.querySelectorAll('[data-notif-dl]').forEach(a => {
    a.addEventListener('click', async () => {
      await markNotificationSeen(a.dataset.notifDl);
    });
  });

  document.querySelectorAll('[data-notif-ack]').forEach(btn => {
    btn.addEventListener('click', async () => {
      await markNotificationSeen(btn.dataset.notifAck);
      renderNotificationsLibrary(searchQuery, catFilter, monthFilter);
      toast('Notification marked as Seen ✓');
    });
  });

  document.querySelectorAll('[data-notif-ext]').forEach(btn => {
    btn.addEventListener('click', async () => {
      const n = state.notificationsLibrary.find(x => x.id === btn.dataset.notifExt);
      if (!n) return;
      const next = prompt('Enter new Expiry Date (YYYY-MM-DD) or leave blank for No Expiry:', n.expires_at || '');
      if (next === null) return;
      n.expires_at = next.trim();
      saveState();
      await sbUpdate('notifications_library', n.id, { expires_at: n.expires_at });
      renderNotificationsLibrary(searchQuery, catFilter, monthFilter);
      toast('Circular expiry date updated ✓');
    });
  });
  document.querySelectorAll('[data-notif-pin]').forEach(btn => {
    btn.addEventListener('click', async () => {
      const n = state.notificationsLibrary.find(x => x.id === btn.dataset.notifPin);
      if (!n) return;
      n.is_pinned = !n.is_pinned;
      saveState();
      await sbUpdate('notifications_library', n.id, { is_pinned: n.is_pinned });
      renderNotificationsLibrary(searchQuery, catFilter, monthFilter);
      toast(n.is_pinned ? 'Notification pinned to top' : 'Notification unpinned');
    });
  });

  document.querySelectorAll('[data-notif-del]').forEach(btn => {
    btn.addEventListener('click', () => {
      confirmAction('Delete Notification', 'Remove this notification from the library?', async () => {
        await sbRemove('notifications_library', btn.dataset.notifDel);
        state.notificationsLibrary = state.notificationsLibrary.filter(x => x.id !== btn.dataset.notifDel);
        saveState();
        renderNotificationsLibrary(searchQuery, catFilter, monthFilter);
        toast('Notification deleted');
      });
    });
  });

  document.querySelectorAll('[data-notif-seen-def]').forEach(btn => {
    btn.addEventListener('click', () => {
      const n = state.notificationsLibrary.find(x => x.id === btn.dataset.notifSeenDef);
      if (!n) return;
      const seenSet = new Set(Array.isArray(n.seen_by) ? n.seen_by : []);
      const unseen = state.schools.filter(s => !seenSet.has(String(s.emis_code).trim()));
      const seen = state.schools.filter(s => seenSet.has(String(s.emis_code).trim()));
      openModal(`Seen Status — ${n.title}`, `
        <div class="space-y-4 text-xs">
          <div class="flex flex-wrap items-center justify-between gap-2 p-3 rounded-xl bg-slate-50 border">
            <div><strong class="text-emerald-700">${seen.length} Viewed</strong> | <strong class="text-rose-700">${unseen.length} Unseen Defaulters</strong> (of ${state.schools.length} schools)</div>
            <div class="flex flex-wrap gap-1.5">
              <button id="ndef-wa" class="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-bold">Copy WhatsApp</button>
              <button id="ndef-pdf" class="px-3 py-1.5 rounded-lg bg-rose-700 hover:bg-rose-800 text-white font-bold">Defaulter PDF</button>
              <button id="ndef-xlsx" class="px-3 py-1.5 rounded-lg bg-amber-600 hover:bg-amber-700 text-white font-bold">Defaulter Excel</button>
            </div>
          </div>
          <div class="max-h-80 overflow-y-auto border rounded-xl">
            <table class="w-full text-left">
              <thead class="bg-slate-100 text-[10px] uppercase text-slate-600 sticky top-0">
                <tr><th class="px-3 py-2">#</th><th class="px-3 py-2">EMIS</th><th class="px-3 py-2">Unseen School</th><th class="px-3 py-2">Head &amp; WhatsApp</th></tr>
              </thead>
              <tbody class="divide-y divide-slate-100">
                ${unseen.map((s, i) => `<tr><td class="px-3 py-1.5">${i+1}</td><td class="px-3 py-1.5 font-mono font-bold">${escapeHtml(s.emis_code)}</td><td class="px-3 py-1.5 font-semibold">${escapeHtml(s.school_name)}</td><td class="px-3 py-1.5">${escapeHtml(s.head_name || '-')} (${escapeHtml(s.head_phone_whatsapp || '-')})</td></tr>`).join('') || '<tr><td colspan="4" class="p-4 text-center text-emerald-700 font-bold">All schools have viewed this notification ✓</td></tr>'}
              </tbody>
            </table>
          </div>
        </div>
      `, 'max-w-3xl');
      document.getElementById('ndef-wa').addEventListener('click', () => copyDefaultersWhatsApp(`Unseen Notification: ${n.title}`, unseen));
      document.getElementById('ndef-pdf').addEventListener('click', () => exportDefaultersPDF(`Unseen Notification — ${n.title}`, unseen, `Unseen_${n.category}_Defaulters`));
      document.getElementById('ndef-xlsx').addEventListener('click', () => exportDefaultersExcel(`Unseen Notification — ${n.title}`, unseen, `Unseen_${n.category}_Defaulters`));
    });
  });
}

function openAddNotificationModal() {
  const todayISO = new Date().toISOString().split('T')[0];
  openModal('Add Official Notification / Circular', `
    <form id="notif-add-form" class="space-y-3 text-xs">
      <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div class="sm:col-span-2">
          <label class="block font-semibold text-slate-600 mb-1">Notification Title *</label>
          <input id="nf-title" required placeholder="e.g. Revised Date Sheet 9th & 10th Mock Phase II" class="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm" />
        </div>
        <div>
          <label class="block font-semibold text-slate-600 mb-1">Category *</label>
          <select id="nf-cat" class="w-full px-3 py-2 border border-slate-300 rounded-lg">
            ${NOTIF_CATEGORIES.map(c => `<option value="${c}">${c}</option>`).join('')}
          </select>
        </div>
        <div>
          <label class="block font-semibold text-slate-600 mb-1">Letter / Notification No</label>
          <input id="nf-lno" placeholder="e.g. 4120/DEO(SE)/MZG" class="w-full px-3 py-2 border border-slate-300 rounded-lg" />
        </div>
        <div>
          <label class="block font-semibold text-slate-600 mb-1">Issue Date *</label>
          <input id="nf-date" type="date" required value="${todayISO}" class="w-full px-3 py-2 border border-slate-300 rounded-lg" />
        </div>
        <div>
          <label class="block font-semibold text-slate-600 mb-1">Auto-Hide Expiry Date (Optional)</label>
          <input id="nf-expires" type="date" class="w-full px-3 py-2 border border-slate-300 rounded-lg" />
        </div>
        <div class="flex items-end pb-1">
          <label class="inline-flex items-center gap-2 font-semibold text-amber-800 cursor-pointer">
            <input id="nf-pin" type="checkbox" class="rounded" /> Pin to Top of Library
          </label>
        </div>
      </div>
      <div>
        <label class="block font-semibold text-slate-600 mb-1">Short Description / Instructions</label>
        <textarea id="nf-desc" rows="2" placeholder="Optional summary for School Heads & Staff..." class="w-full px-3 py-2 border border-slate-300 rounded-lg"></textarea>
      </div>
      <div class="p-3 rounded-xl bg-emerald-50/70 border border-emerald-200 space-y-1.5">
        <div class="font-bold text-emerald-900">Visible To (Select Audience) *</div>
        <div class="flex flex-wrap gap-3 text-xs font-semibold text-slate-700">
          <label class="inline-flex items-center gap-1.5 cursor-pointer"><input type="checkbox" class="nf-aud rounded text-emerald-700" value="Head" checked /> School Heads</label>
          <label class="inline-flex items-center gap-1.5 cursor-pointer"><input type="checkbox" class="nf-aud rounded text-emerald-700" value="Teaching" checked /> Teaching Staff</label>
          <label class="inline-flex items-center gap-1.5 cursor-pointer"><input type="checkbox" class="nf-aud rounded text-emerald-700" value="Non-Teaching" checked /> Non-Teaching Staff</label>
          <label class="inline-flex items-center gap-1.5 cursor-pointer"><input type="checkbox" class="nf-aud rounded text-emerald-700" value="STI" checked /> STIs</label>
        </div>
      </div>
      <div class="p-3 rounded-xl bg-slate-50 border border-slate-200 space-y-2.5">
        <div class="font-bold text-slate-800">Attach PDF / Image (Choose Either Option)</div>
        <div>
          <label class="block text-[11px] font-semibold text-emerald-800 mb-1">Option 1: Upload PDF / Image directly to Google Drive (auto-renamed)</label>
          <input id="nf-file" type="file" accept=".pdf,image/*" class="w-full px-2.5 py-1.5 border border-slate-300 rounded-lg bg-white" />
        </div>
        <div>
          <label class="block text-[11px] font-semibold text-indigo-800 mb-1">Option 2: Or Paste Google Drive / Direct File URL</label>
          <input id="nf-url" type="url" placeholder="https://drive.google.com/file/d/.../view" class="w-full px-3 py-2 border border-slate-300 rounded-lg bg-white" />
        </div>
      </div>
      <div class="flex justify-end gap-2 pt-2 border-t border-slate-200">
        <button type="button" onclick="closeModal()" class="px-4 py-2 rounded-lg border border-slate-300 font-semibold">Cancel</button>
        <button type="submit" id="nf-submit-btn" class="px-4 py-2 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white font-bold">Publish Notification</button>
      </div>
    </form>
  `, 'max-w-lg');

  document.getElementById('notif-add-form').addEventListener('submit', async e => {
    e.preventDefault();
    const btn = document.getElementById('nf-submit-btn');
    const title = document.getElementById('nf-title').value.trim();
    const cat = document.getElementById('nf-cat').value;
    const issueDate = document.getElementById('nf-date').value;
    const file = document.getElementById('nf-file').files[0];
    let fileUrl = document.getElementById('nf-url').value.trim();
    let fileName = '';
    let fileType = 'pdf';

    if (file) {
      btn.disabled = true;
      btn.textContent = 'Uploading to Drive...';
      try {
        const ext = (file.name.split('.').pop() || 'pdf').toLowerCase();
        fileType = ['png', 'jpg', 'jpeg', 'webp', 'gif'].includes(ext) ? 'image' : 'pdf';
        const slug = title.replace(/[^a-zA-Z0-9]+/g, '_').replace(/^_|_$/g, '').slice(0, 50);
        fileName = `${issueDate}_${cat.replace(/[^a-zA-Z0-9]/g, '')}_${slug}.${ext}`;
        fileUrl = await uploadNotifFileToDrive(file, fileName);
      } catch (err) {
        btn.disabled = false;
        btn.textContent = 'Publish Notification';
        return toast(err.message, 'error');
      }
    }

    const rec = {
      id: makeUUID(),
      title,
      letter_no: document.getElementById('nf-lno').value.trim(),
      category: cat,
      issue_date: issueDate,
      expires_at: document.getElementById('nf-expires')?.value || '',
      description: document.getElementById('nf-desc').value.trim(),
      file_url: fileUrl,
      file_name: fileName || (fileUrl ? 'Notification_File' : ''),
      file_type: fileType,
      is_pinned: document.getElementById('nf-pin').checked,
      issued_by: 'Mr. Khalid Khosa, DEO (SE) Muzaffargarh',
      seen_by: [],
      target_audience: (() => {
        const vals = Array.from(document.querySelectorAll('.nf-aud:checked')).map(el => el.value);
        return vals.length ? vals : ['Head'];
      })(),
      created_at: new Date().toISOString()
    };
    btn.disabled = true;
    btn.textContent = 'Saving to Cloud...';
    let ok = true;
    if (isLiveMode) {
      ok = await sbWrite('notifications_library', rec);
    }
    if (!ok) {
      btn.disabled = false;
      btn.textContent = 'Publish Notification';
      return toast('Notification failed to save to Supabase — please run Section 15 SQL and try again.', 'error');
    }
    state.notificationsLibrary.unshift(rec);
    saveState();
    closeModal();
    renderNotificationsLibrary();
    toast('Notification published & saved to Cloud ✓');
  });
}

function openBatchDriveNotificationsModal() {
  const todayISO = new Date().toISOString().split('T')[0];
  openModal('Drive Quick-Add & Rename Notifications', `
    <form id="nf-batch-form" class="space-y-3 text-xs">
      <div class="p-3 rounded-xl bg-indigo-50 border border-indigo-200 text-indigo-900">
        Already uploaded files to your Google Drive folder? Paste one entry per line as:<br/>
        <span class="font-mono font-bold">Clean Title | Category | Google Drive Share Link</span><br/>
        Example: <span class="font-mono">BISE 9th Roll No Slips | BISE | https://drive.google.com/file/d/xxxx/view</span>
      </div>
      <textarea id="nf-batch-text" rows="6" required placeholder="Clean Title | DEO (SE) | https://drive.google.com/file/d/..." class="w-full px-3 py-2 border border-slate-300 rounded-lg font-mono text-[11px]"></textarea>
      <div class="flex justify-end gap-2 pt-2 border-t border-slate-200">
        <button type="button" onclick="closeModal()" class="px-4 py-2 rounded-lg border border-slate-300 font-semibold">Cancel</button>
        <button type="submit" class="px-4 py-2 rounded-lg bg-indigo-700 hover:bg-indigo-800 text-white font-bold">Import All to Library</button>
      </div>
    </form>
  `, 'max-w-2xl');

  document.getElementById('nf-batch-form').addEventListener('submit', async e => {
    e.preventDefault();
    const lines = document.getElementById('nf-batch-text').value.split('\n').map(x => x.trim()).filter(Boolean);
    let added = 0;
    for (const line of lines) {
      const parts = line.split('|').map(x => x.trim());
      if (parts.length < 2) continue;
      const title = parts[0];
      const cat = parts.length >= 3 && NOTIF_CATEGORIES.includes(parts[1]) ? parts[1] : 'General';
      const url = parts.length >= 3 ? parts[2] : parts[1];
      const rec = {
        id: makeUUID(),
        title,
        letter_no: '',
        category: cat,
        issue_date: todayISO,
        description: '',
        file_url: url,
        file_name: title,
        file_type: 'pdf',
        is_pinned: false,
        issued_by: 'Mr. Khalid Khosa, DEO (SE) Muzaffargarh',
        seen_by: [],
        created_at: new Date().toISOString()
      };
      state.notificationsLibrary.unshift(rec);
      await sbWrite('notifications_library', rec);
      added++;
    }
    saveState();
    closeModal();
    renderNotificationsLibrary();
    toast(`Added ${added} notification(s) to Library!`);
  });
}
