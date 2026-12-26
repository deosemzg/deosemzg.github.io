// ============================================================================
// 5C. DISPATCH / DIARY REGISTER MODULE
// ============================================================================
function getNextDiaryNumber(schoolId) {
  const entries = (state.diaryEntries || []).filter(d => d.school_id === schoolId);
  if (!entries.length) return '1';
  const last = String(entries[entries.length - 1].diary_no || '').trim();
  const match = last.match(/^(.*?)(\d+)$/);
  if (match) {
    const prefix = match[1];
    const nextNum = parseInt(match[2], 10) + 1;
    return `${prefix}${nextNum}`;
  }
  return String(entries.length + 1);
}

let diaryPage = 1;
const DIARY_PAGE_SIZE = 50;
let diarySearchTimer = null;

function renderDiaryRegister(searchQuery = '', fromDate = '', toDate = '', schoolFilter = 'All', page = 1) {
  diaryPage = page;
  const all = getVisibleDiary();
  const q = searchQuery.toLowerCase();
  const schoolMap = new Map(state.schools.map(s => [s.id, s.school_name]));

  const list = all.filter(d => {
    if (session.role === 'deo' && schoolFilter !== 'All' && d.school_id !== schoolFilter) return false;
    if (fromDate && d.date && d.date < fromDate) return false;
    if (toDate && d.date && d.date > toDate) return false;
    if (!q) return true;
    return String(d.diary_no || '').toLowerCase().includes(q)
      || (d.name_designation || '').toLowerCase().includes(q)
      || (d.place || '').toLowerCase().includes(q)
      || (d.subject || '').toLowerCase().includes(q)
      || (schoolMap.get(d.school_id) || '').toLowerCase().includes(q);
  }).sort((a, b) => (b.date || '').localeCompare(a.date || ''));

  const totalPages = Math.max(1, Math.ceil(list.length / DIARY_PAGE_SIZE));
  if (diaryPage > totalPages) diaryPage = totalPages;
  const startIdx = (diaryPage - 1) * DIARY_PAGE_SIZE;
  const pageItems = list.slice(startIdx, startIdx + DIARY_PAGE_SIZE);

  const rowsHtml = pageItems.map((d, i) => `
    <tr class="hover:bg-slate-50 border-b border-slate-100 text-xs">
      <td class="px-3 py-2.5 font-mono text-slate-500">${startIdx + i + 1}</td>
      <td class="px-3 py-2.5 font-mono whitespace-nowrap">${escapeHtml(formatDateDMY(d.date))}</td>
      <td class="px-3 py-2.5 font-mono font-bold text-emerald-800 whitespace-nowrap">${escapeHtml(d.diary_no)}</td>
      <td class="px-3 py-2.5 font-semibold text-slate-900">${escapeHtml(d.name_designation)}</td>
      <td class="px-3 py-2.5 text-slate-700">${escapeHtml(d.place)}</td>
      <td class="px-3 py-2.5 text-slate-700">${escapeHtml(d.subject)}</td>
      <td class="px-3 py-2.5 text-right whitespace-nowrap">
        <button data-edit-diary="${d.id}" class="px-2 py-1 rounded bg-slate-100 hover:bg-emerald-100 text-slate-700 font-semibold mr-1">Edit</button>
        <button data-del-diary="${d.id}" class="px-2 py-1 rounded bg-rose-50 hover:bg-rose-100 text-rose-700 font-semibold">Delete</button>
      </td>
    </tr>
  `).join('');

  document.getElementById('main-content').innerHTML = `
    <div class="glass-surface rounded-xl shadow-sm overflow-hidden">
      <div class="p-4 border-b border-slate-200 flex flex-wrap items-center justify-between gap-3">
        <div class="flex flex-wrap items-center gap-2 flex-1">
          <input id="dry-search" value="${escapeHtml(searchQuery)}" placeholder="Search No, Name, Designation, Subject..." class="w-full sm:max-w-xs px-3 py-2 border border-slate-300 rounded-lg text-xs outline-none focus:ring-2 focus:ring-emerald-600" />
          <input id="dry-from" type="date" value="${escapeHtml(fromDate)}" title="From Date" class="px-2.5 py-2 border border-slate-300 rounded-lg text-xs" />
          <input id="dry-to" type="date" value="${escapeHtml(toDate)}" title="To Date" class="px-2.5 py-2 border border-slate-300 rounded-lg text-xs" />
          ${session.role === 'deo' ? `
            <select id="dry-school-filter" class="px-3 py-2 border border-slate-300 rounded-lg text-xs bg-white max-w-[200px]">
              <option value="All">All Schools</option>
              ${state.schools.map(s => `<option value="${s.id}" ${schoolFilter===s.id?'selected':''}>${escapeHtml(s.school_name)} (${s.emis_code})</option>`).join('')}
            </select>
          ` : ''}
        </div>
        <div class="flex flex-wrap items-center gap-2">
          <button id="dry-exp-excel" class="px-3 py-2 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-semibold flex items-center gap-1.5">
            <i data-lucide="file-spreadsheet" class="w-3.5 h-3.5"></i> Excel
          </button>
          <button id="dry-exp-pdf" class="px-3 py-2 rounded-lg bg-slate-800 hover:bg-slate-900 text-white text-xs font-semibold flex items-center gap-1.5">
            <i data-lucide="file-text" class="w-3.5 h-3.5"></i> PDF
          </button>
          <button id="dry-add-btn" class="px-3.5 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold">+ Add Diary Entry</button>
        </div>
      </div>
      <div class="overflow-x-auto">
        <table class="w-full text-left border-collapse">
          <thead class="bg-slate-50 border-b border-slate-200 text-[11px] font-bold text-slate-600 uppercase">
            <tr>
              <th class="px-3 py-2.5">Sr.</th>
              <th class="px-3 py-2.5">Date</th>
              <th class="px-3 py-2.5">No</th>
              <th class="px-3 py-2.5">Name &amp; Designation</th>
              <th class="px-3 py-2.5">Place (School)</th>
              <th class="px-3 py-2.5">Subject</th>
              <th class="px-3 py-2.5 text-right">Actions</th>
            </tr>
          </thead>
          <tbody>${rowsHtml || '<tr><td colspan="7" class="p-8 text-center text-xs text-slate-400">No Dispatch / Diary entries yet. Click <strong>+ Add Diary Entry</strong> to log correspondence.</td></tr>'}</tbody>
        </table>
      </div>
      <div class="px-4 py-3 border-t border-slate-200 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-600">
        <span>Showing <strong>${list.length ? startIdx + 1 : 0}–${Math.min(startIdx + DIARY_PAGE_SIZE, list.length)}</strong> of <strong>${list.length}</strong> entries</span>
        <div class="flex items-center gap-2">
          <button id="dry-prev-pg" ${diaryPage<=1?'disabled':''} class="px-3 py-1 rounded-lg border border-slate-300 disabled:opacity-40 hover:bg-slate-100 font-semibold">Previous</button>
          <span>Page <strong>${diaryPage}</strong> of <strong>${totalPages}</strong></span>
          <button id="dry-next-pg" ${diaryPage>=totalPages?'disabled':''} class="px-3 py-1 rounded-lg border border-slate-300 disabled:opacity-40 hover:bg-slate-100 font-semibold">Next</button>
        </div>
      </div>
    </div>
  `;

  const triggerReload = (pg = 1) => renderDiaryRegister(
    document.getElementById('dry-search').value,
    document.getElementById('dry-from').value,
    document.getElementById('dry-to').value,
    document.getElementById('dry-school-filter')?.value || 'All',
    pg
  );

  document.getElementById('dry-search').addEventListener('input', e => {
    const pos = e.target.selectionStart;
    clearTimeout(diarySearchTimer);
    diarySearchTimer = setTimeout(() => {
      triggerReload(1);
      const inp = document.getElementById('dry-search');
      if (inp) { inp.focus(); inp.setSelectionRange(pos, pos); }
      lucide.createIcons();
    }, 180);
  });
  document.getElementById('dry-from').addEventListener('change', () => triggerReload(1));
  document.getElementById('dry-to').addEventListener('change', () => triggerReload(1));
  document.getElementById('dry-school-filter')?.addEventListener('change', () => triggerReload(1));
  document.getElementById('dry-prev-pg').addEventListener('click', () => triggerReload(diaryPage - 1));
  document.getElementById('dry-next-pg').addEventListener('click', () => triggerReload(diaryPage + 1));

  document.getElementById('dry-add-btn').addEventListener('click', () => openDiaryModal(null));
  document.getElementById('dry-exp-excel').addEventListener('click', () => {
    if (!list.length) return toast('No diary entries to export', 'error');
    exportToExcel('Dispatch_Diary_Register', list.map(d => ({
      'Date': formatDateDMY(d.date),
      'No': d.diary_no,
      'Name & Designation': d.name_designation,
      'Place': d.place,
      'Subject': d.subject
    })));
  });
  document.getElementById('dry-exp-pdf').addEventListener('click', () => {
    if (!list.length) return toast('No diary entries to export', 'error');
    const title = fromDate || toDate ? `Dispatch / Diary Register (${fromDate ? formatDateDMY(fromDate) : 'Start'} to ${toDate ? formatDateDMY(toDate) : 'Present'})` : 'Dispatch / Diary Register';
    exportToPDF(title, ['Date', 'No', 'Name & Designation', 'Place', 'Subject'], list.map(d => [formatDateDMY(d.date), d.diary_no, d.name_designation, d.place, d.subject]), 'Dispatch_Diary_Register');
  });

  document.querySelectorAll('[data-edit-diary]').forEach(b => b.addEventListener('click', () => openDiaryModal(b.dataset.editDiary)));
  document.querySelectorAll('[data-del-diary]').forEach(b => b.addEventListener('click', () => {
    confirmAction('Delete Diary Entry', 'Remove this record from the Dispatch / Diary Register?', () => {
      sbRemove('dispatch_register', b.dataset.delDiary);
      state.diaryEntries = state.diaryEntries.filter(x => x.id !== b.dataset.delDiary);
      saveState();
      triggerReload(diaryPage);
      toast('Diary entry deleted');
    });
  }));
  lucide.createIcons();
}

