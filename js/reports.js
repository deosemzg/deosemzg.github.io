// ============================================================================
// 6. REPORTS & CUSTOM DEO DATA COLLECTION MODULES
// ============================================================================
function getTargetSchoolsForModule(cm) {
  const targets = Array.isArray(cm?.target_schools) ? cm.target_schools : [];
  if (targets.length === 0) return state.schools;
  const tSet = new Set(targets);
  return state.schools.filter(s => tSet.has(s.id) || tSet.has(s.emis_code));
}

function renderDataCollection(searchQuery = '') {
  const isDeo = session.role === 'deo';
  const visibleModules = isDeo
    ? state.customModules
    : state.customModules.filter(cm => {
        if (typeof isDateExpired === 'function' && cm.due_date && isDateExpired(cm.due_date)) return false;
        const targets = Array.isArray(cm.target_schools) ? cm.target_schools : [];
        return targets.length === 0 || targets.includes(session.school_id) || targets.includes(session.emis_code);
      });

  const q = (searchQuery || '').toLowerCase();
  const filtered = visibleModules.filter(cm =>
    !q || (cm.title || '').toLowerCase().includes(q) || (cm.description || '').toLowerCase().includes(q)
  );

  let mySubmitted = 0;
  let myPending = 0;
  if (!isDeo) {
    visibleModules.forEach(cm => {
      const hasSub = state.customSubmissions.some(s => s.module_id === cm.id && s.school_id === session.school_id);
      if (hasSub) mySubmitted++; else myPending++;
    });
  }

  const modsHtml = filtered.map((cm, idx) => {
    const targetList = getTargetSchoolsForModule(cm);
    const targetIds = new Set(targetList.map(s => s.id));
    const submittedCount = state.customSubmissions.filter(s => s.module_id === cm.id && targetIds.has(s.school_id)).length;
    const totalCount = targetList.length;
    const pendingCount = Math.max(0, totalCount - submittedCount);
    const pct = totalCount > 0 ? Math.round((submittedCount / totalCount) * 100) : 0;
    const mySub = session.role === 'school' ? state.customSubmissions.find(s => s.module_id === cm.id && s.school_id === session.school_id) : null;
    const isTargeted = Array.isArray(cm.target_schools) && cm.target_schools.length > 0;
    const numBadge = String(idx + 1).padStart(2, '0');

    return `
      <div class="p-4 rounded-xl glass-surface shadow-sm border ${!isDeo && !mySub ? 'border-amber-300 bg-amber-50/20' : 'border-slate-200'} flex flex-col justify-between gap-3">
        <div>
          <div class="flex flex-wrap items-center justify-between gap-2">
            <div class="flex items-center gap-1.5 flex-wrap">
              <span class="px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-emerald-700 text-white font-mono">#${numBadge}</span>
              <span class="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-800">Data Demand</span>
              ${isTargeted ? `<span class="px-2 py-0.5 rounded-full text-[10px] font-bold bg-indigo-100 text-indigo-800">Targeted: ${totalCount}</span>` : '<span class="px-2 py-0.5 rounded-full text-[10px] font-bold bg-slate-100 text-slate-600">All 124 Schools</span>'}
              ${cm.allow_nil ? `<span class="px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-100 text-amber-800">Nil Gate</span>` : ''}
            </div>
            <span class="text-[11px] font-semibold ${(typeof isDateExpired === 'function' && cm.due_date && isDateExpired(cm.due_date)) ? 'text-rose-600' : 'text-slate-500'}">Due: ${escapeHtml(cm.due_date ? formatDateDMY(cm.due_date) : 'Open')}${(isDeo && typeof isDateExpired === 'function' && cm.due_date && isDateExpired(cm.due_date)) ? ' (Expired • Hidden from Heads)' : ''}</span>
          </div>
          <h4 class="text-sm font-extrabold text-slate-900 mt-2 leading-snug">${escapeHtml(cm.title)}</h4>
          ${cm.description ? `<p class="text-xs text-slate-600 mt-1">${escapeHtml(cm.description)}</p>` : ''}
          ${isDeo ? `
            <div class="mt-2.5">
              <div class="w-full h-1.5 bg-slate-200 rounded-full overflow-hidden">
                <div class="h-full bg-emerald-600 rounded-full" style="width:${pct}%"></div>
              </div>
            </div>
          ` : ''}
        </div>
        <div class="pt-3 border-t border-slate-200/70 flex flex-wrap items-center justify-between gap-2">
          ${isDeo ? `
            <span class="text-xs font-semibold text-slate-700">Submitted: <strong class="text-emerald-700">${submittedCount}/${totalCount}</strong> (${pct}%) | Pending: <strong class="text-rose-600">${pendingCount}</strong></span>
            <div class="flex flex-wrap gap-1.5">
              <button data-ext-cm="${cm.id}" class="px-2.5 py-1.5 rounded-lg bg-amber-50 hover:bg-amber-100 text-amber-900 text-xs font-bold" title="Extend Due Date">Extend Date</button>
              <button data-edit-cm="${cm.id}" class="px-2.5 py-1.5 rounded-lg bg-slate-100 hover:bg-emerald-100 text-slate-700 text-xs font-semibold">Edit</button>
              <button data-dup-cm="${cm.id}" class="px-2.5 py-1.5 rounded-lg bg-indigo-50 hover:bg-indigo-100 text-indigo-700 text-xs font-semibold" title="Duplicate Demand">⧉ Duplicate</button>
              <button data-del-cm="${cm.id}" class="px-2.5 py-1.5 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-700 text-xs font-semibold">Delete</button>
              <button data-view-defaulters="${cm.id}" class="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-900 text-white text-xs font-semibold">Submissions &amp; Defaulters</button>
            </div>
          ` : `
            <span class="text-xs font-bold ${mySub ? 'text-emerald-700' : 'text-rose-600'}">${mySub ? (mySub.data?._is_nil ? `✓ Submitted Nil (${mySub.submitted_at})` : `✓ Submitted (${mySub.submitted_at})`) : '⏳ Pending Submission'}</span>
            ${(mySub && cm.submission_mode === 'single_locked') ? `<span class="px-3 py-1.5 rounded-lg bg-slate-100 text-slate-600 text-xs font-bold">Locked After Submit</span>` : `<button data-fill-cm="${cm.id}" class="px-3.5 py-1.5 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold">${mySub ? (cm.submission_mode === 'multiple_allowed' ? 'Add / Edit Entry' : 'Update Submission') : 'Fill & Submit'}</button>`}
          `}
        </div>
      </div>
    `;
  }).join('');

  document.getElementById('main-content').innerHTML = `
    <div class="space-y-4">
      <div class="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div class="glass-surface rounded-xl p-4 shadow-sm">
          <div class="text-[11px] font-bold uppercase text-slate-500">Total Active Demands</div>
          <div class="text-2xl font-extrabold text-slate-900 mt-1 font-mono">${String(visibleModules.length).padStart(2, '0')}</div>
        </div>
        <div class="glass-surface rounded-xl p-4 shadow-sm">
          <div class="text-[11px] font-bold uppercase text-emerald-700">${isDeo ? 'Total School Submissions' : 'Completed by Your School'}</div>
          <div class="text-2xl font-extrabold text-emerald-700 mt-1 font-mono">${isDeo ? state.customSubmissions.length : String(mySubmitted).padStart(2, '0')}</div>
        </div>
        <div class="glass-surface rounded-xl p-4 shadow-sm">
          <div class="text-[11px] font-bold uppercase text-rose-700">${isDeo ? 'Active Proformas Open' : 'Pending Your Action'}</div>
          <div class="text-2xl font-extrabold text-rose-700 mt-1 font-mono">${isDeo ? String(visibleModules.length).padStart(2, '0') : String(myPending).padStart(2, '0')}</div>
        </div>
      </div>

      <div class="glass-surface rounded-xl p-4 shadow-sm flex flex-wrap items-center justify-between gap-3">
        <input id="dc-search" value="${escapeHtml(searchQuery)}" placeholder="Search data demands by title or description..." class="w-full sm:max-w-sm px-3 py-2 border border-slate-300 rounded-lg text-xs outline-none focus:ring-2 focus:ring-emerald-600" />
        <div class="flex flex-wrap items-center gap-2">
          <button id="dc-reload-btn" class="px-3 py-2 rounded-lg border border-slate-300 hover:bg-slate-100 text-slate-700 text-xs font-semibold">↻ Refresh</button>
          ${isDeo ? `<button id="btn-create-cm" class="px-4 py-2 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold">+ Create Data Demand</button>` : ''}
        </div>
      </div>

      <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
        ${modsHtml || '<div class="p-8 rounded-xl glass-surface text-xs text-slate-500 text-center md:col-span-2">No data collection demands found.</div>'}
      </div>
    </div>
  `;

  updateDataCollectionBadge();
  document.getElementById('dc-search').addEventListener('input', e => renderDataCollection(e.target.value));
  document.getElementById('dc-reload-btn').addEventListener('click', async () => {
    if (!initSupabase()) return toast('Not connected to Supabase', 'error');
    isLiveMode = true;
    await syncFromSupabase();
    renderDataCollection(searchQuery);
    toast('Data Collection refreshed ✓');
  });
  document.getElementById('btn-create-cm')?.addEventListener('click', () => openCreateCustomModuleModal(null));
  document.querySelectorAll('[data-ext-cm]').forEach(b => b.addEventListener('click', async () => {
    const cm = state.customModules.find(m => m.id === b.dataset.extCm);
    if (!cm) return;
    const next = prompt('Enter new Due Date (YYYY-MM-DD) or leave blank for Open:', cm.due_date || '');
    if (next === null) return;
    cm.due_date = next.trim();
    saveState();
    await sbUpdate('custom_modules', cm.id, { due_date: cm.due_date || null });
    renderDataCollection(searchQuery); updateDataCollectionBadge();
    toast('Due date updated ✓');
  }));
  document.querySelectorAll('[data-edit-cm]').forEach(b => b.addEventListener('click', () => openCreateCustomModuleModal(b.dataset.editCm)));
  document.querySelectorAll('[data-dup-cm]').forEach(b => b.addEventListener('click', async () => {
    const orig = state.customModules.find(m => m.id === b.dataset.dupCm);
    if (!orig) return;
    const copy = {
      ...JSON.parse(JSON.stringify(orig)),
      id: makeUUID(),
      title: orig.title + ' (Copy)',
      created_at: new Date().toLocaleString()
    };
    state.customModules.unshift(copy);
    await sbWrite('custom_modules', {
      id: copy.id, module_title: copy.title, description: copy.description,
      columns_schema: copy.columns, due_date: copy.due_date || null, link_head: copy.link_head,
      target_schools: copy.target_schools || [], allow_nil: !!copy.allow_nil, nil_question: copy.nil_question || ''
    });
    saveState();
    renderDataCollection();
    toast('Data Demand duplicated!');
  }));
  document.querySelectorAll('[data-del-cm]').forEach(b => b.addEventListener('click', () => {
    confirmAction('Delete Data Demand', 'Delete this data collection module and all its submissions?', () => {
      sbRemove('custom_modules', b.dataset.delCm);
      state.customModules = state.customModules.filter(m => m.id !== b.dataset.delCm);
      state.customSubmissions = state.customSubmissions.filter(s => s.module_id !== b.dataset.delCm);
      saveState();
      renderDataCollection();
      toast('Data Demand deleted');
    });
  }));
  document.querySelectorAll('[data-view-defaulters]').forEach(b => b.addEventListener('click', () => openDefaulterModal(b.dataset.viewDefaulters)));
  document.querySelectorAll('[data-fill-cm]').forEach(b => b.addEventListener('click', () => openFillCustomModuleModal(b.dataset.fillCm)));
}

