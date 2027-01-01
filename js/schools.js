// ============================================================================
// 2. SCHOOLS MODULE
// ============================================================================
const SCHOOL_EXPORT_COLS = [
  { label: 'EMIS Code', get: s => s.emis_code },
  { label: 'School Name', get: s => s.school_name },
  { label: 'Gender', get: s => s.school_gender },
  { label: 'Post Scale (BPS)', get: s => s.school_post_scale },
  { label: 'School Post', get: s => s.school_post },
  { label: 'Email ID', get: s => s.email_id },
  { label: 'Head Name', get: s => s.head_name },
  { label: 'Head Phone & WhatsApp', get: s => s.head_phone_whatsapp },
  { label: 'DDO Code 1', get: s => s.ddo_code },
  { label: 'DDO Code 2', get: s => s.ddo_code_2 || '' },
  { label: 'NA No', get: s => s.na_no },
  { label: 'PP No', get: s => s.pp_no },
  { label: 'Land Mutated', get: s => s.land_mutated ? 'Yes' : 'No' },
  { label: 'Total Area (Kanal-Marla)', get: s => `${s.total_kanal}K-${s.total_marla}M` },
  { label: 'Covered Area (Marlas)', get: s => s.covered_area },
  { label: 'Un-Covered Area (Marlas)', get: s => (Number(s.total_kanal)*20 + Number(s.total_marla)) - Number(s.covered_area) },
  { label: 'Total Rooms', get: s => s.total_rooms },
  { label: 'Teaching Classrooms', get: s => s.teaching_classrooms },
  { label: 'Functional Classrooms', get: s => s.functional_classrooms },
  { label: 'Non-Functional Classrooms', get: s => s.non_functional_classrooms },
  { label: 'Classroom Remarks', get: s => s.classroom_remarks },
  { label: 'Total Toilets', get: s => s.total_toilets },
  { label: 'Functional Toilets', get: s => s.functional_toilets },
  { label: 'Non-Functional Toilets', get: s => s.non_functional_toilets },
  { label: 'Toilet Remarks', get: s => s.toilet_remarks },
  { label: 'Drinking Water', get: s => s.drinking_water ? 'Yes' : 'No' },
  { label: 'Boundary Wall', get: s => s.boundary_wall ? 'Yes' : 'No' }
];

let schoolsDeoTab = 'directory';