function openDiaryModal(editId) {
  const existing = editId ? state.diaryEntries.find(x => x.id === editId) : null;
  const defaultSchId = existing ? existing.school_id : (session.role === 'school' ? session.school_id : (state.schools[0]?.id || ''));
  const schObj = getSchoolById(defaultSchId);
  const rec = existing || {
    id: crypto.randomUUID ? crypto.randomUUID() : ('dry-' + Date.now()),
    school_id: defaultSchId,
    date: new Date().toISOString().slice(0, 10),
    diary_no: getNextDiaryNumber(defaultSchId),
    name_designation: '',
    place: schObj ? `${schObj.school_name} (${schObj.emis_code})` : '',
    subject: ''
  };

  function getStaffOptionsHtml(schoolId, selectedVal) {
    const staffList = state.staff.filter(s => s.school_id === schoolId);
    const opts = staffList.map(s => {
      const label = `${s.name} (${s.designation})`;
      return `<option value="${escapeHtml(label)}" ${selectedVal === label ? 'selected' : ''}>${escapeHtml(label)}</option>`;
    });
    const isManual = selectedVal && !staffList.some(s => `${s.name} (${s.designation})` === selectedVal);
    return `
      <option value="">-- Select School Staff --</option>
      ${opts.join('')}
      <option value="__MANUAL__" ${isManual ? 'selected' : ''}>+ Other / Manual Entry</option>
    `;
  }

  const isManualInit = rec.name_designation && !state.staff.some(s => s.school_id === rec.school_id && `${s.name} (${s.designation})` === rec.name_designation);

  openModal(existing ? 'Edit Dispatch / Diary Entry' : 'Add Dispatch / Diary Entry', `
    <form id="dry-form" class="space-y-4 text-xs">
      <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
        ${session.role === 'deo' ? `
          <div class="sm:col-span-2">
            <label class="block font-semibold text-slate-600 mb-1">School *</label>
            <select id="dry-school" class="w-full px-3 py-2.5 border border-slate-300 rounded-lg bg-white text-sm">
              ${state.schools.map(s => `<option value="${s.id}" ${s.id===rec.school_id?'selected':''}>${escapeHtml(s.school_name)} (${s.emis_code})</option>`).join('')}
            </select>
          </div>
        ` : ''}
        <div>
          <label class="block font-semibold text-slate-600 mb-1">Date *</label>
          <input id="dry-date" type="date" required value="${escapeHtml(rec.date)}" class="w-full px-3 py-2.5 border border-slate-300 rounded-lg text-sm" />
        </div>
        <div>
          <label class="block font-semibold text-slate-600 mb-1">Diary / Dispatch No (Auto-Increment, Editable) *</label>
          <input id="dry-no" required value="${escapeHtml(rec.diary_no)}" placeholder="e.g. 101 or Misc/HMs-101" class="w-full px-3 py-2.5 border border-slate-300 rounded-lg font-mono font-bold text-sm" />
        </div>
        <div class="sm:col-span-2">
          <label class="block font-semibold text-slate-600 mb-1">Name &amp; Designation (School Staff or Manual) *</label>
          <select id="dry-staff-sel" class="w-full px-3 py-2.5 border border-slate-300 rounded-lg bg-white text-sm">
            ${getStaffOptionsHtml(rec.school_id, rec.name_designation)}
          </select>
          <input id="dry-staff-manual" value="${escapeHtml(isManualInit ? rec.name_designation : '')}" placeholder="Enter Name &amp; Designation manually..." class="mt-2 w-full px-3 py-2.5 border border-emerald-400 rounded-lg text-sm ${isManualInit ? '' : 'hidden'}" />
        </div>
        <div class="sm:col-span-2">
          <label class="block font-semibold text-slate-600 mb-1">Place (Locked to Concerned School)</label>
          <input id="dry-place" readonly value="${escapeHtml(rec.place)}" class="w-full px-3 py-2.5 border border-slate-200 bg-slate-100 text-slate-700 font-bold rounded-lg text-sm cursor-not-allowed" />
        </div>
        <div class="sm:col-span-2">
          <label class="block font-semibold text-slate-600 mb-1">Subject *</label>
          <textarea id="dry-subject" required rows="3" placeholder="Enter letter / correspondence subject..." class="w-full px-3 py-2.5 border border-slate-300 rounded-lg text-sm">${escapeHtml(rec.subject)}</textarea>
        </div>
      </div>
      <div class="flex justify-end gap-2 pt-3 border-t border-slate-200">
        <button type="button" onclick="closeModal()" class="px-4 py-2.5 rounded-lg border border-slate-300 font-semibold text-slate-700">Cancel</button>
        <button type="submit" class="px-5 py-2.5 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white font-semibold">Save Diary Entry</button>
      </div>
    </form>
  `, () => {
    const sel = document.getElementById('dry-staff-sel');
    const man = document.getElementById('dry-staff-manual');
    sel.addEventListener('change', () => {
      man.classList.toggle('hidden', sel.value !== '__MANUAL__');
      if (sel.value === '__MANUAL__') man.focus();
    });
    document.getElementById('dry-school')?.addEventListener('change', e => {
      const s = getSchoolById(e.target.value);
      document.getElementById('dry-place').value = s ? `${s.school_name} (${s.emis_code})` : '';
      if (!existing) document.getElementById('dry-no').value = getNextDiaryNumber(e.target.value);
      sel.innerHTML = getStaffOptionsHtml(e.target.value, '');
      man.classList.add('hidden');
    });

    document.getElementById('dry-form').addEventListener('submit', async e => {
      e.preventDefault();
      const schId = session.role === 'deo' ? document.getElementById('dry-school').value : session.school_id;
      const s = getSchoolById(schId);
      const nameDesig = sel.value === '__MANUAL__' ? man.value.trim() : sel.value.trim();
      if (!nameDesig) return toast('Please select a staff member or enter Name & Designation manually.', 'error');

      const item = {
        id: rec.id,
        school_id: schId,
        emis_code: s?.emis_code || '',
        date: document.getElementById('dry-date').value,
        diary_no: document.getElementById('dry-no').value.trim(),
        name_designation: nameDesig,
        place: s ? `${s.school_name} (${s.emis_code})` : document.getElementById('dry-place').value,
        subject: document.getElementById('dry-subject').value.trim()
      };

      const idx = state.diaryEntries.findIndex(x => x.id === item.id);
      if (idx >= 0) state.diaryEntries[idx] = item;
      else state.diaryEntries.push(item);

      await sbWrite('dispatch_register', {
        id: item.id,
        school_id: item.school_id,
        emis_code: item.emis_code,
        diary_date: item.date,
        diary_no: item.diary_no,
        name_designation: item.name_designation,
        place: item.place,
        subject: item.subject
      });

      saveState();
      closeModal();
      renderDiaryRegister();
      toast('Dispatch / Diary entry saved');
    });
  });
}