function renderReports() {
  const isDeo = session.role === 'deo';
  document.getElementById('main-content').innerHTML = `
    <div class="space-y-5">
      <div class="glass-surface rounded-xl p-5 shadow-sm">
        <div class="flex flex-wrap items-center justify-between gap-2 mb-4">
          <div>
            <h3 class="text-sm font-extrabold text-slate-900">Ready-Made &amp; Custom-Column Reports</h3>
            <p class="text-xs text-slate-500 mt-0.5">Select any module below to pick custom columns and export official branded PDF or Excel sheets.</p>
          </div>
          ${isDeo ? `<button id="rep-full-backup" class="px-4 py-2 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold">⬇ 1-Click Full District Backup (Excel)</button>` : ''}
        </div>
        <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
          <button id="rep-schools" class="p-4 rounded-xl border border-slate-200 hover:border-emerald-400 hover:bg-emerald-50/40 text-left transition">
            <div class="text-xs font-extrabold text-slate-900">Schools Profile Report</div>
            <div class="text-[11px] text-slate-500 mt-1">EMIS, Head, DDO, Classrooms, Toilets &amp; Area (Custom PDF / Excel)</div>
          </button>
          <button id="rep-staff" class="p-4 rounded-xl border border-slate-200 hover:border-emerald-400 hover:bg-emerald-50/40 text-left transition">
            <div class="text-xs font-extrabold text-slate-900">Staff Directory Report</div>
            <div class="text-[11px] text-slate-500 mt-1">Teaching, Non-Teaching &amp; STI Records (Custom PDF / Excel)</div>
          </button>
          <button id="rep-vacancy" class="p-4 rounded-xl border border-slate-200 hover:border-emerald-400 hover:bg-emerald-50/40 text-left transition">
            <div class="text-xs font-extrabold text-slate-900">Vacancy Position (Top BPS First)</div>
            <div class="text-[11px] text-slate-500 mt-1">Sanctioned / Working / Vacant with Teaching &amp; Non-Teaching split</div>
          </button>
          <button id="rep-accounts" class="p-4 rounded-xl border border-slate-200 hover:border-emerald-400 hover:bg-emerald-50/40 text-left transition">
            <div class="text-xs font-extrabold text-slate-900">NSB / FTF Accounts Summary</div>
            <div class="text-[11px] text-slate-500 mt-1">All accounts opening, credit, debit &amp; closing balances</div>
          </button>
          <button id="rep-registry" class="p-4 rounded-xl border border-slate-200 hover:border-emerald-400 hover:bg-emerald-50/40 text-left transition">
            <div class="text-xs font-extrabold text-slate-900">Student Registry (SIS Master)</div>
            <div class="text-[11px] text-slate-500 mt-1">Custom-field PDF / Excel export of enrolled students (ECE–12th)</div>
          </button>
          <button id="rep-sti-leaves" class="p-4 rounded-xl border border-slate-200 hover:border-emerald-400 hover:bg-emerald-50/40 text-left transition">
            <div class="text-xs font-extrabold text-slate-900">STI Casual Leave Register</div>
            <div class="text-[11px] text-slate-500 mt-1">Export STI C-Leave applications &amp; approvals (Excel / PDF)</div>
          </button>
        </div>
      </div>
    </div>
  `;

  document.getElementById('rep-full-backup')?.addEventListener('click', exportFullDistrictBackup);
  document.getElementById('rep-schools').addEventListener('click', () => openCustomExportModal('Schools Report', SCHOOL_EXPORT_COLS, () => getVisibleSchools(), 'Schools_Report'));
  document.getElementById('rep-staff').addEventListener('click', () => openCustomExportModal('Staff Report', STAFF_EXPORT_COLS, () => getVisibleStaff(), 'Staff_Report'));
  document.getElementById('rep-vacancy').addEventListener('click', () => openCustomExportModal('Vacancy Report (Top BPS First)', VACANCY_COLS, () => sortVacanciesTopBpsFirst(getVisibleVacancies()), 'Vacancy_Report'));
  document.getElementById('rep-accounts').addEventListener('click', () => {
    const accCols = [
      { label: 'School', get: a => getSchoolById(a.school_id)?.school_name || '' },
      { label: 'Type', get: a => a.type },
      { label: 'Title', get: a => a.title },
      { label: 'Bank', get: a => a.bank },
      { label: 'IBAN', get: a => a.iban },
      { label: 'Opening', get: a => a.opening },
      { label: 'Total Credit', get: a => getAccountBalance(a).credit },
      { label: 'Total Debit', get: a => getAccountBalance(a).debit },
      { label: 'Closing Balance', get: a => getAccountBalance(a).closing }
    ];
    openCustomExportModal('NSB / FTF Summary', accCols, () => getVisibleAccounts(), 'Accounts_Summary');
  });
  document.getElementById('rep-registry').addEventListener('click', () => {
    if (typeof openRegistryCustomExportModal === 'function') openRegistryCustomExportModal(getVisibleRegistryStudents());
    else navigateTo('registry');
  });
  document.getElementById('rep-sti-leaves').addEventListener('click', () => {
    const lvs = getVisibleStiLeaves();
    const sMap = new Map(state.schools.map(s => [s.id, s.school_name]));
    const cols = [
      { label: 'STI Name', get: l => l.staff_name },
      { label: 'CNIC', get: l => formatCNICDash(l.cnic_no || '') },
      { label: 'School', get: l => sMap.get(l.school_id) || l.emis_code },
      { label: 'From', get: l => formatDateDMY(l.from_date) },
      { label: 'To', get: l => formatDateDMY(l.to_date) },
      { label: 'Days', get: l => l.days },
      { label: 'Status', get: l => l.status },
      { label: 'Reason', get: l => l.reason }
    ];
    openCustomExportModal('STI C-Leave Register', cols, () => lvs, 'STI_C_Leaves_Report');
  });
}