function renderSchools(searchQuery = '', passFilter = 'All') {
  const all = getVisibleSchools();
  const q = searchQuery.toLowerCase();

  // DEO TAB 2: SCHOOL PORTAL PASSWORDS FRONTEND TABLE
  if (session.role === 'deo' && schoolsDeoTab === 'passwords') {
    const setCount = all.filter(s => s.portal_password && s.portal_password.trim()).length;
    const pendingCount = all.length - setCount;
    const filtered = all.filter(s => {
      const hasP = !!(s.portal_password && s.portal_password.trim());
      if (passFilter === 'Set' && !hasP) return false;
      if (passFilter === 'NotSet' && hasP) return false;
      if (!q) return true;
      return s.emis_code.includes(q) || s.school_name.toLowerCase().includes(q) || (s.head_name || '').toLowerCase().includes(q);
    });

    const pRowsHtml = filtered.map((s, idx) => {
      const hasP = !!(s.portal_password && s.portal_password.trim());
      const updStr = s.portal_password_updated_at ? formatDateDMY(s.portal_password_updated_at.split('T')[0]) : '-';
      return `
        <tr class="hover:bg-slate-50 border-b border-slate-100 text-xs">
          <td class="px-3 py-2.5 font-mono text-slate-500">${idx + 1}</td>
          <td class="px-3 py-2.5 font-mono font-bold text-emerald-800">${escapeHtml(s.emis_code)}</td>
          <td class="px-3 py-2.5 font-semibold text-slate-900">${escapeHtml(s.school_name)}</td>
          <td class="px-3 py-2.5 text-slate-600">${escapeHtml(s.head_name || '-')}<div class="text-[11px] font-mono text-slate-400">${escapeHtml(s.head_phone_whatsapp || '')}</div></td>
          <td class="px-3 py-2.5">
            ${hasP
              ? `<span class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-emerald-50 border border-emerald-200 font-mono font-bold text-emerald-900 text-xs">${escapeHtml(s.portal_password)}</span>`
              : `<span class="px-2 py-0.5 rounded-full bg-amber-100 text-amber-800 text-[10px] font-bold">Not Set Yet</span>`}
          </td>
          <td class="px-3 py-2.5 text-slate-500">${escapeHtml(updStr)}</td>
          <td class="px-3 py-2.5 text-right whitespace-nowrap">
            <button data-deo-set-pass="${s.id}" class="px-2.5 py-1 rounded bg-emerald-50 hover:bg-emerald-100 text-emerald-800 font-semibold mr-1">${hasP ? 'Reset / Edit' : 'Set Password'}</button>
            ${hasP ? `<button data-deo-clr-pass="${s.id}" class="px-2 py-1 rounded bg-rose-50 hover:bg-rose-100 text-rose-700 font-semibold" title="Clear so Head can set a new password on next login">Clear</button>` : ''}
          </td>
        </tr>
      `;
    }).join('');

    document.getElementById('main-content').innerHTML = `
      <div class="space-y-4">
        <div class="flex flex-wrap items-center gap-2">
          <button id="sch-tab-dir" class="px-4 py-2 rounded-lg bg-white/80 hover:bg-white border border-slate-300 text-slate-700 text-xs font-bold">Schools Directory (${all.length})</button>
          <button id="sch-tab-pass" class="px-4 py-2 rounded-lg bg-emerald-700 text-white text-xs font-bold shadow-sm flex items-center gap-1.5"><i data-lucide="key-round" class="w-3.5 h-3.5"></i> School Portal Passwords (${setCount}/${all.length})</button>
        </div>
        <div class="grid grid-cols-3 gap-3">
          <div class="glass-surface rounded-xl p-3.5 shadow-sm">
            <div class="text-[11px] font-semibold text-slate-500 uppercase">Total Schools</div>
            <div class="text-xl font-extrabold text-slate-900 mt-1">${all.length}</div>
          </div>
          <div class="glass-surface rounded-xl p-3.5 shadow-sm">
            <div class="text-[11px] font-semibold text-emerald-700 uppercase">Passwords Set</div>
            <div class="text-xl font-extrabold text-emerald-700 mt-1">${setCount}</div>
          </div>
          <div class="glass-surface rounded-xl p-3.5 shadow-sm">
            <div class="text-[11px] font-semibold text-amber-700 uppercase">Not Set Yet</div>
            <div class="text-xl font-extrabold text-amber-700 mt-1">${pendingCount}</div>
          </div>
        </div>
        <div class="glass-surface rounded-xl shadow-sm overflow-hidden">
          <div class="p-4 border-b border-slate-200 flex flex-wrap items-center justify-between gap-3">
            <div class="flex flex-wrap items-center gap-2 flex-1">
              <input id="sch-pass-search" value="${escapeHtml(searchQuery)}" placeholder="Search EMIS, School Name, Head..." class="w-full max-w-xs px-3 py-2 border border-slate-300 rounded-lg text-xs outline-none focus:ring-2 focus:ring-emerald-600" />
              <select id="sch-pass-filter" class="px-3 py-2 border border-slate-300 rounded-lg text-xs bg-white font-semibold">
                <option value="All" ${passFilter==='All'?'selected':''}>All Schools (${all.length})</option>
                <option value="Set" ${passFilter==='Set'?'selected':''}>Password Set (${setCount})</option>
                <option value="NotSet" ${passFilter==='NotSet'?'selected':''}>Not Set Yet (${pendingCount})</option>
              </select>
            </div>
            <div class="flex flex-wrap items-center gap-2">
              <button id="sch-pass-excel" class="px-3 py-2 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-semibold flex items-center gap-1.5"><i data-lucide="file-spreadsheet" class="w-3.5 h-3.5"></i> Passwords Excel</button>
              <button id="sch-pass-pdf" class="px-3 py-2 rounded-lg bg-slate-800 hover:bg-slate-900 text-white text-xs font-semibold flex items-center gap-1.5"><i data-lucide="file-text" class="w-3.5 h-3.5"></i> Passwords PDF</button>
            </div>
          </div>
          <div class="overflow-x-auto">
            <table class="w-full text-left border-collapse">
              <thead class="bg-slate-50 border-b border-slate-200 text-[11px] font-bold text-slate-600 uppercase">
                <tr>
                  <th class="px-3 py-2.5">Sr.</th>
                  <th class="px-3 py-2.5">EMIS (Username)</th>
                  <th class="px-3 py-2.5">School Name</th>
                  <th class="px-3 py-2.5">Head &amp; Phone</th>
                  <th class="px-3 py-2.5">Portal Password</th>
                  <th class="px-3 py-2.5">Updated</th>
                  <th class="px-3 py-2.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody>${pRowsHtml || '<tr><td colspan="7" class="p-6 text-center text-xs text-slate-400">No matching schools found.</td></tr>'}</tbody>
            </table>
          </div>
        </div>
      </div>
    `;

    document.getElementById('sch-tab-dir').addEventListener('click', () => { schoolsDeoTab = 'directory'; renderSchools(''); });
    document.getElementById('sch-pass-search').addEventListener('input', e => {
      const val = e.target.value, pos = e.target.selectionStart;
      renderSchools(val, document.getElementById('sch-pass-filter').value);
      const inp = document.getElementById('sch-pass-search');
      if (inp) { inp.focus(); inp.setSelectionRange(pos, pos); }
    });
    document.getElementById('sch-pass-filter').addEventListener('change', e => renderSchools(document.getElementById('sch-pass-search').value, e.target.value));
    document.getElementById('sch-pass-excel').addEventListener('click', () => {
      exportToExcel('School_Portal_Passwords_DEA_Muzaffargarh', filtered.map(s => ({
        'EMIS Code (Username)': s.emis_code,
        'School Name': s.school_name,
        'Head Name': s.head_name || '',
        'Head Phone': s.head_phone_whatsapp || '',
        'Portal Password': s.portal_password || 'Not Set Yet',
        'Last Updated': s.portal_password_updated_at ? formatDateDMY(s.portal_password_updated_at.split('T')[0]) : '-'
      })));
    });
    document.getElementById('sch-pass-pdf').addEventListener('click', () => {
      exportToPDF('School Portal Passwords Directory', ['EMIS', 'School Name', 'Head Name', 'Phone', 'Portal Password', 'Updated'],
        filtered.map(s => [s.emis_code, s.school_name, s.head_name || '-', s.head_phone_whatsapp || '-', s.portal_password || 'Not Set Yet', s.portal_password_updated_at ? formatDateDMY(s.portal_password_updated_at.split('T')[0]) : '-']),
        'School_Portal_Passwords_DEA_Muzaffargarh');
    });
    document.querySelectorAll('[data-deo-set-pass]').forEach(b => b.addEventListener('click', () => {
      const sch = getSchoolById(b.dataset.deoSetPass);
      if (!sch) return;
      openModal(`Set / Reset Password — ${sch.school_name}`, `
        <form id="deo-set-pass-form" class="space-y-3 text-xs">
          <div class="p-3 rounded-xl bg-slate-50 border border-slate-200">
            <div><strong>School:</strong> ${escapeHtml(sch.school_name)}</div>
            <div><strong>Username (EMIS):</strong> <span class="font-mono font-bold">${escapeHtml(sch.emis_code)}</span></div>
            <div><strong>Current Password:</strong> <span class="font-mono font-bold text-emerald-800">${escapeHtml(sch.portal_password || 'Not Set Yet')}</span></div>
          </div>
          <div>
            <label class="block font-semibold text-slate-600 mb-1">New Password (min 4 characters) *</label>
            <input id="deo-new-pass" type="text" required minlength="4" value="${escapeHtml(sch.portal_password || '')}" placeholder="Enter new password for this school" class="w-full px-3 py-2 border border-slate-300 rounded-lg font-mono text-sm" />
          </div>
          <div class="flex justify-end gap-2 pt-3 border-t border-slate-200">
            <button type="button" id="deo-pass-cancel" class="px-4 py-2 rounded-lg border border-slate-300 text-slate-700 font-semibold">Cancel</button>
            <button type="submit" class="px-4 py-2 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white font-semibold">Save Password</button>
          </div>
        </form>
      `, 'max-w-md');
      document.getElementById('deo-pass-cancel').addEventListener('click', closeModal);
      document.getElementById('deo-set-pass-form').addEventListener('submit', async e => {
        e.preventDefault();
        const np = document.getElementById('deo-new-pass').value.trim();
        if (np.length < 4) return toast('Password must be at least 4 characters', 'error');
        await saveSchoolPortalPassword(sch.id, sch.emis_code, np);
        closeModal();
        renderSchools(searchQuery, passFilter);
        toast(`Password updated for ${sch.emis_code}`);
      });
    }));
    document.querySelectorAll('[data-deo-clr-pass]').forEach(b => b.addEventListener('click', () => {
      const sch = getSchoolById(b.dataset.deoClrPass);
      if (!sch) return;
      confirmAction('Clear School Password', `Clear password for ${sch.school_name} (${sch.emis_code})? The Head Teacher will be asked to create a new password on next login.`, async () => {
        await saveSchoolPortalPassword(sch.id, sch.emis_code, '');
        renderSchools(searchQuery, passFilter);
        toast(`Password cleared for ${sch.emis_code}`);
      });
    }));
    lucide.createIcons();
    return;
  }
  const list = all.filter(s =>
    s.emis_code.includes(q) || s.school_name.toLowerCase().includes(q) || s.head_name.toLowerCase().includes(q) || (s.ddo_code || '').toLowerCase().includes(q)
  );

  const rowsHtml = list.map(s => {
    const totalMarlas = (Number(s.total_kanal) * 20) + Number(s.total_marla);
    const uncovered = totalMarlas - Number(s.covered_area);
    return `
      <tr class="hover:bg-slate-50 border-b border-slate-100 text-xs">
        <td class="px-3 py-2.5 font-mono font-bold text-emerald-800">${escapeHtml(s.emis_code)}</td>
        <td class="px-3 py-2.5 font-semibold text-slate-900">${escapeHtml(s.school_name)}</td>
        <td class="px-3 py-2.5">${escapeHtml(s.school_gender)}</td>
        <td class="px-3 py-2.5">${escapeHtml(s.school_post)} (BPS-${s.school_post_scale})</td>
        <td class="px-3 py-2.5">${escapeHtml(s.head_name)}<div class="text-[11px] text-slate-500 flex items-center">${escapeHtml(s.head_phone_whatsapp)}${renderWaIconBtn(s.head_phone_whatsapp, `Assalam-o-Alaikum ${s.head_name || 'Head'} Sb, (${s.school_name}, EMIS ${s.emis_code}) — Message from Office of DEO (SE) Muzaffargarh.`, 'Message School Head on WhatsApp')}</div>${session.role === 'deo' ? `<div class="text-[10px] text-slate-500 mt-0.5">Last Login: <strong class="text-slate-700">${escapeHtml(typeof formatPktDateTime === 'function' ? formatPktDateTime(s.last_login_at) : (s.last_login_at || 'Never'))}</strong>${s.last_login_device ? ' • ' + escapeHtml(s.last_login_device) : ''}${s.login_count ? ' (' + s.login_count + 'x)' : ''}</div>` : ''}</td>
        <td class="px-3 py-2.5 font-mono">${escapeHtml(s.ddo_code)}${s.ddo_code_2 ? `<div class="text-[11px] text-slate-500">${escapeHtml(s.ddo_code_2)}</div>` : ''}</td>
        <td class="px-3 py-2.5">${s.total_kanal}K-${s.total_marla}M<div class="text-[11px] text-slate-500">Uncov: ${uncovered}M</div></td>
        <td class="px-3 py-2.5">Func: ${s.functional_classrooms} / Non: ${s.non_functional_classrooms}</td>
        <td class="px-3 py-2.5">
          <span class="px-1.5 py-0.5 rounded text-[10px] font-semibold ${s.drinking_water ? 'bg-emerald-100 text-emerald-800' : 'bg-rose-100 text-rose-700'}">Water: ${s.drinking_water ? 'Yes' : 'No'}</span>
          <span class="px-1.5 py-0.5 rounded text-[10px] font-semibold ${s.boundary_wall ? 'bg-emerald-100 text-emerald-800' : 'bg-rose-100 text-rose-700'}">Wall: ${s.boundary_wall ? 'Yes' : 'No'}</span>
        </td>
        <td class="px-3 py-2.5 text-right whitespace-nowrap">
          ${session.role === 'deo' ? `<button type="button" onclick="startDeoPreviewAsSchool('${s.id}')" class="px-2 py-1 rounded bg-amber-50 hover:bg-amber-500 text-amber-900 hover:text-white border border-amber-300 font-bold mr-1 transition" title="Open this school's Head Portal view without password">Preview as Head</button>` : ''}
          <button type="button" onclick="openSchool360Modal('${s.id}')" class="px-2 py-1 rounded bg-emerald-50 hover:bg-emerald-600 text-emerald-800 hover:text-white border border-emerald-200 font-bold mr-1 transition" title="Open School 360° Executive Profile Sheet">360°</button>
          <button data-edit-school="${s.id}" class="px-2 py-1 rounded bg-slate-100 hover:bg-emerald-100 text-slate-700 hover:text-emerald-800 font-semibold mr-1">Edit</button>
          ${session.role === 'deo' ? `<button data-del-school="${s.id}" class="px-2 py-1 rounded bg-rose-50 hover:bg-rose-100 text-rose-700 font-semibold">Delete</button>` : ''}
        </td>
      </tr>
    `;
  }).join('');

  const setPassCount = all.filter(s => s.portal_password && s.portal_password.trim()).length;
  document.getElementById('main-content').innerHTML = `
    <div class="space-y-4">
      ${session.role === 'deo' ? `
        <div class="flex flex-wrap items-center gap-2">
          <button id="sch-tab-dir" class="px-4 py-2 rounded-lg bg-emerald-700 text-white text-xs font-bold shadow-sm">Schools Directory (${all.length})</button>
          <button id="sch-tab-pass" class="px-4 py-2 rounded-lg bg-white/80 hover:bg-white border border-slate-300 text-slate-700 text-xs font-bold flex items-center gap-1.5"><i data-lucide="key-round" class="w-3.5 h-3.5"></i> School Portal Passwords (${setPassCount}/${all.length})</button>
        </div>
      ` : ''}
    <div class="glass-surface rounded-xl shadow-sm overflow-hidden">
      <div class="p-4 border-b border-slate-200 flex flex-wrap items-center justify-between gap-3">
        <div class="flex items-center gap-2 flex-1 min-w-[220px]">
          <input id="sch-search" value="${escapeHtml(searchQuery)}" placeholder="Search by EMIS, School Name, Head, DDO..." class="w-full max-w-sm px-3 py-2 border border-slate-300 rounded-lg text-xs focus:ring-2 focus:ring-emerald-600 outline-none" />
        </div>
        <div class="flex flex-wrap items-center gap-2">
          <button id="sch-template-btn" class="px-3 py-2 rounded-lg border border-emerald-600 text-emerald-700 hover:bg-emerald-50 text-xs font-semibold flex items-center gap-1.5"><i data-lucide="download" class="w-3.5 h-3.5"></i> Excel Template</button>
          <button id="sch-import-btn" class="px-3 py-2 rounded-lg border border-emerald-600 text-emerald-700 hover:bg-emerald-50 text-xs font-semibold flex items-center gap-1.5"><i data-lucide="upload" class="w-3.5 h-3.5"></i> Import Excel</button>
          <button id="sch-custom-export" class="px-3 py-2 rounded-lg border border-slate-300 hover:bg-slate-50 text-xs font-semibold text-slate-700 flex items-center gap-1.5">
            <i data-lucide="sliders" class="w-3.5 h-3.5"></i> Custom Export
          </button>
          <button id="sch-exp-excel" class="px-3 py-2 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-semibold flex items-center gap-1.5">
            <i data-lucide="file-spreadsheet" class="w-3.5 h-3.5"></i> Excel
          </button>
          <button id="sch-exp-pdf" class="px-3 py-2 rounded-lg bg-slate-800 hover:bg-slate-900 text-white text-xs font-semibold flex items-center gap-1.5">
            <i data-lucide="file-text" class="w-3.5 h-3.5"></i> PDF
          </button>
          ${session.role === 'deo' ? `<button id="sch-add-btn" class="px-3 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold">+ Add School</button>` : ''}
        </div>
      </div>
      <div class="overflow-x-auto">
        <table class="w-full text-left border-collapse">
          <thead class="bg-slate-50 border-b border-slate-200 text-[11px] font-bold text-slate-600 uppercase">
            <tr>
              <th class="px-3 py-2.5">EMIS Code</th>
              <th class="px-3 py-2.5">School Name</th>
              <th class="px-3 py-2.5">Gender</th>
              <th class="px-3 py-2.5">Post &amp; BPS</th>
              <th class="px-3 py-2.5">Head &amp; WhatsApp</th>
              <th class="px-3 py-2.5">DDO</th>
              <th class="px-3 py-2.5">Area</th>
              <th class="px-3 py-2.5">Classrooms</th>
              <th class="px-3 py-2.5">Facilities</th>
              <th class="px-3 py-2.5 text-right">Actions</th>
            </tr>
          </thead>
          <tbody>${rowsHtml || '<tr><td colspan="10" class="p-6 text-center text-xs text-slate-400">No schools found.</td></tr>'}</tbody>
        </table>
      </div>
    </div>
    </div>
  `;

  document.getElementById('sch-tab-pass')?.addEventListener('click', () => { schoolsDeoTab = 'passwords'; renderSchools(''); });
  document.getElementById('sch-search').addEventListener('input', e => {
    const pos = e.target.selectionStart;
    renderSchools(e.target.value);
    const inp = document.getElementById('sch-search');
    if (inp) { inp.focus(); inp.setSelectionRange(pos, pos); }
    lucide.createIcons();
  });
  document.getElementById('sch-add-btn')?.addEventListener('click', () => openSchoolModal(null));
  document.getElementById('sch-template-btn')?.addEventListener('click', downloadSchoolsTemplate);
  document.getElementById('sch-import-btn')?.addEventListener('click', () => openImportModal('Schools', async rows => {
    let added = 0;
    const sbBatch = [];
    rows.forEach(r => {
      const emis = String(r['EMIS Code'] || r.emis_code || '').trim();
      if (!/^\d{8}$/.test(emis)) return;
      const existingSch = state.schools.find(x => x.emis_code === emis);
      const rec = {
        id: existingSch ? existingSch.id : (crypto.randomUUID ? crypto.randomUUID() : ('sch-' + Date.now() + Math.random())),
        emis_code: emis,
        school_name: String(r['School Name'] || r.school_name || 'School ' + emis),
        school_gender: normalizeGender(r['Gender'] || r.school_gender),
        school_post_scale: Math.min(22, Math.max(14, parseInt(String(r['Post Scale (BPS)'] || r.school_post_scale || '17').replace(/\D/g, ''), 10) || 17)),
        school_post: r['School Post'] || r.school_post || 'Headmaster',
        email_id: r['Email ID'] || r.email_id || '',
        head_name: r['Head Name'] || r.head_name || 'Head',
        head_phone_whatsapp: r['Head Phone & WhatsApp'] || r.head_phone_whatsapp || '',
        ddo_code: r['DDO Code'] || r['DDO Code 1'] || r.ddo_code || '',
        ddo_code_2: r['DDO Code 2'] || r.ddo_code_2 || '',
        na_no: r['NA No'] || r.na_no || '',
        pp_no: r['PP No'] || r.pp_no || '',
        land_mutated: String(r['Land Mutated'] || 'Yes').toLowerCase() === 'yes',
        total_kanal: Number(r['Total Kanal'] || r.total_kanal || 0),
        total_marla: Number(r['Total Marla'] || r.total_marla || 0),
        covered_area: Number(r['Covered Area (Marlas)'] || r.covered_area || 0),
        total_rooms: Number(r['Total Rooms'] || r.total_rooms || 0),
        teaching_classrooms: Number(r['Teaching Classrooms'] || r.teaching_classrooms || 0),
        functional_classrooms: Number(r['Functional Classrooms'] || r.functional_classrooms || 0),
        non_functional_classrooms: Number(r['Non-Functional Classrooms'] || r.non_functional_classrooms || 0),
        classroom_remarks: r['Classroom Remarks'] || '',
        total_toilets: Number(r['Total Toilets'] || 0),
        functional_toilets: Number(r['Functional Toilets'] || 0),
        non_functional_toilets: Number(r['Non-Functional Toilets'] || 0),
        toilet_remarks: r['Toilet Remarks'] || '',
        drinking_water: String(r['Drinking Water'] || 'Yes').toLowerCase() === 'yes',
        boundary_wall: String(r['Boundary Wall'] || 'Yes').toLowerCase() === 'yes'
      };
      const idx = state.schools.findIndex(x => x.emis_code === emis);
      if (idx >= 0) { state.schools[idx] = rec; } else { state.schools.push(rec); }
      sbBatch.push({
        id: rec.id, emis_code: rec.emis_code, school_name: rec.school_name, school_gender: rec.school_gender,
        school_post_scale: rec.school_post_scale, school_post: rec.school_post, email_id: rec.email_id,
        head_name: rec.head_name, head_phone_whatsapp: rec.head_phone_whatsapp, ddo_code: rec.ddo_code, ddo_code_2: rec.ddo_code_2,
        na_no: rec.na_no, pp_no: rec.pp_no, land_mutated: rec.land_mutated,
        total_area_kanal: rec.total_kanal, total_area_marla: rec.total_marla, covered_area_marlas: rec.covered_area,
        total_rooms: rec.total_rooms, teaching_classrooms: rec.teaching_classrooms,
        functional_classrooms: rec.functional_classrooms, non_functional_classrooms: rec.non_functional_classrooms,
        classroom_remarks: rec.classroom_remarks, total_toilets: rec.total_toilets,
        functional_toilets: rec.functional_toilets, non_functional_toilets: rec.non_functional_toilets,
        toilet_remarks: rec.toilet_remarks, drinking_water_available: rec.drinking_water, boundary_wall_available: rec.boundary_wall
      });
      added++;
    });

    if (isLiveMode && sbClient && sbBatch.length) {
      const { error } = await sbClient.from('schools').upsert(sbBatch, { onConflict: 'emis_code' });
      if (error) {
        toast('Supabase import error: ' + error.message, 'error');
      } else {
        await syncFromSupabase();
        toast(`Imported & synced ${added} school(s) to Live Supabase`);
      }
    } else {
      toast(`Imported ${added} school(s) locally`);
    }
    saveState();
    renderSchools();
    lucide.createIcons();
  }));
  document.getElementById('sch-exp-excel').addEventListener('click', () => {
    const mapped = list.map(s => Object.fromEntries(SCHOOL_EXPORT_COLS.map(c => [c.label, c.get(s)])));
    exportToExcel('Schools_DEA_Muzaffargarh', mapped);
  });
  document.getElementById('sch-exp-pdf').addEventListener('click', () => {
    const cols = SCHOOL_EXPORT_COLS.slice(0, 10);
    exportToPDF('Schools Directory', cols.map(c => c.label), list.map(s => cols.map(c => String(c.get(s) ?? ''))), 'Schools_DEA_Muzaffargarh');
  });
  document.getElementById('sch-custom-export').addEventListener('click', () => {
    openCustomExportModal('Schools Directory', SCHOOL_EXPORT_COLS, () => list, 'Schools_Custom_Export');
  });
  document.querySelectorAll('[data-edit-school]').forEach(b => b.addEventListener('click', () => openSchoolModal(b.dataset.editSchool)));
  document.querySelectorAll('[data-del-school]').forEach(b => b.addEventListener('click', () => {
    const sch = getSchoolById(b.dataset.delSchool);
    confirmAction('Delete School', `Delete ${sch.school_name} (${sch.emis_code})?`, () => {
      sbRemove('schools', sch.id);
      state.schools = state.schools.filter(x => x.id !== sch.id);
      saveState();
      renderSchools();
      lucide.createIcons();
      toast('School deleted');
    });
  }));
}

function openSchoolModal(schoolId) {
  const s = schoolId ? getSchoolById(schoolId) : {
    emis_code: '', school_name: '', school_gender: 'Male', school_post_scale: 17, school_post: 'Headmaster',
    email_id: '', head_name: '', head_phone_whatsapp: '', ddo_code: '', ddo_code_2: '', na_no: '', pp_no: '',
    land_mutated: true, total_kanal: 0, total_marla: 0, covered_area: 0,
    total_rooms: 0, teaching_classrooms: 0, functional_classrooms: 0, non_functional_classrooms: 0, classroom_remarks: '',
    total_toilets: 0, functional_toilets: 0, non_functional_toilets: 0, toilet_remarks: '',
    drinking_water: true, boundary_wall: true
  };

  const postOpts = state.customLookups.school_posts.map(p => `<option value="${escapeHtml(p)}" ${s.school_post === p ? 'selected' : ''}>${escapeHtml(p)}</option>`).join('');
  const bpsOpts = Array.from({length: 9}, (_, i) => i + 14).map(b => `<option value="${b}" ${Number(s.school_post_scale) === b ? 'selected' : ''}>BPS-${b}</option>`).join('');

  openModal(schoolId ? `Edit School — ${s.school_name}` : 'Add New School', `
    <form id="school-form" class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 text-xs">
      <div>
        <label class="block font-semibold text-slate-600 mb-1">EMIS Code (8 Digits Unique) *</label>
        <input id="sf-emis" required pattern="\\d{8}" maxlength="8" value="${escapeHtml(s.emis_code)}" ${schoolId && session.role !== 'deo' ? 'readonly class="w-full px-3 py-2 border rounded-lg bg-slate-100"' : 'class="w-full px-3 py-2 border border-slate-300 rounded-lg"'} placeholder="32340015" />
      </div>
      <div class="sm:col-span-2">
        <label class="block font-semibold text-slate-600 mb-1">School Name *</label>
        <input id="sf-name" required value="${escapeHtml(s.school_name)}" class="w-full px-3 py-2 border border-slate-300 rounded-lg" />
      </div>
      <div>
        <label class="block font-semibold text-slate-600 mb-1">School Gender</label>
        <select id="sf-gender" class="w-full px-3 py-2 border border-slate-300 rounded-lg">
          <option value="Male" ${(s.school_gender==='Male'||s.school_gender==='Boys'||!s.school_gender)?'selected':''}>Male</option>
          <option value="Female" ${(s.school_gender==='Female'||s.school_gender==='Girls')?'selected':''}>Female</option>
        </select>
      </div>
      <div>
        <label class="block font-semibold text-slate-600 mb-1">School Post Scale (BPS 14–22)</label>
        <select id="sf-bps" class="w-full px-3 py-2 border border-slate-300 rounded-lg">${bpsOpts}</select>
      </div>
      <div>
        <label class="block font-semibold text-slate-600 mb-1">School Post</label>
        <select id="sf-post" class="w-full px-3 py-2 border border-slate-300 rounded-lg">
          ${postOpts}
          <option value="__OTHER__">+ Other (Enter &amp; Save)</option>
        </select>
        <input id="sf-post-other" class="hidden mt-1.5 w-full px-3 py-2 border border-emerald-400 rounded-lg" placeholder="Enter custom post & save..." />
      </div>
      <div>
        <label class="block font-semibold text-slate-600 mb-1">Email ID</label>
        <input id="sf-email" type="email" value="${escapeHtml(s.email_id)}" class="w-full px-3 py-2 border border-slate-300 rounded-lg" />
      </div>
      <div>
        <label class="block font-semibold text-slate-600 mb-1">Head Name *</label>
        <input id="sf-head" required value="${escapeHtml(s.head_name)}" class="w-full px-3 py-2 border border-slate-300 rounded-lg" />
      </div>
      <div>
        <label class="block font-semibold text-slate-600 mb-1">Head Phone &amp; WhatsApp</label>
        <input id="sf-phone" value="${escapeHtml(s.head_phone_whatsapp)}" class="w-full px-3 py-2 border border-slate-300 rounded-lg" placeholder="0300-1234567" />
      </div>
      <div>
        <label class="block font-semibold text-slate-600 mb-1">DDO Code 1</label>
        <input id="sf-ddo" value="${escapeHtml(s.ddo_code)}" class="w-full px-3 py-2 border border-slate-300 rounded-lg" />
      </div>
      <div>
        <label class="block font-semibold text-slate-600 mb-1">DDO Code 2 (Optional)</label>
        <input id="sf-ddo2" value="${escapeHtml(s.ddo_code_2 || '')}" class="w-full px-3 py-2 border border-slate-300 rounded-lg" />
      </div>
      <div>
        <label class="block font-semibold text-slate-600 mb-1">NA No</label>
        <input id="sf-na" value="${escapeHtml(s.na_no)}" class="w-full px-3 py-2 border border-slate-300 rounded-lg" placeholder="NA-176" />
      </div>
      <div>
        <label class="block font-semibold text-slate-600 mb-1">PP No</label>
        <input id="sf-pp" value="${escapeHtml(s.pp_no)}" class="w-full px-3 py-2 border border-slate-300 rounded-lg" placeholder="PP-270" />
      </div>
      <div>
        <label class="block font-semibold text-slate-600 mb-1">Land Mutated?</label>
        <select id="sf-mutated" class="w-full px-3 py-2 border border-slate-300 rounded-lg">
          <option value="true" ${s.land_mutated?'selected':''}>Yes</option>
          <option value="false" ${!s.land_mutated?'selected':''}>No</option>
        </select>
      </div>
      <div>
        <label class="block font-semibold text-slate-600 mb-1">Total Area (Kanal)</label>
        <input id="sf-kanal" type="number" step="0.01" value="${s.total_kanal}" class="w-full px-3 py-2 border border-slate-300 rounded-lg" />
      </div>
      <div>
        <label class="block font-semibold text-slate-600 mb-1">Total Area (Marla)</label>
        <input id="sf-marla" type="number" step="0.01" value="${s.total_marla}" class="w-full px-3 py-2 border border-slate-300 rounded-lg" />
      </div>
      <div>
        <label class="block font-semibold text-slate-600 mb-1">Covered Area (in Marlas)</label>
        <input id="sf-covered" type="number" step="0.01" value="${s.covered_area}" class="w-full px-3 py-2 border border-slate-300 rounded-lg" />
      </div>
      <div>
        <label class="block font-semibold text-slate-600 mb-1">Un-Covered Area (Auto: Total - Covered)</label>
        <input id="sf-uncovered" readonly class="w-full px-3 py-2 border border-slate-200 bg-slate-100 rounded-lg font-bold text-emerald-800" />
      </div>
      <div>
        <label class="block font-semibold text-slate-600 mb-1">Total Rooms (All Incl. Store/IT/Head)</label>
        <input id="sf-rooms" type="number" min="0" value="${s.total_rooms}" class="w-full px-3 py-2 border border-slate-300 rounded-lg" />
      </div>
      <div>
        <label class="block font-semibold text-slate-600 mb-1">Classrooms for Only Teaching</label>
        <input id="sf-teach-rooms" type="number" min="0" value="${s.teaching_classrooms}" class="w-full px-3 py-2 border border-slate-300 rounded-lg" />
      </div>
      <div>
        <label class="block font-semibold text-slate-600 mb-1">Functional Classrooms</label>
        <input id="sf-func-rooms" type="number" min="0" value="${s.functional_classrooms}" class="w-full px-3 py-2 border border-slate-300 rounded-lg" />
      </div>
      <div>
        <label class="block font-semibold text-slate-600 mb-1">Non-Functional / Dangerous Classrooms</label>
        <input id="sf-nonfunc-rooms" type="number" min="0" value="${s.non_functional_classrooms}" class="w-full px-3 py-2 border border-slate-300 rounded-lg" />
      </div>
      <div>
        <label class="block font-semibold text-slate-600 mb-1">Classroom Remarks</label>
        <input id="sf-room-rem" value="${escapeHtml(s.classroom_remarks)}" class="w-full px-3 py-2 border border-slate-300 rounded-lg" />
      </div>
      <div>
        <label class="block font-semibold text-slate-600 mb-1">Total Toilets</label>
        <input id="sf-toilets" type="number" min="0" value="${s.total_toilets}" class="w-full px-3 py-2 border border-slate-300 rounded-lg" />
      </div>
      <div>
        <label class="block font-semibold text-slate-600 mb-1">Functional Toilets</label>
        <input id="sf-func-toilets" type="number" min="0" value="${s.functional_toilets}" class="w-full px-3 py-2 border border-slate-300 rounded-lg" />
      </div>
      <div>
        <label class="block font-semibold text-slate-600 mb-1">Non-Functional / Dangerous Toilets</label>
        <input id="sf-nonfunc-toilets" type="number" min="0" value="${s.non_functional_toilets}" class="w-full px-3 py-2 border border-slate-300 rounded-lg" />
      </div>
      <div>
        <label class="block font-semibold text-slate-600 mb-1">Toilet Remarks</label>
        <input id="sf-toilet-rem" value="${escapeHtml(s.toilet_remarks)}" class="w-full px-3 py-2 border border-slate-300 rounded-lg" />
      </div>
      <div class="flex items-center gap-6 sm:col-span-2 pt-2">
        <label class="flex items-center gap-2 cursor-pointer font-semibold text-slate-700">
          <input id="sf-water" type="checkbox" ${s.drinking_water?'checked':''} class="w-4 h-4 accent-emerald-700" /> Drinking Water Available (Yes/No)
        </label>
        <label class="flex items-center gap-2 cursor-pointer font-semibold text-slate-700">
          <input id="sf-wall" type="checkbox" ${s.boundary_wall?'checked':''} class="w-4 h-4 accent-emerald-700" /> Boundary Wall Available (Yes/No)
        </label>
      </div>
      <div class="sm:col-span-2 lg:col-span-3 pt-3 border-t border-slate-200">
        <div class="flex items-center justify-between mb-2">
          <span class="font-bold text-slate-700">Additional Custom Fields</span>
          <button type="button" id="sf-add-cf" class="text-emerald-700 font-bold hover:underline">+ Add Custom Field</button>
        </div>
        <div id="sf-cf-list" class="space-y-2"></div>
      </div>
      <div class="sm:col-span-2 lg:col-span-3 flex justify-end gap-3 pt-4 border-t border-slate-200">
        <button type="submit" class="px-5 py-2.5 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white font-semibold">Save School Record</button>
      </div>
    </form>
  `);

  function updateUncovered() {
    const k = Number(document.getElementById('sf-kanal').value || 0);
    const m = Number(document.getElementById('sf-marla').value || 0);
    const c = Number(document.getElementById('sf-covered').value || 0);
    document.getElementById('sf-uncovered').value = `${(k * 20 + m - c).toFixed(2)} Marlas`;
  }
  updateUncovered();
  ['sf-kanal', 'sf-marla', 'sf-covered'].forEach(id => document.getElementById(id).addEventListener('input', updateUncovered));

  let schCustomFields = Object.entries(s.custom_fields || {}).map(([k, v]) => ({ k, v }));
  function renderSchCF() {
    document.getElementById('sf-cf-list').innerHTML = schCustomFields.map((cf, i) => `
      <div class="flex gap-2">
        <input data-scf-k="${i}" value="${escapeHtml(cf.k)}" placeholder="Field Name" class="w-1/2 px-2.5 py-1.5 border border-slate-300 rounded-lg" />
        <input data-scf-v="${i}" value="${escapeHtml(cf.v)}" placeholder="Value" class="w-1/2 px-2.5 py-1.5 border border-slate-300 rounded-lg" />
        <button type="button" data-scf-rm="${i}" class="text-rose-600 font-bold px-2">×</button>
      </div>
    `).join('') || '<p class="text-[11px] text-slate-400">No extra fields added.</p>';
    document.querySelectorAll('[data-scf-k]').forEach(el => el.addEventListener('input', e => schCustomFields[el.dataset.scfK].k = e.target.value));
    document.querySelectorAll('[data-scf-v]').forEach(el => el.addEventListener('input', e => schCustomFields[el.dataset.scfV].v = e.target.value));
    document.querySelectorAll('[data-scf-rm]').forEach(el => el.addEventListener('click', () => { schCustomFields.splice(Number(el.dataset.scfRm), 1); renderSchCF(); }));
  }
  renderSchCF();
  document.getElementById('sf-add-cf').addEventListener('click', () => { schCustomFields.push({ k: '', v: '' }); renderSchCF(); });

  document.getElementById('sf-post').addEventListener('change', e => {
    document.getElementById('sf-post-other').classList.toggle('hidden', e.target.value !== '__OTHER__');
  });

  document.getElementById('school-form').addEventListener('submit', e => {
    e.preventDefault();
    let postVal = document.getElementById('sf-post').value;
    if (postVal === '__OTHER__') {
      const custom = document.getElementById('sf-post-other').value.trim();
      if (!custom) return toast('Enter custom school post', 'error');
      postVal = custom;
      if (!state.customLookups.school_posts.includes(custom)) state.customLookups.school_posts.push(custom);
    }

    const emis = document.getElementById('sf-emis').value.trim();
    if (!schoolId && state.schools.some(x => x.emis_code === emis)) {
      return toast('EMIS Code already exists!', 'error');
    }

    const record = {
      id: schoolId || (crypto.randomUUID ? crypto.randomUUID() : ('sch-' + Date.now())),
      emis_code: emis,
      school_name: document.getElementById('sf-name').value.trim(),
      school_gender: document.getElementById('sf-gender').value,
      school_post_scale: Number(document.getElementById('sf-bps').value),
      school_post: postVal,
      email_id: document.getElementById('sf-email').value.trim(),
      head_name: document.getElementById('sf-head').value.trim(),
      head_phone_whatsapp: document.getElementById('sf-phone').value.trim(),
      ddo_code: document.getElementById('sf-ddo').value.trim(),
      ddo_code_2: document.getElementById('sf-ddo2').value.trim(),
      na_no: document.getElementById('sf-na').value.trim(),
      pp_no: document.getElementById('sf-pp').value.trim(),
      land_mutated: document.getElementById('sf-mutated').value === 'true',
      total_kanal: Number(document.getElementById('sf-kanal').value || 0),
      total_marla: Number(document.getElementById('sf-marla').value || 0),
      covered_area: Number(document.getElementById('sf-covered').value || 0),
      total_rooms: Number(document.getElementById('sf-rooms').value || 0),
      teaching_classrooms: Number(document.getElementById('sf-teach-rooms').value || 0),
      functional_classrooms: Number(document.getElementById('sf-func-rooms').value || 0),
      non_functional_classrooms: Number(document.getElementById('sf-nonfunc-rooms').value || 0),
      classroom_remarks: document.getElementById('sf-room-rem').value.trim(),
      total_toilets: Number(document.getElementById('sf-toilets').value || 0),
      functional_toilets: Number(document.getElementById('sf-func-toilets').value || 0),
      non_functional_toilets: Number(document.getElementById('sf-nonfunc-toilets').value || 0),
      toilet_remarks: document.getElementById('sf-toilet-rem').value.trim(),
      drinking_water: document.getElementById('sf-water').checked,
      boundary_wall: document.getElementById('sf-wall').checked,
      custom_fields: Object.fromEntries(schCustomFields.filter(x => x.k.trim()).map(x => [x.k.trim(), x.v]))
    };

    if (schoolId) {
      const idx = state.schools.findIndex(x => x.id === schoolId);
      state.schools[idx] = record;
    } else {
      state.schools.push(record);
    }
    sbWrite('schools', {
      id: record.id, emis_code: record.emis_code, school_name: record.school_name, school_gender: record.school_gender,
      school_post_scale: record.school_post_scale, school_post: record.school_post, email_id: record.email_id,
      head_name: record.head_name, head_phone_whatsapp: record.head_phone_whatsapp, ddo_code: record.ddo_code, ddo_code_2: record.ddo_code_2,
      na_no: record.na_no, pp_no: record.pp_no, land_mutated: record.land_mutated,
      total_area_kanal: record.total_kanal, total_area_marla: record.total_marla, covered_area_marlas: record.covered_area,
      total_rooms: record.total_rooms, teaching_classrooms: record.teaching_classrooms,
      functional_classrooms: record.functional_classrooms, non_functional_classrooms: record.non_functional_classrooms,
      classroom_remarks: record.classroom_remarks, total_toilets: record.total_toilets,
      functional_toilets: record.functional_toilets, non_functional_toilets: record.non_functional_toilets,
      toilet_remarks: record.toilet_remarks, drinking_water_available: record.drinking_water, boundary_wall_available: record.boundary_wall
    });
    saveState();
    closeModal();
    renderSchools();
    lucide.createIcons();
    toast('School record saved');
  });
}