function openCreateCustomModuleModal(moduleId = null) {
  const existing = moduleId ? state.customModules.find(m => m.id === moduleId) : null;
  let cols = existing
    ? existing.columns.map(c => ({ required: c.required !== false, show_if_key: c.show_if_key || '', show_if_val: c.show_if_val || '', ...c }))
    : [{ key: 'col_1', label: 'Required Item Count', type: 'number', required: true, show_if_key: '', show_if_val: '' }];
  let selectedTargets = new Set(Array.isArray(existing?.target_schools) ? existing.target_schools : []);
  let targetMode = selectedTargets.size > 0 ? 'selected' : 'all';

  function renderCols() {
    document.getElementById('cm-cols-list').innerHTML = cols.map((c, i) => {
      const prevCols = cols.slice(0, i).filter(p => p.label.trim());
      return `
      <div class="p-2.5 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
        <div class="flex flex-wrap items-center gap-1.5">
          <span class="text-[10px] font-mono font-bold text-slate-400 w-4">${i + 1}.</span>
          <input data-col-lbl="${i}" value="${escapeHtml(c.label)}" class="flex-1 min-w-[140px] px-2.5 py-1.5 border border-slate-300 rounded-lg text-xs bg-white" placeholder="Field / Column Label" />
          <select data-col-type="${i}" class="px-2 py-1.5 border border-slate-300 rounded-lg text-xs bg-white">
            <option value="text" ${c.type==='text'?'selected':''}>Text</option>
            <option value="number" ${c.type==='number'?'selected':''}>Number</option>
            <option value="yesno" ${c.type==='yesno'?'selected':''}>Yes / No</option>
            <option value="date" ${c.type==='date'?'selected':''}>Date</option>
            <option value="dropdown" ${c.type==='dropdown'?'selected':''}>Dropdown (Single)</option>
            <option value="multiselect" ${c.type==='multiselect'?'selected':''}>Multi-Select (Checkboxes)</option>
            <option value="file" ${c.type==='file'?'selected':''}>File (PDF / JPEG)</option>
          </select>
          ${(c.type==='dropdown'||c.type==='multiselect') ? `<input data-col-opts="${i}" value="${escapeHtml(c.options || '')}" placeholder="Options (comma-separated, e.g. Opt 1, Opt 2)" class="flex-1 min-w-[160px] px-2.5 py-1.5 border border-indigo-300 rounded-lg text-xs bg-white" />` : ''}
          ${c.type==='file' ? `<select data-col-max="${i}" class="px-2 py-1.5 border border-emerald-400 rounded-lg text-xs bg-white"><option value="1" ${Number(c.maxMB||2)===1?'selected':''}>1 MB</option><option value="2" ${Number(c.maxMB||2)===2?'selected':''}>2 MB</option></select>` : ''}
          <label class="inline-flex items-center gap-1 px-2 py-1 rounded bg-white border border-slate-200 text-[11px] font-semibold cursor-pointer" title="Mandatory field">
            <input type="checkbox" data-col-req="${i}" ${c.required !== false ? 'checked' : ''} class="accent-rose-600" /> <span class="text-rose-700">Req *</span>
          </label>
          <button type="button" data-up-col="${i}" ${i===0?'disabled':''} class="px-1.5 py-1 rounded border border-slate-200 bg-white disabled:opacity-30 text-xs font-bold" title="Move Up">↑</button>
          <button type="button" data-dn-col="${i}" ${i===cols.length-1?'disabled':''} class="px-1.5 py-1 rounded border border-slate-200 bg-white disabled:opacity-30 text-xs font-bold" title="Move Down">↓</button>
          <button type="button" data-dup-col="${i}" class="px-1.5 py-1 rounded border border-indigo-200 bg-indigo-50 text-indigo-700 text-xs font-bold" title="Duplicate Field">⧉</button>
          <button type="button" data-rm-col="${i}" class="px-1.5 py-1 rounded bg-rose-50 text-rose-600 text-xs font-bold" title="Remove">×</button>
        </div>
        ${prevCols.length > 0 ? `
          <div class="flex flex-wrap items-center gap-1.5 pl-5 text-[11px] text-slate-600">
            <span class="font-semibold text-indigo-700">Show only if:</span>
            <select data-col-ifkey="${i}" class="px-2 py-1 border border-slate-300 rounded bg-white text-[11px]">
              <option value="">Always Visible</option>
              ${prevCols.map(p => `<option value="${escapeHtml(p.key)}" ${c.show_if_key===p.key?'selected':''}>${escapeHtml(p.label)}</option>`).join('')}
            </select>
            ${c.show_if_key ? `<span>equals</span><input data-col-ifval="${i}" value="${escapeHtml(c.show_if_val || 'Yes')}" placeholder="e.g. Yes" class="w-24 px-2 py-1 border border-slate-300 rounded bg-white text-[11px]" />` : ''}
          </div>
        ` : ''}
      </div>
    `;
    }).join('');

    document.querySelectorAll('[data-col-lbl]').forEach(inp => inp.addEventListener('input', e => cols[inp.dataset.colLbl].label = e.target.value));
    document.querySelectorAll('[data-col-type]').forEach(sel => sel.addEventListener('change', e => {
      cols[sel.dataset.colType].type = e.target.value;
      if (e.target.value === 'file' && !cols[sel.dataset.colType].maxMB) cols[sel.dataset.colType].maxMB = 2;
      renderCols();
    }));
    document.querySelectorAll('[data-col-max]').forEach(sel => sel.addEventListener('change', e => cols[sel.dataset.colMax].maxMB = Number(e.target.value)));
    document.querySelectorAll('[data-col-opts]').forEach(inp => inp.addEventListener('input', e => cols[inp.dataset.colOpts].options = e.target.value));
    document.querySelectorAll('[data-col-req]').forEach(cb => cb.addEventListener('change', e => cols[cb.dataset.colReq].required = e.target.checked));
    document.querySelectorAll('[data-col-ifkey]').forEach(sel => sel.addEventListener('change', e => {
      cols[sel.dataset.colIfkey].show_if_key = e.target.value;
      if (e.target.value && !cols[sel.dataset.colIfkey].show_if_val) cols[sel.dataset.colIfkey].show_if_val = 'Yes';
      renderCols();
    }));
    document.querySelectorAll('[data-col-ifval]').forEach(inp => inp.addEventListener('input', e => cols[inp.dataset.colIfval].show_if_val = e.target.value));
    document.querySelectorAll('[data-up-col]').forEach(b => b.addEventListener('click', () => {
      const idx = Number(b.dataset.upCol);
      if (idx > 0) { [cols[idx-1], cols[idx]] = [cols[idx], cols[idx-1]]; renderCols(); }
    }));
    document.querySelectorAll('[data-dn-col]').forEach(b => b.addEventListener('click', () => {
      const idx = Number(b.dataset.dnCol);
      if (idx < cols.length - 1) { [cols[idx+1], cols[idx]] = [cols[idx], cols[idx+1]]; renderCols(); }
    }));
    document.querySelectorAll('[data-dup-col]').forEach(b => b.addEventListener('click', () => {
      const idx = Number(b.dataset.dupCol);
      const clone = { ...cols[idx], key: 'col_' + Date.now() + '_' + Math.floor(Math.random()*99), label: cols[idx].label + ' (Copy)' };
      cols.splice(idx + 1, 0, clone);
      renderCols();
    }));
    document.querySelectorAll('[data-rm-col]').forEach(b => b.addEventListener('click', () => { cols.splice(Number(b.dataset.rmCol), 1); renderCols(); }));
  }

  openModal(existing ? `Edit Custom Module — ${existing.title}` : 'Create DEO Custom Data Collection Module', `
    <form id="cm-create-form" class="space-y-4 text-xs max-h-[75vh] overflow-y-auto pr-1">
      <div>
        <label class="block font-semibold text-slate-600 mb-1">Module Title *</label>
        <input id="cm-title" required value="${escapeHtml(existing?.title || '')}" class="w-full px-3 py-2 border border-slate-300 rounded-lg" placeholder="e.g. Exam Center Seating Capacity 2026" />
      </div>
      <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div>
          <label class="block font-semibold text-slate-600 mb-1">Due Date</label>
          <input id="cm-due" type="date" value="${escapeHtml(existing?.due_date || '')}" class="w-full px-3 py-2 border border-slate-300 rounded-lg" />
        </div>
        <div>
          <label class="block font-semibold text-slate-600 mb-1">Instructions</label>
          <input id="cm-desc" value="${escapeHtml(existing?.description || '')}" class="w-full px-3 py-2 border border-slate-300 rounded-lg" placeholder="Brief note for school heads" />
        </div>
      </div>

      <!-- Target All vs Selected Schools -->
      <div class="p-3 rounded-xl bg-indigo-50/60 border border-indigo-200 space-y-2">
        <div class="flex flex-wrap items-center justify-between gap-2">
          <span class="font-bold text-indigo-950">Target Schools</span>
          <div class="flex items-center gap-3">
            <label class="inline-flex items-center gap-1 cursor-pointer font-semibold"><input type="radio" name="cm-tgt" value="all" ${targetMode==='all'?'checked':''} /> All Schools (${state.schools.length})</label>
            <label class="inline-flex items-center gap-1 cursor-pointer font-semibold"><input type="radio" name="cm-tgt" value="selected" ${targetMode==='selected'?'checked':''} /> Selected Schools Only (<span id="cm-tgt-cnt">${selectedTargets.size}</span>)</label>
          </div>
        </div>
        <div id="cm-tgt-box" class="${targetMode==='selected'?'':'hidden'} space-y-2">
          <div class="flex flex-wrap items-center gap-1.5 text-[11px]">
            <span class="font-bold text-indigo-900">Presets:</span>
            <button type="button" data-tgt-preset="boys" class="px-2 py-0.5 rounded bg-white border border-indigo-200 hover:bg-indigo-100 font-semibold">Boys</button>
            <button type="button" data-tgt-preset="girls" class="px-2 py-0.5 rounded bg-white border border-indigo-200 hover:bg-indigo-100 font-semibold">Girls</button>
            <button type="button" data-tgt-preset="hss" class="px-2 py-0.5 rounded bg-white border border-indigo-200 hover:bg-indigo-100 font-semibold">HSS</button>
            <button type="button" data-tgt-preset="3233" class="px-2 py-0.5 rounded bg-white border border-indigo-200 hover:bg-indigo-100 font-semibold">Muzaffargarh</button>
            <button type="button" data-tgt-preset="3231" class="px-2 py-0.5 rounded bg-white border border-indigo-200 hover:bg-indigo-100 font-semibold">Alipur</button>
            <button type="button" data-tgt-preset="3234" class="px-2 py-0.5 rounded bg-white border border-indigo-200 hover:bg-indigo-100 font-semibold">Jatoi</button>
            <button type="button" data-tgt-preset="3232" class="px-2 py-0.5 rounded bg-white border border-indigo-200 hover:bg-indigo-100 font-semibold">Kot Addu</button>
            <button type="button" id="cm-tgt-invert" class="px-2 py-0.5 rounded bg-amber-100 hover:bg-amber-200 text-amber-950 font-bold">⇄ Invert / Exclude</button>
            <button type="button" id="cm-tgt-clear" class="px-2 py-0.5 rounded bg-rose-50 hover:bg-rose-100 text-rose-700 font-semibold">Clear</button>
          </div>
          <input id="cm-tgt-search" placeholder="Filter schools by name or EMIS..." class="w-full px-2.5 py-1.5 border border-indigo-200 rounded-lg bg-white text-xs" />
          <div id="cm-tgt-list" class="max-h-36 overflow-y-auto bg-white rounded-lg border border-indigo-100 p-2 grid grid-cols-1 sm:grid-cols-2 gap-1"></div>
        </div>
      </div>

      <!-- Nil / Not Applicable Gate -->
      <div class="p-3 rounded-xl bg-amber-50/70 border border-amber-200 space-y-2">
        <label class="flex items-center gap-2 cursor-pointer font-semibold text-amber-950">
          <input id="cm-allow-nil" type="checkbox" ${existing?.allow_nil ? 'checked' : ''} class="w-4 h-4 accent-amber-700" />
          <span>Enable "Nil / Not Applicable" Gate (Hides remaining fields &amp; submits Nil Report immediately)</span>
        </label>
        <input id="cm-nil-q" value="${escapeHtml(existing?.nil_question || 'Does this requirement apply to your school?')}" class="w-full px-2.5 py-1.5 border border-amber-200 rounded-lg bg-white text-xs ${existing?.allow_nil ? '' : 'hidden'}" placeholder="Question shown for Nil Gate" />
      </div>

      <label class="flex items-center gap-2 p-2.5 rounded-lg bg-emerald-50/70 border border-emerald-200 cursor-pointer">
        <input id="cm-link-head" type="checkbox" ${existing ? (existing.link_head !== false ? 'checked' : '') : 'checked'} class="w-4 h-4 accent-emerald-700" />
        <span class="font-semibold text-emerald-950">Link Head Info (Verify &amp; auto-update Head Name, Phone/WhatsApp &amp; Post on submission)</span>
      </label>
      <div class="grid grid-cols-1 sm:grid-cols-2 gap-3 p-3 rounded-xl bg-slate-50 border border-slate-200">
        <div>
          <label class="block font-bold text-slate-700 mb-1">Submission Lock / Edit Control</label>
          <select id="cm-sub-mode" class="w-full px-2.5 py-1.5 border border-slate-300 rounded-lg bg-white text-xs">
            <option value="single_editable" ${(existing?.submission_mode||'single_editable')==='single_editable'?'selected':''}>Single — Editable Until Due Date</option>
            <option value="single_locked" ${existing?.submission_mode==='single_locked'?'selected':''}>Single — Locked Immediately After Submit</option>
            <option value="multiple_allowed" ${existing?.submission_mode==='multiple_allowed'?'selected':''}>Multiple Entries Allowed</option>
          </select>
        </div>
        <div>
          <label class="block font-bold text-slate-700 mb-1">Row Mode</label>
          <select id="cm-row-mode" class="w-full px-2.5 py-1.5 border border-slate-300 rounded-lg bg-white text-xs">
            <option value="single" ${(existing?.row_mode||'single')==='single'?'selected':''}>Standard Single Form</option>
            <option value="repeatable" ${existing?.row_mode==='repeatable'?'selected':''}>Repeatable Multi-Row Table (+ Add Row)</option>
          </select>
        </div>
        <div id="cm-fixed-rows-wrap" class="sm:col-span-2 ${existing?.row_mode==='repeatable'?'':'hidden'}">
          <label class="block font-semibold text-slate-600 mb-1">Optional Pre-Filled Fixed Row Labels (comma-separated, e.g. 9th Science, 10th Science, 9th Arts)</label>
          <input id="cm-fixed-rows" value="${escapeHtml((existing?.fixed_row_labels || []).join(', '))}" class="w-full px-2.5 py-1.5 border border-slate-300 rounded-lg bg-white text-xs" placeholder="Leave blank for open + Add Row table" />
        </div>
      </div>

      <div>
        <div class="flex items-center justify-between mb-2">
          <label class="font-semibold text-slate-700">Define Custom Fields (Supports Mandatory *, Reorder ↑↓, Duplicate ⧉ &amp; Conditional Logic)</label>
          <button type="button" id="cm-add-col" class="px-2.5 py-1 rounded-lg bg-emerald-50 text-emerald-800 border border-emerald-200 font-bold hover:bg-emerald-100">+ Add Field</button>
        </div>
        <div id="cm-cols-list" class="space-y-2"></div>
      </div>
      <div class="flex justify-end pt-3 border-t border-slate-200">
        <button type="submit" class="px-5 py-2 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white font-semibold">${existing ? 'Update Module' : 'Publish Module'}</button>
      </div>
    </form>
  `, 'max-w-3xl');

  function renderTargetList(filterQ = '') {
    const fq = filterQ.toLowerCase();
    const list = state.schools.filter(s => !fq || (s.school_name || '').toLowerCase().includes(fq) || (s.emis_code || '').includes(fq));
    document.getElementById('cm-tgt-list').innerHTML = list.map(s => `
      <label class="flex items-center gap-1.5 text-[11px] cursor-pointer hover:bg-slate-50 p-1 rounded">
        <input type="checkbox" data-tgt-sch="${s.id}" ${selectedTargets.has(s.id) ? 'checked' : ''} class="accent-indigo-700" />
        <span class="truncate"><strong>${escapeHtml(s.emis_code)}</strong> ${escapeHtml(s.school_name)}</span>
      </label>
    `).join('');
    document.querySelectorAll('[data-tgt-sch]').forEach(cb => cb.addEventListener('change', e => {
      if (e.target.checked) selectedTargets.add(cb.dataset.tgtSch);
      else selectedTargets.delete(cb.dataset.tgtSch);
      document.getElementById('cm-tgt-cnt').textContent = selectedTargets.size;
    }));
  }
  renderTargetList();
  document.querySelectorAll('input[name="cm-tgt"]').forEach(r => r.addEventListener('change', e => {
    targetMode = e.target.value;
    document.getElementById('cm-tgt-box').classList.toggle('hidden', targetMode !== 'selected');
  }));
  document.getElementById('cm-tgt-search').addEventListener('input', e => renderTargetList(e.target.value));
  document.getElementById('cm-row-mode')?.addEventListener('change', e => {
    document.getElementById('cm-fixed-rows-wrap')?.classList.toggle('hidden', e.target.value !== 'repeatable');
  });
  document.querySelectorAll('[data-tgt-preset]').forEach(b => b.addEventListener('click', () => {
    const p = b.dataset.tgtPreset;
    selectedTargets.clear();
    state.schools.forEach(s => {
      const g = String(s.school_gender || '').toLowerCase();
      const n = String(s.school_name || '').toLowerCase();
      const e = String(s.emis_code || '');
      if (p === 'boys' && g.includes('male') && !g.includes('female')) selectedTargets.add(s.id);
      else if (p === 'girls' && g.includes('female')) selectedTargets.add(s.id);
      else if (p === 'hss' && (n.includes('hss') || n.includes('higher secondary'))) selectedTargets.add(s.id);
      else if (/^323\d$/.test(p) && e.startsWith(p)) selectedTargets.add(s.id);
    });
    document.getElementById('cm-tgt-cnt').textContent = selectedTargets.size;
    renderTargetList(document.getElementById('cm-tgt-search').value);
  }));
  document.getElementById('cm-tgt-invert')?.addEventListener('click', () => {
    const next = new Set();
    state.schools.forEach(s => { if (!selectedTargets.has(s.id)) next.add(s.id); });
    selectedTargets = next;
    document.getElementById('cm-tgt-cnt').textContent = selectedTargets.size;
    renderTargetList(document.getElementById('cm-tgt-search').value);
  });
  document.getElementById('cm-tgt-clear')?.addEventListener('click', () => {
    selectedTargets.clear();
    document.getElementById('cm-tgt-cnt').textContent = 0;
    renderTargetList(document.getElementById('cm-tgt-search').value);
  });
  document.getElementById('cm-allow-nil').addEventListener('change', e => {
    document.getElementById('cm-nil-q').classList.toggle('hidden', !e.target.checked);
  });

  renderCols();
  document.getElementById('cm-add-col').addEventListener('click', () => {
    cols.push({ key: 'col_' + (cols.length + 1) + '_' + Date.now(), label: '', type: 'text', required: true, show_if_key: '', show_if_val: '' });
    renderCols();
  });
  document.getElementById('cm-create-form').addEventListener('submit', async e => {
    e.preventDefault();
    const validCols = cols.filter(c => c.label.trim()).map(c => {
      if (c.type === 'file' && state.settings.driveWebhookUrl) {
        return { ...c, driveWebhookUrl: state.settings.driveWebhookUrl };
      }
      return c;
    });
    if (!validCols.length) return toast('Add at least one column', 'error');
    const targetArr = targetMode === 'selected' ? Array.from(selectedTargets) : [];
    const allowNil = document.getElementById('cm-allow-nil').checked;
    const nilQuestion = allowNil ? document.getElementById('cm-nil-q').value.trim() : '';
    const mod = {
      id: existing ? existing.id : (crypto.randomUUID ? crypto.randomUUID() : ('cm-' + Date.now())),
      title: document.getElementById('cm-title').value.trim(),
      description: document.getElementById('cm-desc').value.trim(),
      due_date: document.getElementById('cm-due').value,
      created_at: existing ? existing.created_at : new Date().toLocaleString(),
      link_head: document.getElementById('cm-link-head').checked,
      target_schools: targetArr,
      allow_nil: allowNil,
      nil_question: nilQuestion,
      submission_mode: document.getElementById('cm-sub-mode')?.value || 'single_editable',
      row_mode: document.getElementById('cm-row-mode')?.value || 'single',
      fixed_row_labels: (document.getElementById('cm-fixed-rows')?.value || '').split(',').map(x => x.trim()).filter(Boolean),
      columns: validCols
    };
    if (existing) {
      const idx = state.customModules.findIndex(m => m.id === existing.id);
      state.customModules[idx] = mod;
    } else {
      state.customModules.unshift(mod);
    }
    await sbWrite('custom_modules', {
      id: mod.id, module_title: mod.title, description: mod.description,
      columns_schema: mod.columns, due_date: mod.due_date || null, link_head: mod.link_head,
      target_schools: mod.target_schools, allow_nil: mod.allow_nil, nil_question: mod.nil_question,
      submission_mode: mod.submission_mode, row_mode: mod.row_mode, fixed_row_labels: mod.fixed_row_labels
    });
    saveState();
    closeModal();
    renderDataCollection(); updateDataCollectionBadge();
    lucide.createIcons();
    toast(existing ? 'Custom module updated' : 'Custom module published');
  });
}

async function openDefaulterModal(moduleId) {
  if (isLiveMode) { await syncFromSupabase(); }
  const cm = state.customModules.find(m => m.id === moduleId);
  const targetSchools = getTargetSchoolsForModule(cm);
  const statusRows = targetSchools.map(s => {
    const sub = state.customSubmissions.find(x => x.module_id === cm.id && x.school_id === s.id);
    return {
      sub_id: sub ? sub.id : null,
      school_id: s.id,
      emis: s.emis_code,
      school_name: s.school_name,
      head_name: sub?.data?._head_name || s.head_name,
      phone: sub?.data?._head_phone || s.head_phone_whatsapp,
      status: sub ? 'Submitted' : 'Pending (Defaulter)',
      timestamp: sub ? sub.submitted_at : '-',
      data: sub ? sub.data : {}
    };
  });

  const submittedRows = statusRows.filter(r => r.status === 'Submitted');
  const defaulters = statusRows.filter(r => r.status !== 'Submitted');

  openModal(`Submissions & Defaulters — ${cm.title}`, `
    <div class="space-y-4 text-xs">
      <div class="flex flex-wrap items-center justify-between gap-2">
        <div>
          <span class="px-2.5 py-1 rounded-full bg-emerald-100 text-emerald-800 font-bold mr-2">Submitted: ${submittedRows.length}</span>
          <span class="px-2.5 py-1 rounded-full bg-rose-100 text-rose-700 font-bold">Defaulters: ${defaulters.length}</span>
        </div>
        <div class="flex flex-wrap gap-2">
          <button id="col-exp-excel" class="px-3 py-1.5 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white font-semibold">Collected Excel</button>
          <button id="col-exp-pdf" class="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-900 text-white font-semibold">Collected PDF</button>
          <button id="def-exp-wa" class="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-semibold">Copy WhatsApp</button>
          <button id="def-exp-excel" class="px-3 py-1.5 rounded-lg border border-rose-600 text-rose-700 hover:bg-rose-50 font-semibold">Defaulters Excel</button>
          <button id="def-exp-pdf" class="px-3 py-1.5 rounded-lg bg-rose-700 hover:bg-rose-800 text-white font-semibold">Defaulters PDF</button>
          <button id="push-to-schools" class="px-3 py-1.5 rounded-lg border border-emerald-700 text-emerald-800 hover:bg-emerald-50 font-semibold">Save to School Profiles</button>
        </div>
      </div>
      <div class="overflow-x-auto max-h-96 border border-slate-200 rounded-xl">
        <table class="w-full text-left border-collapse">
          <thead class="bg-slate-50 border-b border-slate-200 text-[11px] font-bold uppercase text-slate-600">
            <tr>
              <th class="px-3 py-2">Sr.</th>
              <th class="px-3 py-2">EMIS</th>
              <th class="px-3 py-2">School Name</th>
              <th class="px-3 py-2">Head &amp; Phone</th>
              <th class="px-3 py-2">Status</th>
              ${cm.columns.map(c => `<th class="px-3 py-2">${escapeHtml(c.label)}</th>`).join('')}
              <th class="px-3 py-2">Timestamp</th>
              <th class="px-3 py-2 text-right">Action</th>
            </tr>
          </thead>
          <tbody>
            ${statusRows.map((r, idx) => `
              <tr class="border-b border-slate-100">
                <td class="px-3 py-2 font-mono text-slate-500">${idx + 1}</td>
                <td class="px-3 py-2 font-mono font-bold">${r.emis}</td>
                <td class="px-3 py-2 font-semibold">${escapeHtml(r.school_name)}</td>
                <td class="px-3 py-2">${escapeHtml(r.head_name)} (${escapeHtml(r.phone)})${renderWaIconBtn(r.phone, `Assalam-o-Alaikum ${r.head_name || 'Head'} Sb, Data Collection "${cm.title}"${cm.due_date ? ' (Due: ' + cm.due_date + ')' : ''} is ${r.status} for ${r.school_name} (${r.emis}). Kindly submit on deosemzg.github.io urgently. — Office of DEO (SE) Muzaffargarh`, 'Send WhatsApp Reminder to Head')}</td>
                <td class="px-3 py-2"><span class="px-2 py-0.5 rounded-full text-[10px] font-bold ${r.status==='Submitted'?'bg-emerald-100 text-emerald-800':'bg-rose-100 text-rose-700'}">${r.status}</span></td>
                ${cm.columns.map(c => {
                  const v = r.data[c.key];
                  if (v && typeof v === 'object' && v.name) {
                    const href = (v.driveUrl && v.driveUrl.startsWith('http')) ? v.driveUrl : (v.dataUrl || '');
                    if (!href) {
                      return `<td class="px-3 py-2"><span class="px-2 py-0.5 rounded bg-emerald-50 text-emerald-800 font-semibold">${escapeHtml(v.name)} (In Drive)</span></td>`;
                    }
                    return `<td class="px-3 py-2"><a href="${escapeHtml(href)}" target="_blank" download="${escapeHtml(v.name)}" class="text-emerald-700 font-semibold underline">${escapeHtml(v.name)} (${v.sizeKB}KB)</a></td>`;
                  }
                  return `<td class="px-3 py-2">${escapeHtml(v ?? '-')}</td>`;
                }).join('')}
                <td class="px-3 py-2 font-mono text-[11px]">${escapeHtml(r.timestamp)}</td>
                <td class="px-3 py-2 text-right">${r.sub_id ? `<button data-del-sub="${r.sub_id}" class="px-2 py-1 rounded bg-rose-50 hover:bg-rose-100 text-rose-700 font-semibold">Delete</button>` : `<span class="text-slate-400">-</span>`}</td>
              </tr>
            `).join('')}
          </tbody>
        </table>
      </div>
    </div>
  `, 'max-w-5xl');

  document.getElementById('col-exp-excel').addEventListener('click', () => {
    const rows = submittedRows.map((r, i) => {
      const obj = { 'Sr. No.': i + 1, 'EMIS Code': r.emis, 'School Name': r.school_name, 'Head Name': r.head_name, 'Phone': r.phone };
      cm.columns.forEach(c => { const v = r.data[c.key]; obj[c.label] = (v && typeof v === 'object') ? (v.driveUrl || v.name) : (v ?? ''); });
      obj['Submitted At'] = r.timestamp;
      return obj;
    });
    exportToExcel(`Collected_${cm.title.replace(/\s+/g,'_')}`, rows);
  });

  document.getElementById('col-exp-pdf').addEventListener('click', () => {
    const headers = ['Sr. No.', 'EMIS', 'School Name', ...cm.columns.map(c => c.label), 'Submitted At'];
    const body = submittedRows.map((r, i) => [
      String(i + 1), r.emis, r.school_name, ...cm.columns.map(c => { const v = r.data[c.key]; return (v && typeof v === 'object') ? (v.driveUrl || v.name) : String(v ?? '-'); }), r.timestamp
    ]);
    exportToPDF(`Collected Data — ${cm.title}`, headers, body, `Collected_${cm.title.replace(/\s+/g,'_')}`);
  });

  document.getElementById('def-exp-wa')?.addEventListener('click', () => {
    const defSchoolObjs = defaulters.map(d => getSchoolById(d.school_id) || { school_name: d.school_name, emis_code: d.emis, head_name: d.head_name, head_phone_whatsapp: d.phone });
    copyDefaultersWhatsApp(cm.title, defSchoolObjs, cm.due_date ? formatDateDMY(cm.due_date) : '');
  });
  document.getElementById('def-exp-excel').addEventListener('click', () => {
    exportToExcel(`Defaulter_List_${cm.title.replace(/\s+/g,'_')}`, defaulters.map((d, i) => ({
      'Sr. No.': i + 1, EMIS: d.emis, School: d.school_name, Head: d.head_name, Phone: d.phone, Status: d.status
    })));
  });

  document.getElementById('def-exp-pdf').addEventListener('click', () => {
    exportToPDF(`Defaulter List — ${cm.title}`, ['Sr. No.', 'EMIS', 'School Name', 'Head Name', 'Phone', 'Status'],
      defaulters.map((d, i) => [String(i + 1), d.emis, d.school_name, d.head_name, d.phone, d.status]), `Defaulter_List`);
  });

  document.getElementById('push-to-schools').addEventListener('click', () => {
    let updated = 0;
    submittedRows.forEach(r => {
      const sch = getSchoolById(r.school_id);
      if (!sch) return;
      sch.custom_fields = sch.custom_fields || {};
      cm.columns.forEach(c => {
        if (r.data[c.key] !== undefined && r.data[c.key] !== '') {
          sch.custom_fields[c.label] = r.data[c.key];
        }
      });
      updated++;
    });
    saveState();
    toast(`Saved collected fields to ${updated} school profile(s)`);
  });

  document.querySelectorAll('[data-del-sub]').forEach(b => {
    b.addEventListener('click', () => {
      const subId = b.dataset.delSub;
      confirmAction('Delete School Response', 'Delete this school submission and attachments? The school will move back to Pending.', async () => {
        await sbRemove('custom_module_submissions', subId);
        state.customSubmissions = state.customSubmissions.filter(x => x.id !== subId);
        saveState();
        renderDataCollection(); updateDataCollectionBadge();
        openDefaulterModal(moduleId);
        toast('School response deleted');
      });
    });
  });
}

function openFillCustomModuleModal(moduleId) {
  const cm = state.customModules.find(m => m.id === moduleId);
  const existing = state.customSubmissions.find(s => s.module_id === cm.id && s.school_id === session.school_id);
  const data = existing ? existing.data : {};
  const filePayloads = {};

  const isNilInit = !!data._is_nil;
  const nilGateHtml = cm.allow_nil ? `
    <div class="p-3 rounded-xl bg-amber-50 border border-amber-200 space-y-2">
      <div class="font-bold text-amber-950">${escapeHtml(cm.nil_question || 'Does this requirement apply to your school?')}</div>
      <div class="flex flex-wrap gap-4">
        <label class="inline-flex items-center gap-1.5 font-semibold cursor-pointer"><input type="radio" name="cm-nil-choice" value="applicable" ${!isNilInit?'checked':''} /> Yes — Fill Data</label>
        <label class="inline-flex items-center gap-1.5 font-semibold text-rose-700 cursor-pointer"><input type="radio" name="cm-nil-choice" value="nil" ${isNilInit?'checked':''} /> Nil / Not Applicable (Submit Nil Report)</label>
      </div>
    </div>
  ` : '';

  const inputsHtml = cm.columns.map(c => {
    const val = data[c.key] ?? '';
    const isReq = c.required !== false;
    const reqStar = isReq ? ' <span class="text-rose-600">*</span>' : '';
    const condAttrs = c.show_if_key ? `data-cond-key="${escapeHtml(c.show_if_key)}" data-cond-val="${escapeHtml(c.show_if_val || 'Yes')}"` : '';
    if (c.type === 'yesno') {
      return `<div class="cm-field-wrap" data-wrap-key="${c.key}" ${condAttrs}><label class="block font-semibold text-slate-600 mb-1">${escapeHtml(c.label)}${reqStar}</label><select data-cm-key="${c.key}" data-orig-req="${isReq?'1':'0'}" class="w-full px-3 py-2 border border-slate-300 rounded-lg"><option value="Yes" ${val==='Yes'?'selected':''}>Yes</option><option value="No" ${val==='No'?'selected':''}>No</option></select></div>`;
    }
    if (c.type === 'dropdown') {
      const opts = String(c.options || '').split(',').map(x => x.trim()).filter(Boolean);
      return `<div class="cm-field-wrap" data-wrap-key="${c.key}" ${condAttrs}><label class="block font-semibold text-slate-600 mb-1">${escapeHtml(c.label)}${reqStar}</label><select data-cm-key="${c.key}" data-orig-req="${isReq?'1':'0'}" ${isReq?'required':''} class="w-full px-3 py-2 border border-slate-300 rounded-lg"><option value="">-- Select --</option>${opts.map(o => `<option value="${escapeHtml(o)}" ${String(val)===o?'selected':''}>${escapeHtml(o)}</option>`).join('')}</select></div>`;
    }
    if (c.type === 'multiselect') {
      const opts = String(c.options || '').split(',').map(x => x.trim()).filter(Boolean);
      const chosen = new Set(Array.isArray(val) ? val : String(val || '').split(',').map(x => x.trim()).filter(Boolean));
      return `<div class="cm-field-wrap" data-wrap-key="${c.key}" ${condAttrs}><label class="block font-semibold text-slate-600 mb-1">${escapeHtml(c.label)}${reqStar}</label><div class="flex flex-wrap gap-2 p-2.5 rounded-lg border border-slate-300 bg-white">${opts.map(o => `<label class="inline-flex items-center gap-1.5 text-xs cursor-pointer"><input type="checkbox" data-cm-ms="${c.key}" value="${escapeHtml(o)}" ${chosen.has(o)?'checked':''} class="accent-emerald-700" /><span>${escapeHtml(o)}</span></label>`).join('')}</div></div>`;
    }
    if (c.type === 'file') {
      const maxMB = Number(c.maxMB || 2);
      if (val && typeof val === 'object') filePayloads[c.key] = { ...val };
      return `<div class="cm-field-wrap" data-wrap-key="${c.key}" ${condAttrs}>
        <label class="block font-semibold text-slate-600 mb-1">${escapeHtml(c.label)}${reqStar} <span class="text-emerald-700">(PDF / JPEG, Max ${maxMB} MB)</span></label>
        <input type="file" accept=".pdf,.jpg,.jpeg,application/pdf,image/jpeg" data-cm-file="${c.key}" data-max-mb="${maxMB}" data-orig-req="${isReq?'1':'0'}" class="w-full p-2 border border-dashed border-emerald-400 rounded-lg bg-emerald-50/40 text-xs" />
        <div id="file-info-${c.key}" class="text-[11px] text-slate-500 mt-1">${val && val.name ? `Current file: ${escapeHtml(val.name)} (${val.sizeKB} KB)` : 'No file selected'}</div>
      </div>`;
    }
    return `<div class="cm-field-wrap" data-wrap-key="${c.key}" ${condAttrs}><label class="block font-semibold text-slate-600 mb-1">${escapeHtml(c.label)}${reqStar}</label><input type="${c.type}" data-cm-key="${c.key}" data-orig-req="${isReq?'1':'0'}" value="${escapeHtml(val)}" ${isReq?'required':''} class="w-full px-3 py-2 border border-slate-300 rounded-lg" /></div>`;
  }).join('');

  const schCur = getSchoolById(session.school_id);
  const linkHead = cm.link_head !== false;
  const headSectionHtml = linkHead ? `
    <div class="p-3 rounded-xl bg-emerald-50/70 border border-emerald-200 space-y-2.5">
      <div class="text-[11px] font-bold uppercase tracking-wider text-emerald-900">Verify / Update Current School Head Info (Syncs to School Profile)</div>
      <div class="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
        <div>
          <label class="block font-semibold text-slate-600 mb-1">Head Name *</label>
          <input id="cm-head-name" required value="${escapeHtml(data._head_name || schCur?.head_name || '')}" class="w-full px-2.5 py-1.5 border border-slate-300 rounded-lg bg-white" />
        </div>
        <div>
          <label class="block font-semibold text-slate-600 mb-1">Phone / WhatsApp *</label>
          <input id="cm-head-phone" required value="${escapeHtml(data._head_phone || schCur?.head_phone_whatsapp || '')}" class="w-full px-2.5 py-1.5 border border-slate-300 rounded-lg bg-white" placeholder="0300-1234567" />
        </div>
        <div>
          <label class="block font-semibold text-slate-600 mb-1">Head Post</label>
          <select id="cm-head-post" class="w-full px-2.5 py-1.5 border border-slate-300 rounded-lg bg-white">
            ${state.customLookups.school_posts.map(p => `<option value="${escapeHtml(p)}" ${(data._head_post || schCur?.school_post)===p?'selected':''}>${escapeHtml(p)}</option>`).join('')}
          </select>
        </div>
      </div>
    </div>` : '';

  openModal(`Submit: ${cm.title}`, `
    <form id="cm-fill-form" class="space-y-4 text-xs">
      ${headSectionHtml}
      ${nilGateHtml}
      <div id="cm-fields-container" class="space-y-3">${inputsHtml}</div>
      <div class="flex justify-end pt-3 border-t border-slate-200">
        <button id="cm-submit-btn" type="submit" class="px-5 py-2 rounded-lg bg-emerald-700 text-white font-semibold">Submit to DEO (SE)</button>
      </div>
    </form>
  `, 'max-w-lg');

  function syncConditionalAndNilVisibility() {
    const nilRadio = document.querySelector('input[name="cm-nil-choice"]:checked');
    const isNil = nilRadio && nilRadio.value === 'nil';
    const box = document.getElementById('cm-fields-container');
    if (box) box.classList.toggle('hidden', !!isNil);

    const vals = {};
    document.querySelectorAll('[data-cm-key]').forEach(el => { vals[el.dataset.cmKey] = el.value; });

    document.querySelectorAll('.cm-field-wrap').forEach(wrap => {
      let visible = !isNil;
      if (visible && wrap.dataset.condKey) {
        const curV = String(vals[wrap.dataset.condKey] ?? '').trim().toLowerCase();
        const reqV = String(wrap.dataset.condVal ?? '').trim().toLowerCase();
        visible = curV === reqV;
      }
      wrap.classList.toggle('hidden', !visible);
      wrap.querySelectorAll('[data-cm-key]').forEach(el => {
        el.required = visible && el.dataset.origReq === '1';
      });
    });
  }
  document.querySelectorAll('input[name="cm-nil-choice"]').forEach(r => r.addEventListener('change', syncConditionalAndNilVisibility));
  document.querySelectorAll('[data-cm-key]').forEach(el => {
    el.addEventListener('change', syncConditionalAndNilVisibility);
    el.addEventListener('input', syncConditionalAndNilVisibility);
  });
  syncConditionalAndNilVisibility();

  document.querySelectorAll('[data-cm-file]').forEach(inp => {
    inp.addEventListener('change', e => {
      const f = e.target.files[0];
      if (!f) return;
      const maxMB = Number(inp.dataset.maxMb || 2);
      const isValidType = ['application/pdf', 'image/jpeg'].includes(f.type) || /\.(pdf|jpe?g)$/i.test(f.name);
      if (!isValidType) {
        inp.value = '';
        return toast('Only PDF or JPEG files are allowed', 'error');
      }
      if (f.size > maxMB * 1024 * 1024) {
        inp.value = '';
        return toast(`File exceeds ${maxMB} MB limit (${(f.size / (1024*1024)).toFixed(2)} MB)`, 'error');
      }
      const reader = new FileReader();
      reader.onload = ev => {
        filePayloads[inp.dataset.cmFile] = {
          name: f.name,
          mime: f.type || 'application/pdf',
          sizeKB: Math.round(f.size / 1024),
          dataUrl: ev.target.result,
          driveUrl: ''
        };
        document.getElementById(`file-info-${inp.dataset.cmFile}`).textContent = `Selected: ${f.name} (${Math.round(f.size/1024)} KB)`;
      };
      reader.readAsDataURL(f);
    });
  });

  document.getElementById('cm-fill-form').addEventListener('submit', async e => {
    e.preventDefault();
    const btn = document.getElementById('cm-submit-btn');
    btn.disabled = true;
    btn.textContent = 'Submitting...';

    const nilRadio = document.querySelector('input[name="cm-nil-choice"]:checked');
    const isNilSubmit = !!(nilRadio && nilRadio.value === 'nil');
    const payload = isNilSubmit ? { _is_nil: true, _nil_status: 'Nil / Not Applicable' } : {};
    if (!isNilSubmit) {
      document.querySelectorAll('.cm-field-wrap:not(.hidden) [data-cm-key]').forEach(el => { payload[el.dataset.cmKey] = el.value; });
      cm.columns.filter(col => col.type === 'multiselect').forEach(col => {
        const wrap = document.querySelector(`.cm-field-wrap[data-wrap-key="${col.key}"]`);
        if (wrap && wrap.classList.contains('hidden')) return;
        const vals = Array.from(wrap.querySelectorAll(`[data-cm-ms="${col.key}"]:checked`)).map(cb => cb.value);
        payload[col.key] = vals.join(', ');
      });
    }

    for (const c of (isNilSubmit ? [] : cm.columns.filter(col => col.type === 'file'))) {
      const wrap = document.querySelector(`.cm-field-wrap[data-wrap-key="${c.key}"]`);
      if (wrap && wrap.classList.contains('hidden')) continue;
      const fp = filePayloads[c.key];
      if (!fp) {
        if (c.required === false) continue;
        btn.disabled = false;
        btn.textContent = 'Submit to DEO (SE)';
        return toast(`Please upload file for "${c.label}"`, 'error');
      }
      // If Google Drive Apps Script Web App URL is configured, upload directly to Google Drive!
      const rawDriveUrl = (c.driveWebhookUrl && c.driveWebhookUrl.endsWith('/exec')) ? c.driveWebhookUrl : ((state.settings.driveWebhookUrl && state.settings.driveWebhookUrl.endsWith('/exec')) ? state.settings.driveWebhookUrl : "https://script.google.com/macros/s/AKfycbyZXAb2oNPVNL_r6-JSbfk-foWgUUdxW-4-qAKRgdbxUnhfRuKj5W3AYe6vhk04OOuK/exec");
      const driveUrlSetting = rawDriveUrl;
      if (driveUrlSetting && fp.dataUrl && !fp.driveUrl) {
        const sch = getSchoolById(session.school_id);
        const driveBody = JSON.stringify({
          emis_code: sch?.emis_code || '00000000',
          school_name: sch?.school_name || 'School',
          module_title: cm.title,
          filename: `${sch?.emis_code || 'school'}_${fp.name}`,
          mimeType: fp.mime,
          base64: fp.dataUrl.split(',')[1]
        });
        try {
          const resp = await fetch(driveUrlSetting, {
            method: 'POST',
            headers: { 'Content-Type': 'text/plain;charset=utf-8' },
            body: driveBody
          });
          const resText = await resp.text();
          const resJson = JSON.parse(resText);
          if (resJson && resJson.fileUrl) {
            fp.driveUrl = resJson.fileUrl;
            delete fp.dataUrl;
          } else if (resJson && resJson.error) {
            toast('Drive error: ' + resJson.error, 'error');
          }
        } catch (err) {
          // Google Apps Script 302 redirect can block CORS response reading; fallback to no-cors so file still saves to Drive
          try {
            await fetch(driveUrlSetting, {
              method: 'POST',
              mode: 'no-cors',
              headers: { 'Content-Type': 'text/plain;charset=utf-8' },
              body: driveBody
            });
            fp.driveUrl = 'Saved to Google Drive';
            delete fp.dataUrl;
            toast('File sent to Google Drive', 'success');
          } catch (err2) {
            toast('Drive blocked by browser/Apps Script access. Ensure Deploy -> Who has access = Anyone. Saved locally.', 'error');
          }
        }
      }
      payload[c.key] = fp;
    }

    if (linkHead && schCur) {
      const hName = document.getElementById('cm-head-name').value.trim();
      const hPhone = document.getElementById('cm-head-phone').value.trim();
      const hPost = document.getElementById('cm-head-post').value;
      payload._head_name = hName;
      payload._head_phone = hPhone;
      payload._head_post = hPost;
      schCur.head_name = hName;
      schCur.head_phone_whatsapp = hPhone;
      schCur.school_post = hPost;
      await sbWrite('schools', { id: schCur.id, emis_code: schCur.emis_code, head_name: hName, head_phone_whatsapp: hPhone, school_post: hPost });
      await syncHeadToStaffDirectory(schCur.id, hName, hPhone, hPost);
    }
    const nowStr = new Date().toLocaleString();
    const subId = existing ? existing.id : (crypto.randomUUID ? crypto.randomUUID() : ('sub-' + Date.now()));
    if (existing) {
      existing.data = payload;
      existing.submitted_at = nowStr;
    } else {
      state.customSubmissions.push({ id: subId, module_id: cm.id, school_id: session.school_id, submitted_at: nowStr, data: payload });
    }
    const schObj = getSchoolById(session.school_id);
    await sbWrite('custom_module_submissions', {
      id: subId, module_id: cm.id, school_id: session.school_id,
      emis_code: schObj?.emis_code || '', submission_data: payload
    }, 'module_id,school_id');
    saveState();
    closeModal();
    renderDataCollection(); updateDataCollectionBadge();
    toast('Submitted successfully with timestamp');
  });
}

// ============================================================================
// 7. SETTINGS MODULE
// ============================================================================
function renderSettings() {
  document.getElementById('main-content').innerHTML = `
    <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
      <div class="glass-surface rounded-xl p-5 shadow-sm space-y-4">
        <h3 class="text-sm font-bold text-slate-900">Supabase Database Connection</h3>
        <p class="text-xs text-slate-500">Enter your Supabase Project URL and Anon Key when deploying live with <code>supabase_schema.sql</code>.</p>
        <div class="space-y-3 text-xs">
          <div>
            <label class="block font-semibold text-slate-600 mb-1">Supabase Project URL</label>
            <input id="set-sb-url" value="${escapeHtml(state.settings.supabaseUrl)}" class="w-full px-3 py-2 border border-slate-300 rounded-lg font-mono" placeholder="https://xyzcompany.supabase.co" />
          </div>
          <div>
            <label class="block font-semibold text-slate-600 mb-1">Supabase Anon Key</label>
            <input id="set-sb-key" value="${escapeHtml(state.settings.supabaseAnonKey)}" class="w-full px-3 py-2 border border-slate-300 rounded-lg font-mono" placeholder="eyJhbGciOi..." />
          </div>
          <div>
            <label class="block font-semibold text-slate-600 mb-1">Active Financial Year</label>
            <input id="set-fy" value="${escapeHtml(state.settings.financialYear)}" class="w-full px-3 py-2 border border-slate-300 rounded-lg" />
          </div>
          <div>
            <label class="block font-semibold text-slate-600 mb-1">Google Drive Web App URL (Optional — Saves Files to Drive Instead of Supabase 500MB)</label>
            <input id="set-drive-url" value="${escapeHtml(state.settings.driveWebhookUrl || '')}" class="w-full px-3 py-2 border border-slate-300 rounded-lg font-mono" placeholder="https://script.google.com/macros/s/.../exec" />
          </div>
          <div class="flex flex-wrap gap-2">
            <button id="set-save-btn" class="px-4 py-2 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white font-semibold">Save Settings</button>
            <button id="set-test-sb" class="px-4 py-2 rounded-lg border border-emerald-700 text-emerald-800 hover:bg-emerald-50 font-semibold">Test Live Connection</button>
            <button id="set-full-backup" class="px-4 py-2 rounded-lg bg-indigo-700 hover:bg-indigo-800 text-white font-semibold">1-Click Full District Backup (Excel)</button>
          </div>
        </div>
      </div>

      <div class="glass-surface rounded-xl p-5 shadow-sm space-y-4">
        <h3 class="text-sm font-bold text-slate-900">Saved Custom Dropdowns &amp; Demo State</h3>
        <div class="text-xs text-slate-600 space-y-1.5">
          <div><strong>School Posts:</strong> ${state.customLookups.school_posts.length} saved</div>
          <div><strong>Staff Designations:</strong> ${state.customLookups.designations.length} saved</div>
          <div><strong>Academic Qualifications:</strong> ${state.customLookups.academic_quals.length} saved</div>
          <div><strong>Subjects:</strong> ${state.customLookups.subjects.length} saved</div>
          <div><strong>Professional Qualifications:</strong> ${state.customLookups.prof_quals.length} saved</div>
        </div>
        <div id="set-db-compare" class="p-3 rounded-lg bg-slate-50 border border-slate-200 text-xs text-slate-700 space-y-1">
          <div><strong>Local Browser Cache:</strong> Schools: ${state.schools.length} | Staff: ${state.staff.length} | Vacancies: ${state.vacancies.length} | Accounts: ${state.accounts.length}</div>
          <div id="set-live-counts" class="text-emerald-800 font-semibold">Checking live Supabase counts...</div>
        </div>
        <div class="pt-2 flex flex-wrap gap-2">
          <button id="set-push-schools" class="px-4 py-2 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-semibold">Push Local Schools</button>
          <button id="set-push-all" class="px-4 py-2 rounded-lg bg-blue-700 hover:bg-blue-800 text-white text-xs font-semibold">Push All Local Data (Staff, Vacancies, Accounts)</button>
          <button id="set-reset-btn" class="px-4 py-2 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 text-xs font-semibold">Reset Demo Data to Default</button>
        </div>
      </div>
    </div>
  `;

  document.getElementById('set-save-btn').addEventListener('click', () => {
    state.settings.supabaseUrl = document.getElementById('set-sb-url').value.trim();
    state.settings.supabaseAnonKey = document.getElementById('set-sb-key').value.trim();
    state.settings.financialYear = document.getElementById('set-fy').value.trim();
    state.settings.driveWebhookUrl = document.getElementById('set-drive-url').value.trim();
    saveState();
    initSupabase();
    toast('Settings saved');
  });

  testSupabaseConnection().then(res => {
    const el = document.getElementById('set-live-counts');
    if (el) el.textContent = res.ok ? ('Live Supabase: ' + res.msg.replace('Connected! ', '')) : ('Supabase Error: ' + res.msg);
  });

  document.getElementById('set-full-backup')?.addEventListener('click', exportFullDistrictBackup);
  document.getElementById('set-test-sb')?.addEventListener('click', async () => {
    const res = await testSupabaseConnection();
    const el = document.getElementById('set-live-counts');
    if (el) el.textContent = res.ok ? ('Live Supabase: ' + res.msg.replace('Connected! ', '')) : ('Supabase Error: ' + res.msg);
    toast(res.msg, res.ok ? 'success' : 'error');
  });

  document.getElementById('set-push-all')?.addEventListener('click', async () => {
    if (!initSupabase()) return toast('Supabase client not ready', 'error');
    const isUuid = v => /^[0-9a-f]{8}-[0-9a-f]{4}-/i.test(String(v || ''));
    const mkId = v => isUuid(v) ? v : (crypto.randomUUID ? crypto.randomUUID() : v);

    // 1. Ensure schools exist & map local school_id -> live UUID
    const schBatch = state.schools.map(rec => ({
      id: mkId(rec.id), emis_code: rec.emis_code, school_name: rec.school_name, school_gender: normalizeGender(rec.school_gender),
      school_post_scale: Math.min(22, Math.max(14, parseInt(String(rec.school_post_scale || '17').replace(/\D/g, ''), 10) || 17)),
      school_post: rec.school_post || 'Headmaster', email_id: rec.email_id || '', head_name: rec.head_name || 'Head',
      head_phone_whatsapp: rec.head_phone_whatsapp || '', ddo_code: rec.ddo_code || '', ddo_code_2: rec.ddo_code_2 || ''
    }));
    const { error: schErr } = await sbClient.from('schools').upsert(schBatch, { onConflict: 'emis_code' });
    if (schErr) return toast('Schools push failed: ' + schErr.message, 'error');

    const { data: liveSch } = await sbClient.from('schools').select('id, emis_code');
    const emisToLiveId = new Map((liveSch || []).map(s => [s.emis_code, s.id]));
    const oldIdToEmis = new Map(state.schools.map(s => [s.id, s.emis_code]));
    const resolveSch = oldId => {
      const emis = oldIdToEmis.get(oldId);
      return { id: emisToLiveId.get(emis) || (isUuid(oldId) ? oldId : null), emis: emis || '' };
    };

    // 2. Push Staff in chunks of 250
    const stfRows = [];
    state.staff.forEach(r => {
      const sch = resolveSch(r.school_id);
      if (!sch.id || !sch.emis) return;
      const grp = ['Teaching','Non-Teaching','STI'].includes(r.group) ? r.group : 'Teaching';
      stfRows.push({
        id: mkId(r.id), personal_no: String(r.personal_no || '').trim() || ('P-' + Math.random().toString(36).slice(2,9)),
        school_id: sch.id, emis_code: sch.emis, staff_group: grp,
        full_name: r.name || 'Staff', parentage: r.parentage || '-', gender: normalizeGender(r.gender),
        designation: r.designation || 'PST', posted_as: r.posted_as || r.designation || 'PST',
        bps: Math.min(22, Math.max(1, Number(r.bps || 14) || 14)),
        academic_qualification: r.academic_qual || 'BA', subject: r.subject || '',
        professional_qualification: r.prof_qual || 'None',
        date_of_birth: r.dob || '1988-01-01',
        employment_type: grp === 'STI' ? 'Contract' : (r.employment_type === 'Contract' ? 'Contract' : 'Regular'),
        cnic_no: normalizeCnic(r.cnic), gp_fund_no: grp === 'STI' ? null : (r.gp_fund_no || null),
        iban: normalizeIbanOrNull(r.iban), cell_no: r.cell_no || '', whatsapp_no: r.whatsapp_no || ''
      });
    });
    const dedupStf = Array.from(new Map(stfRows.map(x => [x.personal_no, x])).values());
    for (let i = 0; i < dedupStf.length; i += 250) {
      const { error } = await sbClient.from('staff').upsert(dedupStf.slice(i, i + 250), { onConflict: 'personal_no' });
      if (error) return toast('Staff push failed: ' + error.message, 'error');
    }

    // 3. Push Vacancies
    const vacRows = [];
    state.vacancies.forEach(v => {
      const sch = resolveSch(v.school_id);
      if (!sch.id || !sch.emis) return;
      vacRows.push({
        id: mkId(v.id), school_id: sch.id, emis_code: sch.emis,
        sanctioned_post_name: v.post_name || 'SST', bps: Number(v.bps || 14),
        sanctioned_count: Math.max(0, Number(v.sanctioned || 0)), working_count: Math.max(0, Number(v.working || 0))
      });
    });
    const dedupVac = Array.from(new Map(vacRows.map(x => [`${x.school_id}__${x.sanctioned_post_name}`, x])).values());
    if (dedupVac.length) {
      const { error } = await sbClient.from('vacancy_positions').upsert(dedupVac, { onConflict: 'school_id,sanctioned_post_name' });
      if (error) return toast('Vacancies push failed: ' + error.message, 'error');
    }

    // 4. Push Accounts
    const accRows = [];
    const oldAccToNewId = new Map();
    state.accounts.forEach(a => {
      const sch = resolveSch(a.school_id);
      if (!sch.id || !sch.emis) return;
      const newAccId = mkId(a.id);
      oldAccToNewId.set(a.id, newAccId);
      accRows.push({
        id: newAccId, school_id: sch.id, emis_code: sch.emis,
        account_type: ['NSB','FTF','Other'].includes(a.type) ? a.type : 'NSB',
        account_title: a.title || 'School Account',
        account_iban: normalizeIbanOrNull(a.iban) || 'PK00NBPA0000000000000000',
        bank_name: a.bank || PAKISTAN_BANKS[0],
        branch_name: a.branch_name || '', branch_code: a.branch_code || '', branch_city: a.branch_city || '',
        opening_date: a.opening_date || null, opening_balance: Number(a.opening || 0),
        financial_year: a.fy || '2026-27'
      });
    });
    if (accRows.length) {
      const { error } = await sbClient.from('school_accounts').upsert(accRows);
      if (error) return toast('Accounts push failed: ' + error.message, 'error');
    }

    isLiveMode = true;
    await syncFromSupabase();
    renderSettings();
    toast(`Pushed Schools (${schBatch.length}), Staff (${dedupStf.length}), Vacancies (${dedupVac.length}), Accounts (${accRows.length}) to Live Supabase!`);
  });

  document.getElementById('set-push-schools')?.addEventListener('click', async () => {
    if (!initSupabase()) return toast('Supabase client not ready', 'error');
    const batch = state.schools.map(rec => ({
      id: /^[0-9a-f]{8}-[0-9a-f]{4}-/i.test(rec.id) ? rec.id : (crypto.randomUUID ? crypto.randomUUID() : rec.id),
      emis_code: rec.emis_code, school_name: rec.school_name, school_gender: normalizeGender(rec.school_gender),
      school_post_scale: Math.min(22, Math.max(14, parseInt(String(rec.school_post_scale || '17').replace(/\D/g, ''), 10) || 17)), school_post: rec.school_post || 'Headmaster',
      email_id: rec.email_id || '', head_name: rec.head_name || 'Head',
      head_phone_whatsapp: rec.head_phone_whatsapp || '', ddo_code: rec.ddo_code || '', ddo_code_2: rec.ddo_code_2 || ''
    }));
    const { error } = await sbClient.from('schools').upsert(batch, { onConflict: 'emis_code' });
    if (error) return toast('Push failed: ' + error.message, 'error');
    isLiveMode = true;
    await syncFromSupabase();
    toast(`Synced ${batch.length} schools to Live Supabase!`);
  });

  document.getElementById('set-reset-btn').addEventListener('click', () => {
    confirmAction('Reset Demo Data', 'Restore all sample schools, staff, accounts, and notices to initial state?', () => {
      state = getInitialState();
      saveState();
      renderSettings();
      toast('Demo data restored');
    });
  });
}

