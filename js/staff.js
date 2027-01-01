// ============================================================================
// 3. STAFF MODULE
// ============================================================================
const STAFF_EXPORT_COLS = [
  { label: 'Personal No', get: r => r.personal_no },
  { label: 'School Name', get: r => getSchoolById(r.school_id)?.school_name || '' },
  { label: 'Markaz', get: r => r.markaz },
  { label: 'District', get: r => r.district },
  { label: 'Tehsil', get: r => r.tehsil },
  { label: 'Group', get: r => r.group },
  { label: 'Name', get: r => r.name },
  { label: "Father's Name", get: r => r.parentage },
  { label: 'Gender', get: r => r.gender },
  { label: 'Designation', get: r => r.designation },
  { label: 'Posted As', get: r => r.posted_as },
  { label: 'BPS', get: r => r.bps },
  { label: 'Academic Qual', get: r => r.academic_qual },
  { label: 'Subject', get: r => r.subject },
  { label: 'Prof. Qual', get: r => r.prof_qual },
  { label: 'DOB', get: r => formatDateDMY(r.dob) },
  { label: 'Retirement Date', get: r => formatDateDMY(calcRetirementDate(r.dob)) },
  { label: 'Total Age', get: r => calcTotalAge(r.dob) },
  { label: 'Govt Entry Date', get: r => formatDateDMY(r.govt_entry_date) },
  { label: '1st Joining SED As', get: r => r.first_sed_as },
  { label: 'Contract / Regular', get: r => r.employment_type },
  { label: 'Contract Start', get: r => formatDateDMY(r.contract_start) },
  { label: 'Contract End', get: r => formatDateDMY(r.contract_end) },
  { label: 'Regular Date', get: r => formatDateDMY(r.regular_date) },
  { label: 'Present School Date', get: r => formatDateDMY(r.present_school_date) },
  { label: 'Selectee / Promotee', get: r => r.channel },
  { label: 'Promotion Date', get: r => formatDateDMY(r.promo_date) },
  { label: 'Promoted School', get: r => r.promo_school },
  { label: 'Current Post Date', get: r => formatDateDMY(r.current_post_date) },
  { label: 'Cell No', get: r => r.cell_no },
  { label: 'WhatsApp No', get: r => r.whatsapp_no },
  { label: 'CNIC No', get: r => r.cnic },
  { label: 'Email', get: r => r.email },
  { label: 'GP Fund No', get: r => r.employment_type === 'Contract' ? 'N/A (Contract)' : r.gp_fund_no },
  { label: 'Salary Bank', get: r => r.bank_name },
  { label: 'IBAN', get: r => r.iban },
  { label: 'DDO Code', get: r => r.ddo_code },
  { label: 'Home Address', get: r => r.address },
  { label: 'Mode of Appointment', get: r => r.mode_of_appointment },
  { label: 'Inter-District Transfer', get: r => r.group === 'STI' ? 'No' : (r.inter_district_transfer || 'No') },
  { label: 'Transfer From District', get: r => r.inter_district_transfer === 'Yes' ? (r.transfer_from_district || '') : '' },
  { label: 'Date of Joining in District Muzaffargarh', get: r => r.inter_district_transfer === 'Yes' ? formatDateDMY(r.district_joining_date) : '' },
  { label: 'Basic Pay', get: r => r.basic_pay || '' },
  { label: 'Gross Pay', get: r => r.gross_pay || '' },
  { label: 'Conveyance Allowance', get: r => r.conveyance_allowance || '' },
  { label: 'Passport No', get: r => r.passport_no || '' },
  { label: 'Passport Issue Date', get: r => formatDateDMY(r.passport_issue_date) },
  { label: 'Passport Expiry Date', get: r => formatDateDMY(r.passport_expiry_date) },
  { label: 'Religion', get: r => r.religion || 'Islam (Muslim)' },
  { label: 'Sect', get: r => r.sect || '' },
  { label: 'Domicile District', get: r => r.domicile_district || 'Muzaffargarh' }
];

function getStaffExportCols() {
  const keyMap = {
    'Personal No': 'personal_no', 'Markaz': 'markaz', 'District': 'district', 'Tehsil': 'tehsil',
    'Group': 'group', 'Name': 'name', 'Parentage': 'parentage', 'Gender': 'gender',
    'Designation': 'designation', 'Posted As': 'posted_as', 'BPS': 'bps', 'Academic Qual': 'academic_qual',
    'Subject': 'subject', 'Prof. Qual': 'prof_qual', 'DOB': 'dob', 'Govt Entry Date': 'govt_entry_date',
    '1st Joining SED As': 'first_sed_as', 'Contract / Regular': 'employment_type',
    'Present School Date': 'present_school_date', 'Selectee / Promotee': 'channel',
    'Current Post Date': 'current_post_date', 'Cell No': 'cell_no', 'WhatsApp No': 'whatsapp_no',
    'CNIC No': 'cnic', 'Email': 'email', 'GP Fund No': 'gp_fund_no', 'Salary Bank': 'bank_name',
    'IBAN': 'iban', 'DDO Code': 'ddo_code', 'Home Address': 'address', 'Mode of Appointment': 'mode_of_appointment', 'Inter-District Transfer': 'inter_district_transfer', 'Transfer From District': 'transfer_from_district', 'Date of Joining in District Muzaffargarh': 'district_joining_date'
  };
  const base = STAFF_EXPORT_COLS.map(c => ({
    ...c,
    label: keyMap[c.label] ? getFieldLabel('staff', keyMap[c.label], c.label) : c.label
  }));
  const cfg = getModuleFieldConfig('staff');
  const extras = (cfg.custom || []).map(cf => ({
    label: cf.label,
    get: r => (r.custom_fields && (r.custom_fields[cf.key] ?? r.custom_fields[cf.label])) || ''
  }));
  return [...base, ...extras];
}

let staffPage = 1;
const STAFF_PAGE_SIZE = 50;
let staffSearchTimer = null;

let staffActiveTab = 'directory';

function renderStaff(searchQuery = '', groupFilter = 'All', page = 1) {
  if (staffActiveTab === 'passwords') return renderStaffPasswordsTab(searchQuery, groupFilter);
  if (staffActiveTab === 'retired') return renderRetiredStaffTab(searchQuery, groupFilter);
  staffPage = page;
  const all = getVisibleStaff();
  const q = searchQuery.toLowerCase();
  const schoolMap = new Map(state.schools.map(s => [s.id, s.school_name]));

  const list = all.filter(r => {
    const matchGroup = groupFilter === 'All' || r.group === groupFilter;
    if (!matchGroup) return false;
    if (!q) return true;
    return (r.name || '').toLowerCase().includes(q) || (r.personal_no || '').toLowerCase().includes(q) || (r.designation || '').toLowerCase().includes(q) || (r.cnic || '').includes(q) || (schoolMap.get(r.school_id) || '').toLowerCase().includes(q);
  });

  const totalPages = Math.max(1, Math.ceil(list.length / STAFF_PAGE_SIZE));
  if (staffPage > totalPages) staffPage = totalPages;
  const startIdx = (staffPage - 1) * STAFF_PAGE_SIZE;
  const pageItems = list.slice(startIdx, startIdx + STAFF_PAGE_SIZE);

  const rowsHtml = pageItems.map(r => `
    <tr class="hover:bg-slate-50 border-b border-slate-100 text-xs">
      <td class="px-3 py-2.5 font-mono font-bold text-slate-700">${escapeHtml(r.personal_no)}</td>
      <td class="px-3 py-2.5 font-semibold text-slate-900">${escapeHtml(r.name)}<div class="text-[11px] text-slate-500">${escapeHtml(typeof formatFatherRelation === 'function' ? formatFatherRelation(r.gender, r.parentage) : r.parentage)}</div></td>
      <td class="px-3 py-2.5"><span class="px-2 py-0.5 rounded-full text-[10px] font-bold ${r.group==='STI'?'bg-amber-100 text-amber-800':r.group==='Teaching'?'bg-emerald-100 text-emerald-800':'bg-blue-100 text-blue-800'}">${escapeHtml(r.group)}</span></td>
      <td class="px-3 py-2.5">
        ${escapeHtml(r.designation)} <span class="text-slate-400">(BPS-${r.bps})</span>
        ${r.group !== 'Non-Teaching' && Array.isArray(r.assigned_classes) && r.assigned_classes.length > 0
          ? `<div class="mt-0.5 flex flex-wrap gap-1">${r.assigned_classes.map(a => `<span class="px-1.5 py-0.5 rounded bg-indigo-50 text-indigo-700 border border-indigo-200 text-[9px] font-bold">${escapeHtml(a.class_name)}${a.section_name ? ' (' + escapeHtml(a.section_name) + ')' : ''}</span>`).join('')}</div>`
          : ''}
      </td>
      <td class="px-3 py-2.5">${escapeHtml(schoolMap.get(r.school_id) || '')}</td>
      <td class="px-3 py-2.5 font-mono">${escapeHtml(r.cnic)}<div class="text-[11px] text-slate-500">${escapeHtml(r.cell_no)}</div></td>
      <td class="px-3 py-2.5">${escapeHtml(formatDateDMY(calcRetirementDate(r.dob)))}<div class="text-[10px] text-slate-500">${escapeHtml(calcTotalAge(r.dob))}</div></td>
      <td class="px-3 py-2.5 text-right whitespace-nowrap">
        ${r.group !== 'Non-Teaching' ? `<button data-assign-cls="${r.id}" class="px-2 py-1 rounded bg-indigo-50 hover:bg-indigo-100 text-indigo-700 font-semibold mr-1" title="Assign Classes/Sections">Classes</button>` : ''}
        <button data-view-staff="${r.id}" class="px-2 py-1 rounded bg-blue-50 hover:bg-blue-100 text-blue-700 font-semibold mr-1">View</button>
        ${session?.role === 'deo' ? `<button data-transfer-staff="${r.id}" class="px-2 py-1 rounded bg-amber-50 hover:bg-amber-100 text-amber-900 font-semibold mr-1" title="Transfer, Promote, or Mark Retired">Transfer</button>` : ''}
        <button data-edit-staff="${r.id}" class="px-2 py-1 rounded bg-slate-100 hover:bg-emerald-100 text-slate-700 font-semibold mr-1">Edit</button>
        <button data-del-staff="${r.id}" class="px-2 py-1 rounded bg-rose-50 hover:bg-rose-100 text-rose-700 font-semibold">Delete</button>
      </td>
    </tr>
  `).join('');

  const passSetCount = all.filter(x => x.portal_password && String(x.portal_password).trim()).length;
  document.getElementById('main-content').innerHTML = `
    <div class="space-y-4">
      <div class="flex flex-wrap items-center gap-2">
        <button id="stf-tab-dir" class="px-4 py-2 rounded-xl text-xs font-bold bg-emerald-700 text-white shadow-sm">Staff Directory (${all.length})</button>
        <button id="stf-tab-pass" class="px-4 py-2 rounded-xl text-xs font-bold bg-white text-slate-700 border border-slate-200 hover:bg-slate-50">Staff Portal Passwords (${passSetCount}/${all.length} Set)</button>
        <button id="stf-tab-ret" class="px-4 py-2 rounded-xl text-xs font-bold bg-white text-slate-700 border border-slate-200 hover:bg-slate-50">Retired / Ex-Staff (${typeof getRetiredOrSeparatedStaff === 'function' ? getRetiredOrSeparatedStaff().length : 0})</button>
      </div>
    <div class="glass-surface rounded-xl shadow-sm overflow-hidden">
      <div class="p-4 border-b border-slate-200 flex flex-wrap items-center justify-between gap-3">
        <div class="flex flex-wrap items-center gap-2 flex-1">
          <input id="stf-search" value="${escapeHtml(searchQuery)}" placeholder="Search Name, Personal No, CNIC, Designation, School..." class="w-full max-w-xs px-3 py-2 border border-slate-300 rounded-lg text-xs outline-none focus:ring-2 focus:ring-emerald-600" />
          <select id="stf-group-filter" class="px-3 py-2 border border-slate-300 rounded-lg text-xs">
            <option value="All" ${groupFilter==='All'?'selected':''}>All Groups</option>
            <option value="Teaching" ${groupFilter==='Teaching'?'selected':''}>Teaching</option>
            <option value="Non-Teaching" ${groupFilter==='Non-Teaching'?'selected':''}>Non-Teaching</option>
            <option value="STI" ${groupFilter==='STI'?'selected':''}>STI</option>
          </select>
        </div>
        <div class="flex flex-wrap items-center gap-2">
          <button id="stf-import-btn" class="px-3 py-2 rounded-lg border border-emerald-600 text-emerald-700 hover:bg-emerald-50 text-xs font-semibold flex items-center gap-1.5"><i data-lucide="upload" class="w-3.5 h-3.5"></i> Import Excel</button>
          <button id="stf-template-btn" class="px-3 py-2 rounded-lg border border-emerald-600 text-emerald-700 hover:bg-emerald-50 text-xs font-semibold flex items-center gap-1.5">
            <i data-lucide="download" class="w-3.5 h-3.5"></i> Excel Template
          </button>
          <button id="stf-custom-export" class="px-3 py-2 rounded-lg border border-slate-300 hover:bg-slate-50 text-xs font-semibold text-slate-700 flex items-center gap-1.5">
            <i data-lucide="sliders" class="w-3.5 h-3.5"></i> Custom Export
          </button>
          <button id="stf-exp-excel" class="px-3 py-2 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-semibold flex items-center gap-1.5">
            <i data-lucide="file-spreadsheet" class="w-3.5 h-3.5"></i> Excel
          </button>
          <button id="stf-exp-pdf" class="px-3 py-2 rounded-lg bg-slate-800 hover:bg-slate-900 text-white text-xs font-semibold flex items-center gap-1.5">
            <i data-lucide="file-text" class="w-3.5 h-3.5"></i> PDF
          </button>
          <button id="stf-exp-profiles-pdf" class="px-3 py-2 rounded-lg bg-indigo-700 hover:bg-indigo-800 text-white text-xs font-semibold flex items-center gap-1.5" title="Download each staff member on a separate PDF page">
            <i data-lucide="id-card" class="w-3.5 h-3.5"></i> Staff Profiles PDF
          </button>
          <button id="stf-reload-btn" class="px-3 py-2 rounded-lg border border-slate-300 hover:bg-slate-100 text-slate-700 text-xs font-semibold flex items-center gap-1.5" title="Reload staff from Live Supabase"><i data-lucide="refresh-cw" class="w-3.5 h-3.5"></i> Reload</button>
          ${session?.role === 'deo' ? `<button id="stf-manage-fields" class="px-3 py-2 rounded-lg bg-amber-50 hover:bg-amber-100 text-amber-900 border border-amber-300 text-xs font-bold flex items-center gap-1" title="Add/Rename/Hide Staff Directory Fields">⚙ Manage Fields</button>` : ''}
          <button id="stf-add-btn" class="px-3 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold">+ Add Staff</button>
        </div>
      </div>
      <div class="overflow-x-auto">
        <table class="w-full text-left border-collapse">
          <thead class="bg-slate-50 border-b border-slate-200 text-[11px] font-bold text-slate-600 uppercase">
            <tr>
              <th class="px-3 py-2.5">Personal No</th>
              <th class="px-3 py-2.5">Name &amp; Father's Name</th>
              <th class="px-3 py-2.5">Group</th>
              <th class="px-3 py-2.5">Designation</th>
              <th class="px-3 py-2.5">School</th>
              <th class="px-3 py-2.5">CNIC &amp; Cell</th>
              <th class="px-3 py-2.5">Retirement &amp; Age</th>
              <th class="px-3 py-2.5 text-right">Actions</th>
            </tr>
          </thead>
          <tbody>${rowsHtml || '<tr><td colspan="8" class="p-6 text-center text-xs text-slate-400">No staff records found.</td></tr>'}</tbody>
        </table>
      </div>
      <div class="px-4 py-3 border-t border-slate-200 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-600">
        <span>Showing <strong>${list.length ? startIdx + 1 : 0}–${Math.min(startIdx + STAFF_PAGE_SIZE, list.length)}</strong> of <strong>${list.length}</strong> staff records</span>
        <div class="flex items-center gap-2">
          <button id="stf-prev-pg" ${staffPage<=1?'disabled':''} class="px-3 py-1 rounded-lg border border-slate-300 disabled:opacity-40 hover:bg-slate-100 font-semibold">Previous</button>
          <span>Page <strong>${staffPage}</strong> of <strong>${totalPages}</strong></span>
          <button id="stf-next-pg" ${staffPage>=totalPages?'disabled':''} class="px-3 py-1 rounded-lg border border-slate-300 disabled:opacity-40 hover:bg-slate-100 font-semibold">Next</button>
        </div>
      </div>
    </div>
    </div>
  `;

  document.getElementById('stf-tab-dir')?.addEventListener('click', () => { staffActiveTab = 'directory'; renderStaff(searchQuery, groupFilter, 1); lucide.createIcons(); });
  document.getElementById('stf-tab-pass')?.addEventListener('click', () => { staffActiveTab = 'passwords'; renderStaff(searchQuery, groupFilter, 1); lucide.createIcons(); });
  document.getElementById('stf-tab-ret')?.addEventListener('click', () => { staffActiveTab = 'retired'; renderStaff(searchQuery, groupFilter, 1); lucide.createIcons(); });
  document.getElementById('stf-search').addEventListener('input', e => {
    const val = e.target.value;
    const pos = e.target.selectionStart;
    clearTimeout(staffSearchTimer);
    staffSearchTimer = setTimeout(() => {
      renderStaff(val, document.getElementById('stf-group-filter').value, 1);
      const inp = document.getElementById('stf-search');
      if (inp) { inp.focus(); inp.setSelectionRange(pos, pos); }
      lucide.createIcons();
    }, 180);
  });
  document.getElementById('stf-group-filter').addEventListener('change', e => renderStaff(document.getElementById('stf-search').value, e.target.value, 1));
  document.getElementById('stf-prev-pg').addEventListener('click', () => renderStaff(searchQuery, groupFilter, staffPage - 1));
  document.getElementById('stf-next-pg').addEventListener('click', () => renderStaff(searchQuery, groupFilter, staffPage + 1));
  document.getElementById('stf-template-btn').addEventListener('click', downloadStaffTemplate);
  document.getElementById('stf-import-btn').addEventListener('click', () => openImportModal('Staff', async rows => {
    let added = 0;
    const batch = [];
    rows.forEach(r => {
      const emis = String(r['EMIS Code'] || r.emis_code || '').trim();
      const sch = state.schools.find(s => s.emis_code === emis) || getVisibleSchools()[0];
      if (!sch) return;
      const grp = r['Group (Teaching/Non-Teaching/STI)'] || r['Group'] || 'Teaching';
      const rawCnic = formatCNICDash(String(r['CNIC'] || r['CNIC No. (With Dashes)'] || r.cnic || ''));
      const pno = grp === 'STI' && rawCnic ? rawCnic : String(r['ID (Personal No)'] || r['Personal No'] || r.personal_no || rawCnic || ('P-' + Date.now() + Math.floor(Math.random()*99)));
      const rec = {
        id: crypto.randomUUID ? crypto.randomUUID() : ('stf-' + Date.now() + Math.random()),
        personal_no: pno, school_id: sch.id, markaz: r['Markaz'] || '',
        district: r['District'] || 'Muzaffargarh', tehsil: r['Tehsil'] || 'Muzaffargarh',
        group: grp, name: r['Name'] || 'Staff Member', parentage: r['Parentage'] || '-',
        gender: normalizeGender(r['Gender (Male/Female)'] || r['Gender'] || 'Male'),
        designation: r['Designation'] || 'PST', posted_as: r['Posted As'] || r['Designation'] || 'PST',
        bps: Math.min(22, Math.max(1, Number(r['BPS (1-22)'] || r['BPS'] || 14) || 14)),
        academic_qual: r['Academic Qualification'] || 'BA', subject: r['Subject'] || 'General',
        prof_qual: r['Professional Qualification'] || 'B.Ed',
        dob: parseDateToISO(r['Date of Birth (YYYY-MM-DD)'] || r['DOB'] || '1988-01-01') || '1988-01-01',
        govt_entry_date: parseDateToISO(r['Date of Entry Govt Service (YYYY-MM-DD)'] || r['Govt Entry Date'] || ''),
        first_sed_as: r['1st Joining SED As'] || 'PST',
        employment_type: grp === 'STI' ? 'Contract' : (String(r['Contract or Regular'] || 'Regular').toLowerCase().includes('contract') ? 'Contract' : 'Regular'),
        contract_start: '', contract_end: '', regular_date: parseDateToISO(r['Date of Regular (YYYY-MM-DD)'] || ''),
        present_school_date: parseDateToISO(r['Date of Joining Present School (YYYY-MM-DD)'] || ''),
        channel: r['Selectee / Promotee'] || 'Selectee', promo_date: '', promo_school: '',
        current_post_date: parseDateToISO(r['Current Post Joining Date (YYYY-MM-DD)'] || ''),
        cell_no: r['Cell No (03XX-XXXXXXX)'] || r['Cell No'] || '',
        whatsapp_no: r['WhatsApp No (03XX-XXXXXXX)'] || r['WhatsApp No'] || '',
        cnic: normalizeCnic(r['CNIC (XXXXX-XXXXXXX-X)'] || r['CNIC No']),
        email: r['Email'] || '', gp_fund_no: grp === 'STI' ? '' : (r['GP Fund No'] || ''),
        bank_name: r['Salary Bank Name'] || PAKISTAN_BANKS[0],
        iban: normalizeIbanOrNull(r['IBAN (24 chars)'] || r['IBAN']) || '',
        ddo_code: sch.ddo_code || '', address: r['Present Home Address'] || '',
        mode_of_appointment: r['Mode of Appointment (Open/Disable/17-A Rule)'] || 'Open'
      };
      state.staff.push(rec);
      batch.push({
        id: rec.id, personal_no: rec.personal_no, school_id: rec.school_id, emis_code: sch.emis_code,
        staff_group: ['Teaching','Non-Teaching','STI'].includes(rec.group) ? rec.group : 'Teaching',
        full_name: rec.name, parentage: rec.parentage, gender: rec.gender,
        designation: rec.designation, posted_as: rec.posted_as, bps: rec.bps,
        academic_qualification: rec.academic_qual, date_of_birth: rec.dob, employment_type: rec.employment_type,
        cnic_no: rec.cnic, iban: normalizeIbanOrNull(rec.iban)
      });
      added++;
    });
    if (isLiveMode && sbClient && batch.length) {
      const dedup = Array.from(new Map(batch.map(x => [x.personal_no, x])).values());
      let sbErr = null;
      for (let i = 0; i < dedup.length; i += 250) {
        const { error } = await sbClient.from('staff').upsert(dedup.slice(i, i + 250), { onConflict: 'personal_no' });
        if (error) { sbErr = error; break; }
      }
      if (sbErr) toast('Staff Supabase sync error: ' + sbErr.message, 'error');
      else await syncFromSupabase();
    }
    saveState();
    refreshRoleSidebarVisibility();
    renderStaff();
    toast(`Imported ${added} staff member(s)`);
  }));
  document.getElementById('stf-reload-btn')?.addEventListener('click', async () => {
    if (!initSupabase()) return toast('Not connected to Supabase', 'error');
    isLiveMode = true;
    await syncFromSupabase();
    renderStaff(searchQuery, groupFilter, 1);
    lucide.createIcons();
    toast(`Loaded ${getVisibleStaff().length} staff record(s) from Supabase`);
  });
  document.getElementById('stf-manage-fields')?.addEventListener('click', () => openFieldManagerModal('staff'));
  document.getElementById('stf-add-btn').addEventListener('click', () => openStaffModal(null));
  document.getElementById('stf-exp-excel').addEventListener('click', () => {
    const expCols = getStaffExportCols();
    const mapped = list.map(r => Object.fromEntries(expCols.map(c => [c.label, c.get(r)])));
    exportToExcel('Staff_Directory_DEA_Muzaffargarh', mapped);
  });
  document.getElementById('stf-exp-pdf').addEventListener('click', () => {
    const cols = getStaffExportCols().slice(0, 10);
    exportToPDF('Staff Directory', cols.map(c => c.label), list.map(r => cols.map(c => String(c.get(r) ?? ''))), 'Staff_Directory_DEA_Muzaffargarh');
  });
  document.getElementById('stf-custom-export').addEventListener('click', () => {
    openCustomExportModal('Staff Directory', getStaffExportCols(), () => list, 'Staff_Custom_Export');
  });
  document.getElementById('stf-exp-profiles-pdf')?.addEventListener('click', () => {
    if (!list.length) return toast('No staff records to export', 'error');
    exportStaffProfilesPDF(list);
  });
  document.querySelectorAll('[data-assign-cls]').forEach(b => b.addEventListener('click', () => openAssignClassesModal(b.dataset.assignCls)));
  document.querySelectorAll('[data-view-staff]').forEach(b => b.addEventListener('click', () => openStaffProfileModal(b.dataset.viewStaff)));
  document.querySelectorAll('[data-transfer-staff]').forEach(b => b.addEventListener('click', () => openStaffTransferModal(b.dataset.transferStaff)));
  document.querySelectorAll('[data-edit-staff]').forEach(b => b.addEventListener('click', () => openStaffModal(b.dataset.editStaff)));
  document.querySelectorAll('[data-del-staff]').forEach(b => b.addEventListener('click', () => {
    confirmAction('Delete Staff Member', 'Are you sure you want to delete this staff record?', () => {
      sbRemove('staff', b.dataset.delStaff);
      state.staff = state.staff.filter(x => x.id !== b.dataset.delStaff);
      saveState();
      refreshRoleSidebarVisibility();
      renderStaff(searchQuery, groupFilter, staffPage);
      lucide.createIcons();
      toast('Staff record deleted');
    });
  }));
}

function openStaffModal(staffId) {
  const visSchools = getVisibleSchools();
  const r = staffId ? state.staff.find(x => x.id === staffId) : {
    personal_no: '', school_id: visSchools[0]?.id || '', markaz: '', district: 'Muzaffargarh', tehsil: 'Muzaffargarh',
    group: 'Teaching', name: '', parentage: '', gender: 'Male', designation: 'SST (Sci)', posted_as: 'SST (Sci)',
    bps: 16, academic_qual: 'MSc', subject: 'Physics', prof_qual: 'B.Ed', dob: '1988-01-01',
    govt_entry_date: '', first_sed_as: 'EST (Sci)', employment_type: 'Regular', contract_start: '', contract_end: '',
    regular_date: '', present_school_date: '', channel: 'Selectee', promo_date: '', promo_school: '',
    current_post_date: '', cell_no: '', whatsapp_no: '', cnic: '', email: '', gp_fund_no: '',
    bank_name: PAKISTAN_BANKS[0], iban: '', ddo_code: visSchools[0]?.ddo_code || '', address: '', mode_of_appointment: 'Open', inter_district_transfer: 'No', transfer_from_district: '', district_joining_date: ''
  };

  const schoolOpts = visSchools.map(s => `<option value="${s.id}" ${r.school_id===s.id?'selected':''}>${escapeHtml(s.school_name)} (${s.emis_code})</option>`).join('');
  const allSchoolOpts = state.schools.map(s => `<option value="${escapeHtml(s.school_name)}" ${r.promo_school===s.school_name?'selected':''}>${escapeHtml(s.school_name)}</option>`).join('');
  const distOpts = Object.keys(PUNJAB_DISTRICTS).map(d => `<option value="${d}" ${r.district===d?'selected':''}>${d}</option>`).join('');
  const desigOpts = (sel) => state.customLookups.designations.map(d => `<option value="${escapeHtml(d)}" ${sel===d?'selected':''}>${escapeHtml(d)}</option>`).join('') + '<option value="__OTHER__">+ Add Custom Designation</option>';
  const bpsOpts = Array.from({length: 22}, (_, i) => i + 1).map(b => `<option value="${b}" ${Number(r.bps)===b?'selected':''}>BPS-${String(b).padStart(2,'0')}</option>`).join('');
  const qualOpts = (arr, sel) => arr.map(q => `<option value="${escapeHtml(q)}" ${sel===q?'selected':''}>${escapeHtml(q)}</option>`).join('') + '<option value="__OTHER__">+ Add Custom &amp; Save</option>';
  const bankOpts = PAKISTAN_BANKS.map(b => `<option value="${escapeHtml(b)}" ${r.bank_name===b?'selected':''}>${escapeHtml(b)}</option>`).join('');

  openModal(staffId ? `Edit Staff — ${r.name}` : 'Add New Staff Member', `
    <form id="staff-form" class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5 text-xs">
      <div data-field-wrap="personal_no">
        <label data-field-label="personal_no" class="block font-semibold text-slate-600 mb-1">ID (Personal No) <span id="st-pno-hint" class="text-[10px] font-normal text-amber-700"></span></label>
        <input id="st-pno" value="${escapeHtml(r.personal_no)}" placeholder="Auto-uses CNIC for STIs" class="w-full px-3 py-2 border border-slate-300 rounded-lg" />
      </div>
      <div class="sm:col-span-2">
        <label class="block font-semibold text-slate-600 mb-1">School Name *</label>
        <select id="st-school" class="w-full px-3 py-2 border border-slate-300 rounded-lg">${schoolOpts}</select>
      </div>
      <div data-field-wrap="markaz">
        <label data-field-label="markaz" class="block font-semibold text-slate-600 mb-1">Markaz</label>
        <input id="st-markaz" value="${escapeHtml(r.markaz)}" class="w-full px-3 py-2 border border-slate-300 rounded-lg" />
      </div>
      <div data-field-wrap="district">
        <label data-field-label="district" class="block font-semibold text-slate-600 mb-1">District (Punjab)</label>
        <select id="st-dist" class="w-full px-3 py-2 border border-slate-300 rounded-lg">${distOpts}</select>
      </div>
      <div data-field-wrap="tehsil">
        <label data-field-label="tehsil" class="block font-semibold text-slate-600 mb-1">Tehsil</label>
        <select id="st-tehsil" class="w-full px-3 py-2 border border-slate-300 rounded-lg"></select>
      </div>
      <div data-field-wrap="group">
        <label data-field-label="group" data-required="1" class="block font-semibold text-slate-600 mb-1">Group *</label>
        <select id="st-group" class="w-full px-3 py-2 border border-slate-300 rounded-lg">
          <option ${r.group==='Teaching'?'selected':''}>Teaching</option>
          <option ${r.group==='Non-Teaching'?'selected':''}>Non-Teaching</option>
          <option ${r.group==='STI'?'selected':''}>STI</option>
        </select>
      </div>
      <div data-field-wrap="name">
        <label data-field-label="name" data-required="1" class="block font-semibold text-slate-600 mb-1">Full Name *</label>
        <input id="st-name" required value="${escapeHtml(r.name)}" class="w-full px-3 py-2 border border-slate-300 rounded-lg" />
      </div>
      <div data-field-wrap="parentage">
        <label data-field-label="parentage" class="block font-semibold text-slate-600 mb-1">Father's Name (S/O or D/O Only)</label>
        <input id="st-parent" value="${escapeHtml(r.parentage)}" class="w-full px-3 py-2 border border-slate-300 rounded-lg" />
      </div>
      <div data-field-wrap="gender">
        <label data-field-label="gender" class="block font-semibold text-slate-600 mb-1">Gender</label>
        <select id="st-gender" class="w-full px-3 py-2 border border-slate-300 rounded-lg">
          <option ${r.gender==='Male'?'selected':''}>Male</option>
          <option ${r.gender==='Female'?'selected':''}>Female</option>
        </select>
      </div>
      <div data-field-wrap="designation">
        <label data-field-label="designation" class="block font-semibold text-slate-600 mb-1">Designation</label>
        <select id="st-desig" class="w-full px-3 py-2 border border-slate-300 rounded-lg">${desigOpts(r.designation)}</select>
        <input id="st-desig-other" class="hidden mt-1 w-full px-3 py-1.5 border border-emerald-400 rounded-lg" placeholder="New designation..." />
      </div>
      <div data-field-wrap="posted_as">
        <label data-field-label="posted_as" class="block font-semibold text-slate-600 mb-1">Posted As</label>
        <select id="st-posted" class="w-full px-3 py-2 border border-slate-300 rounded-lg">${desigOpts(r.posted_as)}</select>
        <input id="st-posted-other" class="hidden mt-1 w-full px-3 py-1.5 border border-emerald-400 rounded-lg" placeholder="New designation..." />
      </div>
      <div data-field-wrap="bps">
        <label data-field-label="bps" class="block font-semibold text-slate-600 mb-1">BPS (01–22)</label>
        <select id="st-bps" class="w-full px-3 py-2 border border-slate-300 rounded-lg">${bpsOpts}</select>
      </div>
      <div data-field-wrap="academic_qual">
        <label data-field-label="academic_qual" class="block font-semibold text-slate-600 mb-1">Academic Qualification</label>
        <select id="st-aqual" class="w-full px-3 py-2 border border-slate-300 rounded-lg">${qualOpts(state.customLookups.academic_quals, r.academic_qual)}</select>
        <input id="st-aqual-other" class="hidden mt-1 w-full px-3 py-1.5 border border-emerald-400 rounded-lg" placeholder="Enter qualification..." />
      </div>
      <div data-field-wrap="subject">
        <label data-field-label="subject" class="block font-semibold text-slate-600 mb-1">Subject</label>
        <select id="st-subj" class="w-full px-3 py-2 border border-slate-300 rounded-lg">${qualOpts(state.customLookups.subjects, r.subject)}</select>
        <input id="st-subj-other" class="hidden mt-1 w-full px-3 py-1.5 border border-emerald-400 rounded-lg" placeholder="Enter subject..." />
      </div>
      <div data-field-wrap="prof_qual">
        <label data-field-label="prof_qual" class="block font-semibold text-slate-600 mb-1">Professional Qualification</label>
        <select id="st-pqual" class="w-full px-3 py-2 border border-slate-300 rounded-lg">${qualOpts(state.customLookups.prof_quals, r.prof_qual)}</select>
        <input id="st-pqual-other" class="hidden mt-1 w-full px-3 py-1.5 border border-emerald-400 rounded-lg" placeholder="Enter prof. qual..." />
      </div>
      <div data-field-wrap="dob">
        <label data-field-label="dob" class="block font-semibold text-slate-600 mb-1">Date of Birth</label>
        <input id="st-dob" type="date" value="${escapeHtml(r.dob)}" class="w-full px-3 py-2 border border-slate-300 rounded-lg" />
      </div>
      <div>
        <label class="block font-semibold text-slate-600 mb-1">Date of Retirement (Auto 60Y - 1D)</label>
        <input id="st-retire" readonly class="w-full px-3 py-2 border border-slate-200 bg-slate-100 rounded-lg font-bold text-slate-700" />
      </div>
      <div>
        <label class="block font-semibold text-slate-600 mb-1">Total Age (Auto)</label>
        <input id="st-age" readonly class="w-full px-3 py-2 border border-slate-200 bg-slate-100 rounded-lg font-semibold text-emerald-800" />
      </div>
      <div data-field-wrap="govt_entry_date">
        <label data-field-label="govt_entry_date" class="block font-semibold text-slate-600 mb-1">Date of Entry in Govt. Service</label>
        <input id="st-govt-date" type="date" value="${escapeHtml(r.govt_entry_date)}" class="w-full px-3 py-2 border border-slate-300 rounded-lg" />
      </div>
      <div data-field-wrap="first_sed_as">
        <label data-field-label="first_sed_as" class="block font-semibold text-slate-600 mb-1">1st Joining in SED As</label>
        <select id="st-first-sed" class="w-full px-3 py-2 border border-slate-300 rounded-lg">${desigOpts(r.first_sed_as)}</select>
      </div>
      <div data-field-wrap="employment_type">
        <label data-field-label="employment_type" class="block font-semibold text-slate-600 mb-1">Contract or Regular</label>
        <select id="st-emp-type" class="w-full px-3 py-2 border border-slate-300 rounded-lg">
          <option value="Regular" ${r.employment_type==='Regular'?'selected':''}>Regular</option>
          <option value="Contract" ${r.employment_type==='Contract'?'selected':''}>Contract</option>
        </select>
      </div>
      <div id="wrap-contract-start" class="hidden">
        <label class="block font-semibold text-slate-600 mb-1">Contract Start Date</label>
        <input id="st-cstart" type="date" value="${escapeHtml(r.contract_start)}" class="w-full px-3 py-2 border border-slate-300 rounded-lg" />
      </div>
      <div id="wrap-contract-end" class="hidden">
        <label class="block font-semibold text-slate-600 mb-1">Contract End Date</label>
        <input id="st-cend" type="date" value="${escapeHtml(r.contract_end)}" class="w-full px-3 py-2 border border-slate-300 rounded-lg" />
      </div>
      <div id="wrap-reg-date">
        <label class="block font-semibold text-slate-600 mb-1">Date of Regular</label>
        <input id="st-reg-date" type="date" value="${escapeHtml(r.regular_date)}" class="w-full px-3 py-2 border border-slate-300 rounded-lg" />
      </div>
      <div data-field-wrap="present_school_date">
        <label data-field-label="present_school_date" class="block font-semibold text-slate-600 mb-1">Joining in Present School</label>
        <input id="st-pres-date" type="date" value="${escapeHtml(r.present_school_date)}" class="w-full px-3 py-2 border border-slate-300 rounded-lg" />
      </div>
      <div data-field-wrap="channel">
        <label data-field-label="channel" class="block font-semibold text-slate-600 mb-1">Selectee / Promotee</label>
        <select id="st-channel" class="w-full px-3 py-2 border border-slate-300 rounded-lg">
          <option value="Selectee" ${r.channel==='Selectee'?'selected':''}>Selectee</option>
          <option value="Promotee" ${r.channel==='Promotee'?'selected':''}>Promotee</option>
        </select>
      </div>
      <div id="wrap-promo-date" class="hidden">
        <label class="block font-semibold text-slate-600 mb-1">Promotion Actualization Date</label>
        <input id="st-promo-date" type="date" value="${escapeHtml(r.promo_date)}" class="w-full px-3 py-2 border border-slate-300 rounded-lg" />
      </div>
      <div id="wrap-promo-school" class="hidden">
        <label class="block font-semibold text-slate-600 mb-1">Promoted School Name</label>
        <select id="st-promo-school" class="w-full px-3 py-2 border border-slate-300 rounded-lg"><option value="">-- Select School --</option>${allSchoolOpts}</select>
      </div>
      <div data-field-wrap="current_post_date">
        <label data-field-label="current_post_date" class="block font-semibold text-slate-600 mb-1">Current Post Joining Date</label>
        <input id="st-curr-date" type="date" value="${escapeHtml(r.current_post_date)}" class="w-full px-3 py-2 border border-slate-300 rounded-lg" />
      </div>
      <div data-field-wrap="cell_no">
        <label data-field-label="cell_no" class="block font-semibold text-slate-600 mb-1">Cell No. (With Dash)</label>
        <input id="st-cell" value="${escapeHtml(r.cell_no)}" class="w-full px-3 py-2 border border-slate-300 rounded-lg" placeholder="0300-1234567" />
      </div>
      <div data-field-wrap="whatsapp_no">
        <label data-field-label="whatsapp_no" class="block font-semibold text-slate-600 mb-1">WhatsApp No. (With Dash)</label>
        <input id="st-wa" value="${escapeHtml(r.whatsapp_no)}" class="w-full px-3 py-2 border border-slate-300 rounded-lg" placeholder="0300-1234567" />
      </div>
      <div data-field-wrap="cnic">
        <label data-field-label="cnic" class="block font-semibold text-slate-600 mb-1">CNIC No. (With Dashes)</label>
        <input id="st-cnic" value="${escapeHtml(r.cnic)}" class="w-full px-3 py-2 border border-slate-300 rounded-lg" placeholder="32303-1234567-1" />
      </div>
      <div data-field-wrap="email">
        <label data-field-label="email" class="block font-semibold text-slate-600 mb-1">Email Address</label>
        <input id="st-email" type="email" value="${escapeHtml(r.email)}" class="w-full px-3 py-2 border border-slate-300 rounded-lg" />
      </div>
      <div id="wrap-gp-fund" data-field-wrap="gp_fund_no">
        <label data-field-label="gp_fund_no" class="block font-semibold text-slate-600 mb-1">GP.FUND No.</label>
        <input id="st-gp" value="${escapeHtml(r.gp_fund_no)}" class="w-full px-3 py-2 border border-slate-300 rounded-lg" />
      </div>
      <div data-field-wrap="bank_name">
        <label data-field-label="bank_name" class="block font-semibold text-slate-600 mb-1">Salary Account Bank Name</label>
        <select id="st-bank" class="w-full px-3 py-2 border border-slate-300 rounded-lg">${bankOpts}</select>
      </div>
      <div data-field-wrap="iban">
        <label data-field-label="iban" class="block font-semibold text-slate-600 mb-1">IBAN (24 Digits — optional if adding later)</label>
        <input id="st-iban" maxlength="24" value="${escapeHtml(r.iban)}" class="w-full px-3 py-2 border border-slate-300 rounded-lg font-mono uppercase" placeholder="PK36NBPA0000001122334455" />
      </div>
      <div data-field-wrap="ddo_code">
        <label data-field-label="ddo_code" class="block font-semibold text-slate-600 mb-1">DDO Code (From School)</label>
        <select id="st-ddo" class="w-full px-3 py-2 border border-slate-300 rounded-lg font-mono"></select>
      </div>
      <div data-field-wrap="mode_of_appointment">
        <label data-field-label="mode_of_appointment" class="block font-semibold text-slate-600 mb-1">Mode of Appointment</label>
        <select id="st-mode" class="w-full px-3 py-2 border border-slate-300 rounded-lg">
          <option ${r.mode_of_appointment==='Open'?'selected':''}>Open</option>
          <option ${r.mode_of_appointment==='Disable'?'selected':''}>Disable</option>
          <option ${r.mode_of_appointment==='17-A Rule'?'selected':''}>17-A Rule</option>
        </select>
      </div>
      <div id="wrap-inter-dist" data-field-wrap="inter_district_transfer" class="${r.group==='STI'?'hidden':''}">
        <label data-field-label="inter_district_transfer" class="block font-semibold text-slate-600 mb-1">Inter-District Transfer?</label>
        <select id="st-inter-dist" class="w-full px-3 py-2 border border-slate-300 rounded-lg">
          <option value="No" ${(r.group==='STI' || (r.inter_district_transfer||'No')!=='Yes')?'selected':''}>No</option>
          <option value="Yes" ${(r.group!=='STI' && r.inter_district_transfer==='Yes')?'selected':''}>Yes</option>
        </select>
      </div>
      <div id="wrap-transfer-dist" data-field-wrap="transfer_from_district" class="hidden">
        <label data-field-label="transfer_from_district" class="block font-semibold text-slate-600 mb-1">Previous District (Punjab) *</label>
        <select id="st-transfer-dist" class="w-full px-3 py-2 border border-slate-300 rounded-lg">
          <option value="">-- Select Punjab District --</option>
          ${ALL_PUNJAB_DISTRICTS.map(d => `<option value="${d}" ${r.transfer_from_district===d?'selected':''}>${d}</option>`).join('')}
        </select>
      </div>
      <div id="wrap-dist-join-date" data-field-wrap="district_joining_date" class="hidden">
        <label data-field-label="district_joining_date" class="block font-semibold text-slate-600 mb-1">Date of Joining in District Muzaffargarh *</label>
        <input id="st-dist-join-date" type="date" value="${escapeHtml(r.district_joining_date || '')}" class="w-full px-3 py-2 border border-slate-300 rounded-lg" />
      </div>
      <div data-field-wrap="address" class="sm:col-span-2 lg:col-span-3">
        <label data-field-label="address" class="block font-semibold text-slate-600 mb-1">Present Home Address</label>
        <input id="st-addr" value="${escapeHtml(r.address)}" class="w-full px-3 py-2 border border-slate-300 rounded-lg" />
      </div>
      <div class="sm:col-span-2 lg:col-span-3 pt-3 border-t border-slate-200">
        <div class="text-xs font-extrabold text-emerald-900 uppercase tracking-wider mb-2">Official Case &amp; Pay Profile (Permanent Fields)</div>
        <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          <div data-field-wrap="basic_pay"><label class="block font-semibold text-slate-600 mb-1">Basic Pay (Rs.)</label><input id="st-basic-pay" type="number" min="0" value="${escapeHtml(r.basic_pay || '')}" placeholder="e.g. 58400" class="w-full px-3 py-2 border border-slate-300 rounded-lg" /></div>
          <div data-field-wrap="gross_pay"><label class="block font-semibold text-slate-600 mb-1">Gross Pay (Rs.)</label><input id="st-gross-pay" type="number" min="0" value="${escapeHtml(r.gross_pay || '')}" placeholder="e.g. 112500" class="w-full px-3 py-2 border border-slate-300 rounded-lg" /></div>
          <div data-field-wrap="conveyance_allowance"><label class="block font-semibold text-slate-600 mb-1">Monthly Conveyance Allowance (Rs.)</label><input id="st-conv-allow" type="number" min="0" value="${escapeHtml(r.conveyance_allowance || '')}" placeholder="e.g. 5000" class="w-full px-3 py-2 border border-slate-300 rounded-lg" /></div>
          <div data-field-wrap="passport_no"><label class="block font-semibold text-slate-600 mb-1">Passport No. (Optional)</label><input id="st-passport-no" value="${escapeHtml(r.passport_no || '')}" placeholder="e.g. AB1234567" class="w-full px-3 py-2 border border-slate-300 rounded-lg font-mono" /></div>
          <div data-field-wrap="passport_issue_date"><label class="block font-semibold text-slate-600 mb-1">Passport Issue Date</label><input id="st-passport-issue" type="date" value="${escapeHtml(r.passport_issue_date || '')}" class="w-full px-3 py-2 border border-slate-300 rounded-lg" /></div>
          <div data-field-wrap="passport_expiry_date"><label class="block font-semibold text-slate-600 mb-1">Passport Expiry Date</label><input id="st-passport-expiry" type="date" value="${escapeHtml(r.passport_expiry_date || '')}" class="w-full px-3 py-2 border border-slate-300 rounded-lg" /></div>
          <div data-field-wrap="religion"><label class="block font-semibold text-slate-600 mb-1">Religion</label><input id="st-religion" value="${escapeHtml(r.religion || 'Islam (Muslim)')}" class="w-full px-3 py-2 border border-slate-300 rounded-lg" /></div>
          <div data-field-wrap="sect"><label class="block font-semibold text-slate-600 mb-1">Sect (Optional)</label><input id="st-sect" value="${escapeHtml(r.sect || '')}" placeholder="Optional" class="w-full px-3 py-2 border border-slate-300 rounded-lg" /></div>
          <div data-field-wrap="domicile_district"><label class="block font-semibold text-slate-600 mb-1">Domicile District</label><select id="st-domicile" class="w-full px-3 py-2 border border-slate-300 rounded-lg">${ALL_PUNJAB_DISTRICTS.map(d => `<option value="${d}" ${(r.domicile_district || 'Muzaffargarh')===d?'selected':''}>${d}</option>`).join('')}</select></div>
        </div>
      </div>
      ${renderDeoGlobalCustomFieldsHtml('staff', r.custom_fields, r.group)}
      <div class="sm:col-span-2 lg:col-span-3 pt-3 border-t border-slate-200">
        <div class="flex items-center justify-between mb-2">
          <span class="font-bold text-slate-700">Additional Custom Fields</span>
          <button type="button" id="st-add-cf" class="text-emerald-700 font-bold hover:underline">+ Add Custom Field</button>
        </div>
        <div id="st-cf-list" class="space-y-2"></div>
      </div>
      <div class="sm:col-span-2 lg:col-span-3 flex justify-end gap-3 pt-4 border-t border-slate-200">
        <button type="submit" class="px-5 py-2.5 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white font-semibold">Save Staff Member</button>
      </div>
    </form>
  `);

  const deoStaffCfKeys = new Set((getModuleFieldConfig('staff').custom || []).map(x => x.key));
  let stfCustomFields = Object.entries(r.custom_fields || {}).filter(([k]) => !deoStaffCfKeys.has(k) && !k.startsWith('__')).map(([k, v]) => ({ k, v }));
  function renderStfCF() {
    document.getElementById('st-cf-list').innerHTML = stfCustomFields.map((cf, i) => `
      <div class="flex gap-2">
        <input data-stcf-k="${i}" value="${escapeHtml(cf.k)}" placeholder="Field Name" class="w-1/2 px-2.5 py-1.5 border border-slate-300 rounded-lg" />
        <input data-stcf-v="${i}" value="${escapeHtml(cf.v)}" placeholder="Value" class="w-1/2 px-2.5 py-1.5 border border-slate-300 rounded-lg" />
        <button type="button" data-stcf-rm="${i}" class="text-rose-600 font-bold px-2">×</button>
      </div>
    `).join('') || '<p class="text-[11px] text-slate-400">No extra fields added.</p>';
    document.querySelectorAll('[data-stcf-k]').forEach(el => el.addEventListener('input', e => stfCustomFields[el.dataset.stcfK].k = e.target.value));
    document.querySelectorAll('[data-stcf-v]').forEach(el => el.addEventListener('input', e => stfCustomFields[el.dataset.stcfV].v = e.target.value));
    document.querySelectorAll('[data-stcf-rm]').forEach(el => el.addEventListener('click', () => { stfCustomFields.splice(Number(el.dataset.stcfRm), 1); renderStfCF(); }));
  }
  renderStfCF();
  document.getElementById('st-add-cf').addEventListener('click', () => { stfCustomFields.push({ k: '', v: '' }); renderStfCF(); });

  function syncTehsils(selTehsil) {
    const d = document.getElementById('st-dist').value;
    const tehsils = PUNJAB_DISTRICTS[d] || [d];
    document.getElementById('st-tehsil').innerHTML = tehsils.map(t => `<option value="${t}" ${t===selTehsil?'selected':''}>${t}</option>`).join('');
  }
  syncTehsils(r.tehsil);
  document.getElementById('st-dist').addEventListener('change', () => syncTehsils(''));

  function syncDOB() {
    const dob = document.getElementById('st-dob').value;
    document.getElementById('st-retire').value = formatDateDMY(calcRetirementDate(dob));
    document.getElementById('st-age').value = calcTotalAge(dob);
  }
  syncDOB();
  document.getElementById('st-dob').addEventListener('change', syncDOB);

  function syncGroupAndContract() {
    const grp = document.getElementById('st-group').value;
    const empSel = document.getElementById('st-emp-type');
    const pnoInp = document.getElementById('st-pno');
    const pnoHint = document.getElementById('st-pno-hint');
    if (grp === 'STI') {
      empSel.value = 'Contract';
      empSel.disabled = true;
      const cnicVal = formatCNICDash(document.getElementById('st-cnic')?.value || '');
      if (cnicVal && pnoInp) pnoInp.value = cnicVal;
      if (pnoInp) pnoInp.readOnly = true;
      if (pnoHint) pnoHint.textContent = '(Auto = CNIC for STIs)';
    } else {
      empSel.disabled = false;
      if (pnoInp) pnoInp.readOnly = false;
      if (pnoHint) pnoHint.textContent = '';
    }
    const isContract = empSel.value === 'Contract';
    document.getElementById('wrap-contract-start').classList.toggle('hidden', !isContract);
    document.getElementById('wrap-contract-end').classList.toggle('hidden', !isContract);
    document.getElementById('wrap-reg-date').classList.toggle('hidden', isContract);
    document.getElementById('wrap-gp-fund').classList.toggle('hidden', isContract || grp === 'STI');
    syncInterDistrictTransfer();
  }
  function syncInterDistrictTransfer() {
    const grp = document.getElementById('st-group')?.value || 'Teaching';
    const wIdt = document.getElementById('wrap-inter-dist');
    const idtSel = document.getElementById('st-inter-dist');
    const wDist = document.getElementById('wrap-transfer-dist');
    const wDate = document.getElementById('wrap-dist-join-date');
    if (!idtSel) return;
    const isSti = grp === 'STI';
    if (wIdt) wIdt.classList.toggle('hidden', isSti);
    if (isSti) {
      idtSel.value = 'No';
    }
    const showSub = !isSti && idtSel.value === 'Yes';
    if (wDist) wDist.classList.toggle('hidden', !showSub);
    if (wDate) wDate.classList.toggle('hidden', !showSub);
  }
  syncGroupAndContract();
  document.getElementById('st-inter-dist')?.addEventListener('change', syncInterDistrictTransfer);
  applyBuiltInFieldConfigToForm('staff', document.getElementById('staff-form'), document.getElementById('st-group').value);
  syncInterDistrictTransfer();
  document.getElementById('st-group').addEventListener('change', () => {
    syncGroupAndContract();
    applyBuiltInFieldConfigToForm('staff', document.getElementById('staff-form'), document.getElementById('st-group').value);
    syncInterDistrictTransfer();
  });
  document.getElementById('st-emp-type').addEventListener('change', syncGroupAndContract);

  function syncPromo() {
    const isPromo = document.getElementById('st-channel').value === 'Promotee';
    document.getElementById('wrap-promo-date').classList.toggle('hidden', !isPromo);
    document.getElementById('wrap-promo-school').classList.toggle('hidden', !isPromo);
  }
  syncPromo();
  document.getElementById('st-channel').addEventListener('change', syncPromo);

  function syncStaffDdo(selectedDdo) {
    const sch = getSchoolById(document.getElementById('st-school').value);
    const codes = [sch?.ddo_code, sch?.ddo_code_2].filter(Boolean);
    const unique = [...new Set(codes)];
    document.getElementById('st-ddo').innerHTML = unique.length
      ? unique.map(c => `<option value="${escapeHtml(c)}" ${selectedDdo===c?'selected':''}>${escapeHtml(c)}</option>`).join('')
      : '<option value="">No DDO Code</option>';
  }
  syncStaffDdo(r.ddo_code);
  document.getElementById('st-school').addEventListener('change', () => syncStaffDdo(''));

  ['st-cell', 'st-wa'].forEach(id => {
    document.getElementById(id).addEventListener('input', e => e.target.value = formatPhoneDash(e.target.value));
  });
  document.getElementById('st-cnic').addEventListener('input', e => {
    e.target.value = formatCNICDash(e.target.value);
    if (document.getElementById('st-group')?.value === 'STI') {
      document.getElementById('st-pno').value = e.target.value;
    }
  });

  [['st-desig','st-desig-other'], ['st-posted','st-posted-other'], ['st-aqual','st-aqual-other'], ['st-subj','st-subj-other'], ['st-pqual','st-pqual-other']].forEach(([selId, inpId]) => {
    document.getElementById(selId).addEventListener('change', e => {
      document.getElementById(inpId).classList.toggle('hidden', e.target.value !== '__OTHER__');
    });
  });

  function resolveCustom(selId, inpId, lookupArr) {
    const v = document.getElementById(selId).value;
    if (v === '__OTHER__') {
      const c = document.getElementById(inpId).value.trim();
      if (c && !lookupArr.includes(c)) lookupArr.push(c);
      return c;
    }
    return v;
  }

  document.getElementById('staff-form').addEventListener('submit', async e => {
    e.preventDefault();
    const submitBtn = e.target.querySelector('button[type="submit"]');
    const ibanRaw = document.getElementById('st-iban').value.trim().toUpperCase().replace(/\s+/g, '');
    if (ibanRaw && ibanRaw.length !== 24) {
      return toast('IBAN must be 24 characters (or leave blank to add later)', 'error');
    }

    const grp = document.getElementById('st-group').value;
    const empType = grp === 'STI' ? 'Contract' : document.getElementById('st-emp-type').value;
    const cnicRaw = document.getElementById('st-cnic').value.trim();
    const cnicDigits = cnicRaw.replace(/\D/g, '');
    if (cnicRaw && cnicDigits.length !== 13) {
      return toast('If entering CNIC, please enter all 13 digits (e.g. 32303-1234567-1)', 'error');
    }
    const cnicFormatted = cnicDigits.length === 13 ? formatCNICDash(cnicDigits) : '';

    // For STIs, CNIC is automatically their Personal No
    let pno = document.getElementById('st-pno').value.trim();
    if (grp === 'STI') {
      pno = cnicFormatted || pno || ('STI-' + Date.now());
    } else if (!pno) {
      pno = cnicDigits ? ('P-' + cnicDigits) : ('P-' + Date.now());
    }

    const rec = {
      id: staffId || makeUUID(),
      personal_no: pno,
      school_id: document.getElementById('st-school').value,
      markaz: document.getElementById('st-markaz').value.trim(),
      district: document.getElementById('st-dist').value,
      tehsil: document.getElementById('st-tehsil').value,
      group: grp,
      name: document.getElementById('st-name').value.trim(),
      parentage: document.getElementById('st-parent').value.trim(),
      gender: document.getElementById('st-gender').value,
      designation: resolveCustom('st-desig', 'st-desig-other', state.customLookups.designations) || 'PST',
      posted_as: resolveCustom('st-posted', 'st-posted-other', state.customLookups.designations) || 'PST',
      bps: Math.min(22, Math.max(1, Number(document.getElementById('st-bps').value) || 14)),
      academic_qual: resolveCustom('st-aqual', 'st-aqual-other', state.customLookups.academic_quals) || 'BA',
      subject: resolveCustom('st-subj', 'st-subj-other', state.customLookups.subjects) || 'General',
      prof_qual: resolveCustom('st-pqual', 'st-pqual-other', state.customLookups.prof_quals) || 'None',
      dob: document.getElementById('st-dob').value || '',
      govt_entry_date: document.getElementById('st-govt-date').value || '',
      first_sed_as: document.getElementById('st-first-sed').value || '',
      employment_type: empType,
      contract_start: empType === 'Contract' ? (document.getElementById('st-cstart').value || '') : '',
      contract_end: empType === 'Contract' ? (document.getElementById('st-cend').value || '') : '',
      regular_date: empType === 'Regular' ? (document.getElementById('st-reg-date').value || '') : '',
      present_school_date: document.getElementById('st-pres-date').value || '',
      channel: document.getElementById('st-channel').value || 'Selectee',
      promo_date: document.getElementById('st-channel').value === 'Promotee' ? (document.getElementById('st-promo-date').value || '') : '',
      promo_school: document.getElementById('st-channel').value === 'Promotee' ? (document.getElementById('st-promo-school').value || '') : '',
      current_post_date: document.getElementById('st-curr-date').value || '',
      cell_no: document.getElementById('st-cell').value.trim(),
      whatsapp_no: document.getElementById('st-wa').value.trim(),
      cnic: cnicFormatted,
      email: document.getElementById('st-email').value.trim(),
      gp_fund_no: (empType === 'Contract' || grp === 'STI') ? '' : document.getElementById('st-gp').value.trim(),
      bank_name: document.getElementById('st-bank').value,
      iban: ibanRaw,
      ddo_code: document.getElementById('st-ddo').value,
      address: document.getElementById('st-addr').value.trim(),
      mode_of_appointment: document.getElementById('st-mode').value || 'Open',
      inter_district_transfer: grp === 'STI' ? 'No' : (document.getElementById('st-inter-dist')?.value || 'No'),
      transfer_from_district: (grp !== 'STI' && document.getElementById('st-inter-dist')?.value === 'Yes') ? (document.getElementById('st-transfer-dist')?.value || '') : '',
      district_joining_date: (grp !== 'STI' && document.getElementById('st-inter-dist')?.value === 'Yes') ? (document.getElementById('st-dist-join-date')?.value || '') : '',
      basic_pay: Number(document.getElementById('st-basic-pay')?.value || 0),
      gross_pay: Number(document.getElementById('st-gross-pay')?.value || 0),
      conveyance_allowance: Number(document.getElementById('st-conv-allow')?.value || 0),
      passport_no: (document.getElementById('st-passport-no')?.value || '').trim(),
      passport_issue_date: document.getElementById('st-passport-issue')?.value || '',
      passport_expiry_date: document.getElementById('st-passport-expiry')?.value || '',
      religion: (document.getElementById('st-religion')?.value || 'Islam (Muslim)').trim(),
      sect: (document.getElementById('st-sect')?.value || '').trim(),
      domicile_district: document.getElementById('st-domicile')?.value || 'Muzaffargarh',
      service_status: r.service_status || 'Active',
      portal_password: r.portal_password || '',
      portal_password_updated_at: r.portal_password_updated_at || '',
      assigned_classes: grp === 'Non-Teaching' ? [] : (Array.isArray(r.assigned_classes) ? r.assigned_classes : []),
      custom_fields: collectDeoGlobalCustomFields('staff', document.getElementById('staff-form'), Object.fromEntries(stfCustomFields.filter(x => x.k.trim()).map(x => [x.k.trim(), x.v])))
    };
    rec.custom_fields.__inter_district_transfer = rec.inter_district_transfer;
    rec.custom_fields.__transfer_from_district = rec.transfer_from_district;
    rec.custom_fields.__district_joining_date = rec.district_joining_date;
    rec.custom_fields.__basic_pay = rec.basic_pay;
    rec.custom_fields.__gross_pay = rec.gross_pay;
    rec.custom_fields.__conveyance_allowance = rec.conveyance_allowance;
    rec.custom_fields.__passport_no = rec.passport_no;
    rec.custom_fields.__passport_issue_date = rec.passport_issue_date;
    rec.custom_fields.__passport_expiry_date = rec.passport_expiry_date;
    rec.custom_fields.__religion = rec.religion;
    rec.custom_fields.__sect = rec.sect;
    rec.custom_fields.__domicile_district = rec.domicile_district;
    rec.custom_fields.__service_status = rec.service_status;

    const schObj = getSchoolById(rec.school_id);
    rec.emis_code = schObj?.emis_code || r.emis_code || '';

    const dbPayload = {
      id: rec.id,
      personal_no: rec.personal_no,
      school_id: rec.school_id,
      emis_code: rec.emis_code,
      markaz: rec.markaz || '',
      district: rec.district || 'Muzaffargarh',
      tehsil: rec.tehsil || 'Muzaffargarh',
      staff_group: rec.group,
      full_name: rec.name,
      parentage: rec.parentage || '-',
      gender: rec.gender || 'Male',
      designation: rec.designation || 'PST',
      posted_as: rec.posted_as || rec.designation || 'PST',
      bps: rec.bps,
      academic_qualification: rec.academic_qual || 'BA',
      subject: rec.subject || '',
      professional_qualification: rec.prof_qual || 'None',
      date_of_birth: rec.dob || null,
      date_of_entry_govt_service: rec.govt_entry_date || null,
      first_joining_sed_as: rec.first_sed_as || '',
      employment_type: rec.employment_type,
      contract_start_date: rec.contract_start || null,
      contract_end_date: rec.contract_end || null,
      date_of_regular: rec.regular_date || null,
      date_of_joining_present_school: rec.present_school_date || null,
      appointment_channel: rec.channel || 'Selectee',
      promotion_actualization_date: rec.promo_date || null,
      promoted_school_name: rec.promo_school || null,
      current_post_joining_date: rec.current_post_date || null,
      cell_no: rec.cell_no || '',
      whatsapp_no: rec.whatsapp_no || '',
      cnic_no: rec.cnic,
      email_address: rec.email || '',
      gp_fund_no: rec.gp_fund_no || null,
      salary_account_branch: rec.bank_name || '',
      iban: rec.iban || null,
      ddo_code: rec.ddo_code || '',
      present_home_address: rec.address || '',
      mode_of_appointment: rec.mode_of_appointment || 'Open',
      inter_district_transfer: rec.inter_district_transfer || 'No',
      transfer_from_district: rec.transfer_from_district || null,
      district_joining_date: rec.district_joining_date || null,
      basic_pay: rec.basic_pay || 0,
      gross_pay: rec.gross_pay || 0,
      conveyance_allowance: rec.conveyance_allowance || 0,
      passport_no: rec.passport_no || '',
      passport_issue_date: rec.passport_issue_date || '',
      passport_expiry_date: rec.passport_expiry_date || '',
      religion: rec.religion || 'Islam (Muslim)',
      sect: rec.sect || '',
      domicile_district: rec.domicile_district || 'Muzaffargarh',
      service_status: rec.service_status || 'Active',
      assigned_classes: rec.assigned_classes,
      custom_fields: rec.custom_fields
    };

    if (submitBtn) { submitBtn.disabled = true; submitBtn.textContent = 'Saving...'; }
    let ok = true;
    if (isLiveMode) {
      ok = await sbWrite('staff', dbPayload);
      // Fallback 1: strip Section 17 columns (keeps values inside custom_fields)
      if (!ok && sbClient) {
        const fb1 = { ...dbPayload };
        delete fb1.inter_district_transfer;
        delete fb1.transfer_from_district;
        delete fb1.district_joining_date;
        ['basic_pay','gross_pay','conveyance_allowance','passport_no','passport_issue_date','passport_expiry_date','religion','sect','domicile_district','service_status'].forEach(k => delete fb1[k]);
        if (!fb1.date_of_birth) fb1.date_of_birth = '1990-01-01';
        ok = await sbWrite('staff', fb1);
      }
      // Fallback 2: strip custom_fields too if Section 15 SQL hasn't been run yet
      if (!ok && sbClient) {
        const fb2 = { ...dbPayload };
        delete fb2.inter_district_transfer;
        delete fb2.transfer_from_district;
        delete fb2.district_joining_date;
        ['basic_pay','gross_pay','conveyance_allowance','passport_no','passport_issue_date','passport_expiry_date','religion','sect','domicile_district','service_status'].forEach(k => delete fb2[k]);
        delete fb2.custom_fields;
        if (!fb2.date_of_birth) fb2.date_of_birth = '1990-01-01';
        ok = await sbWrite('staff', fb2);
      }
    }
    if (!ok) {
      if (submitBtn) { submitBtn.disabled = false; submitBtn.textContent = 'Save Staff Member'; }
      return toast('Could not save staff to database — check the error message above and try again.', 'error');
    }

    if (staffId) {
      const idx = state.staff.findIndex(x => x.id === staffId);
      if (idx >= 0) state.staff[idx] = rec; else state.staff.push(rec);
    } else {
      state.staff.push(rec);
    }
    saveState();
    closeModal();
    if (session?.role === 'staff') {
      session.staff_name = rec.name;
      session.cnic = normalizeCnic(rec.cnic);
      saveSession();
      renderMyStaffProfile();
    } else {
      refreshRoleSidebarVisibility();
      renderStaff();
    }
    lucide.createIcons();
    toast('Staff record saved ✓');
  });
}



// ============================================================================
// STAFF PORTAL PASSWORDS DIRECTORY (VISIBLE TO DEO & SCHOOL HEAD)
// ============================================================================
let staffPassPage = 1;
const STAFF_PASS_PAGE_SIZE = 50;
let staffPassSearchTimer = null;

function renderStaffPasswordsTab(searchQuery = '', groupFilter = 'All', page = 1) {
  staffPassPage = page;
  const all = getVisibleStaff();
  const q = (searchQuery || '').toLowerCase();
  const schoolMap = new Map(state.schools.map(s => [s.id, s]));
  const list = all.filter(r => {
    if (groupFilter !== 'All' && r.group !== groupFilter) return false;
    if (!q) return true;
    const sch = schoolMap.get(r.school_id);
    return (r.name || '').toLowerCase().includes(q) || (r.cnic || '').includes(q) || (r.designation || '').toLowerCase().includes(q) || (sch?.school_name || '').toLowerCase().includes(q) || (sch?.emis_code || '').includes(q);
  });
  const passSetCount = all.filter(x => x.portal_password && String(x.portal_password).trim()).length;

  const totalPages = Math.max(1, Math.ceil(list.length / STAFF_PASS_PAGE_SIZE));
  if (staffPassPage > totalPages) staffPassPage = totalPages;
  const startIdx = (staffPassPage - 1) * STAFF_PASS_PAGE_SIZE;
  const pageItems = list.slice(startIdx, startIdx + STAFF_PASS_PAGE_SIZE);

  const rowsHtml = pageItems.map((r, i) => {
    const sch = schoolMap.get(r.school_id);
    const hasPass = !!(r.portal_password && String(r.portal_password).trim());
    return `
      <tr class="hover:bg-slate-50 border-b border-slate-100 text-xs">
        <td class="px-3 py-2 text-slate-400 font-mono">${startIdx + i + 1}</td>
        <td class="px-3 py-2 font-mono font-bold text-slate-800">${escapeHtml(formatCNICDash(r.cnic || '')) || '<span class="text-rose-600">No CNIC</span>'}</td>
        <td class="px-3 py-2 font-semibold text-slate-900">${escapeHtml(r.name)}<div class="text-[10px] text-slate-500">${escapeHtml(r.designation || '')}</div></td>
        <td class="px-3 py-2"><span class="px-2 py-0.5 rounded-full text-[10px] font-bold ${r.group==='STI'?'bg-amber-100 text-amber-800':r.group==='Teaching'?'bg-emerald-100 text-emerald-800':'bg-blue-100 text-blue-800'}">${escapeHtml(r.group)}</span></td>
        <td class="px-3 py-2">${escapeHtml(sch?.school_name || '')} <span class="text-[10px] text-slate-400 font-mono">${escapeHtml(sch?.emis_code || '')}</span></td>
        <td class="px-3 py-2 font-mono font-bold ${hasPass ? 'text-emerald-700' : 'text-amber-600'}">${hasPass ? escapeHtml(r.portal_password) : 'Not Set Yet'}</td>
        <td class="px-3 py-2 text-[11px] text-slate-500">${r.portal_password_updated_at ? new Date(r.portal_password_updated_at).toLocaleDateString() : '-'}</td>
        <td class="px-3 py-2 text-right whitespace-nowrap">
          <button data-set-stf-pass="${r.id}" class="px-2 py-1 rounded bg-emerald-50 hover:bg-emerald-100 text-emerald-700 font-semibold mr-1">Set / Reset</button>
          ${hasPass ? `<button data-clr-stf-pass="${r.id}" class="px-2 py-1 rounded bg-rose-50 hover:bg-rose-100 text-rose-700 font-semibold">Clear</button>` : ''}
        </td>
      </tr>
    `;
  }).join('');

  document.getElementById('main-content').innerHTML = `
    <div class="space-y-4">
      <div class="flex flex-wrap items-center gap-2">
        <button id="stf-tab-dir" class="px-4 py-2 rounded-xl text-xs font-bold bg-white text-slate-700 border border-slate-200 hover:bg-slate-50">Staff Directory (${all.length})</button>
        <button id="stf-tab-pass" class="px-4 py-2 rounded-xl text-xs font-bold bg-emerald-700 text-white shadow-sm">Staff Portal Passwords (${passSetCount}/${all.length} Set)</button>
      </div>
      <div class="glass-surface rounded-xl shadow-sm overflow-hidden">
        <div class="p-4 border-b border-slate-200 flex flex-wrap items-center justify-between gap-3">
          <div class="flex flex-wrap items-center gap-2 flex-1">
            <input id="stf-pass-search" value="${escapeHtml(searchQuery)}" placeholder="Search Staff Name, CNIC, School..." class="w-full max-w-xs px-3 py-2 border border-slate-300 rounded-lg text-xs" />
            <select id="stf-pass-grp" class="px-3 py-2 border border-slate-300 rounded-lg text-xs">
              <option value="All" ${groupFilter==='All'?'selected':''}>All Groups</option>
              <option value="Teaching" ${groupFilter==='Teaching'?'selected':''}>Teaching</option>
              <option value="Non-Teaching" ${groupFilter==='Non-Teaching'?'selected':''}>Non-Teaching</option>
              <option value="STI" ${groupFilter==='STI'?'selected':''}>STI</option>
            </select>
          </div>
          <div class="flex flex-wrap items-center gap-2">
            <button id="stf-pass-excel" class="px-3 py-2 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-semibold">Export Excel</button>
            <button id="stf-pass-pdf" class="px-3 py-2 rounded-lg bg-slate-800 hover:bg-slate-900 text-white text-xs font-semibold">Export PDF</button>
          </div>
        </div>
        <div class="px-4 py-2.5 bg-indigo-50/70 border-b border-indigo-100 text-[11px] text-indigo-900">
          <strong>Staff Login Guide:</strong> Every teacher, non-teaching staff, and STI logs in at <span class="font-mono font-bold">${PORTAL_URL}</span> using their <strong>13-digit CNIC</strong> as Username. On first login they set their own password, which automatically appears here for your School / DEO Office.
        </div>
        <div class="overflow-x-auto max-h-[65vh]">
          <table class="w-full text-left border-collapse">
            <thead class="bg-slate-50 border-b border-slate-200 text-[11px] font-bold text-slate-600 uppercase sticky top-0">
              <tr>
                <th class="px-3 py-2.5">#</th>
                <th class="px-3 py-2.5">CNIC (Username)</th>
                <th class="px-3 py-2.5">Staff Name</th>
                <th class="px-3 py-2.5">Group</th>
                <th class="px-3 py-2.5">School</th>
                <th class="px-3 py-2.5">Portal Password</th>
                <th class="px-3 py-2.5">Updated</th>
                <th class="px-3 py-2.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody>${rowsHtml || '<tr><td colspan="8" class="p-6 text-center text-xs text-slate-400">No staff records found.</td></tr>'}</tbody>
          </table>
        </div>
        <div class="px-4 py-3 border-t border-slate-200 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-600">
          <span>Showing <strong>${list.length ? startIdx + 1 : 0}–${Math.min(startIdx + STAFF_PASS_PAGE_SIZE, list.length)}</strong> of <strong>${list.length}</strong> staff records (50/page)</span>
          <div class="flex items-center gap-2">
            <button id="stf-pass-prev" ${staffPassPage<=1?'disabled':''} class="px-3 py-1 rounded-lg border border-slate-300 disabled:opacity-40 hover:bg-slate-100 font-semibold">Previous</button>
            <span>Page <strong>${staffPassPage}</strong> of <strong>${totalPages}</strong></span>
            <button id="stf-pass-next" ${staffPassPage>=totalPages?'disabled':''} class="px-3 py-1 rounded-lg border border-slate-300 disabled:opacity-40 hover:bg-slate-100 font-semibold">Next</button>
          </div>
        </div>
      </div>
    </div>
  `;

  document.getElementById('stf-tab-dir').addEventListener('click', () => { staffActiveTab = 'directory'; renderStaff(searchQuery, groupFilter, 1); lucide.createIcons(); });
  document.getElementById('stf-tab-pass').addEventListener('click', () => { staffActiveTab = 'passwords'; renderStaffPasswordsTab(searchQuery, groupFilter, 1); lucide.createIcons(); });
  document.getElementById('stf-pass-search').addEventListener('input', e => {
    const val = e.target.value, pos = e.target.selectionStart;
    clearTimeout(staffPassSearchTimer);
    staffPassSearchTimer = setTimeout(() => {
      renderStaffPasswordsTab(val, document.getElementById('stf-pass-grp').value, 1);
      const inp = document.getElementById('stf-pass-search');
      if (inp) { inp.focus(); inp.setSelectionRange(pos, pos); }
    }, 180);
  });
  document.getElementById('stf-pass-grp').addEventListener('change', e => renderStaffPasswordsTab(document.getElementById('stf-pass-search').value, e.target.value, 1));
  document.getElementById('stf-pass-prev').addEventListener('click', () => renderStaffPasswordsTab(searchQuery, groupFilter, staffPassPage - 1));
  document.getElementById('stf-pass-next').addEventListener('click', () => renderStaffPasswordsTab(searchQuery, groupFilter, staffPassPage + 1));

  document.getElementById('stf-pass-excel').addEventListener('click', () => {
    exportToExcel('Staff_Portal_Passwords_DEA_MZG.xlsx', list.map((r, i) => ({
      'Sr.': i + 1,
      'CNIC (Username)': formatCNICDash(r.cnic || ''),
      'Staff Name': r.name,
      'Designation': r.designation,
      'Group': r.group,
      'School': schoolMap.get(r.school_id)?.school_name || '',
      'EMIS Code': schoolMap.get(r.school_id)?.emis_code || '',
      'Portal Password': r.portal_password || 'Not Set Yet',
      'Updated': r.portal_password_updated_at ? new Date(r.portal_password_updated_at).toLocaleDateString() : ''
    })));
  });
  document.getElementById('stf-pass-pdf').addEventListener('click', () => {
    exportToPDF('Staff Portal Passwords Directory', ['Sr.', 'CNIC', 'Name', 'Group', 'School', 'Password'], list.map((r, i) => [
      i + 1, formatCNICDash(r.cnic || ''), r.name, r.group, schoolMap.get(r.school_id)?.school_name || '', r.portal_password || 'Not Set Yet'
    ]), 'Staff_Portal_Passwords_DEA_MZG.pdf');
  });

  document.querySelectorAll('[data-set-stf-pass]').forEach(btn => {
    btn.addEventListener('click', () => {
      const st = state.staff.find(x => x.id === btn.dataset.setStfPass);
      if (!st) return;
      openModal(`Set / Reset Staff Password — ${st.name}`, `
        <form id="admin-set-sp-form" class="space-y-3 text-xs">
          <div class="p-3 rounded-lg bg-slate-50 border text-slate-700">
            <strong>${escapeHtml(st.name)}</strong> (${escapeHtml(st.designation || st.group)})<br/>
            CNIC Username: <strong class="font-mono">${escapeHtml(formatCNICDash(st.cnic || ''))}</strong>
          </div>
          <div>
            <label class="block font-semibold text-slate-600 mb-1">New Password (min 4 characters) *</label>
            <input id="admin-sp-val" required minlength="4" value="${escapeHtml(st.portal_password || '')}" class="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm font-mono" />
          </div>
          <div class="flex justify-end gap-2 pt-2">
            <button type="button" onclick="closeModal()" class="px-4 py-2 rounded-lg border border-slate-300 font-semibold">Cancel</button>
            <button type="submit" class="px-4 py-2 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white font-semibold">Save Password</button>
          </div>
        </form>
      `, 'max-w-md');
      document.getElementById('admin-set-sp-form').addEventListener('submit', async e => {
        e.preventDefault();
        const p = document.getElementById('admin-sp-val').value.trim();
        if (p.length < 4) return toast('Password must be at least 4 characters', 'error');
        await saveStaffPortalPassword(st.id, p);
        closeModal();
        renderStaffPasswordsTab(searchQuery, groupFilter);
        toast(`Password updated for ${st.name}`);
      });
    });
  });

  document.querySelectorAll('[data-clr-stf-pass]').forEach(btn => {
    btn.addEventListener('click', () => {
      const st = state.staff.find(x => x.id === btn.dataset.clrStfPass);
      if (!st) return;
      confirmAction('Clear Staff Password', `Clear password for ${st.name}? They will be prompted to set a new password on next login.`, async () => {
        await saveStaffPortalPassword(st.id, '');
        renderStaffPasswordsTab(searchQuery, groupFilter);
        toast('Staff password cleared');
      });
    });
  });
}

// ============================================================================
// HEAD-LEVEL CLASS ASSIGNMENT FOR TEACHERS (9th / 10th / SPECIFIC SECTIONS)
// ============================================================================
function openAssignClassesModal(staffId) {
  const st = state.staff.find(x => x.id === staffId);
  if (!st) return;
  let assigned = Array.isArray(st.assigned_classes) ? st.assigned_classes.map(a => ({
    class_name: a.class_name || String(a),
    section_name: a.section_name || ''
  })) : [];

  function drawBody() {
    const listHtml = assigned.length === 0
      ? '<p class="text-xs text-slate-400 italic py-2">No classes assigned yet. This teacher will not see the Students (Mock Exams) module until you assign at least one class.</p>'
      : assigned.map((a, idx) => `
          <div class="flex items-center justify-between gap-2 p-2.5 rounded-lg bg-indigo-50/70 border border-indigo-200 text-xs">
            <span class="font-bold text-indigo-900">${escapeHtml(a.class_name)} Class — ${a.section_name ? 'Section: ' + escapeHtml(a.section_name) : 'All Sections'}</span>
            <button type="button" data-rm-ac="${idx}" class="text-rose-600 hover:text-rose-800 font-bold px-2">✕</button>
          </div>
        `).join('');

    openModal(`Assign Classes — ${st.name}`, `
      <div class="space-y-4 text-xs">
        <div class="p-3 rounded-xl bg-slate-50 border border-slate-200 text-slate-700">
          Choose which <strong>Mock Exam Class(es) &amp; Section(s)</strong> <strong>${escapeHtml(st.name)}</strong> (${escapeHtml(st.designation || st.group)}) can view and enter marks for when logged in with their CNIC.
        </div>
        <div class="grid grid-cols-1 sm:grid-cols-3 gap-2 items-end">
          <div>
            <label class="block font-semibold text-slate-600 mb-1">Class</label>
            <select id="ac-cls" class="w-full px-3 py-2 border border-slate-300 rounded-lg">
              <option value="ECE">ECE</option>
              <option value="Nursery">Nursery</option>
              <option value="1">Class 1</option>
              <option value="2">Class 2</option>
              <option value="3">Class 3</option>
              <option value="4">Class 4</option>
              <option value="5">Class 5</option>
              <option value="6">Class 6</option>
              <option value="7">Class 7</option>
              <option value="8">Class 8</option>
              <option value="9th" selected>9th Class</option>
              <option value="10th">10th Class</option>
              <option value="11th">11th Class</option>
              <option value="12th">12th Class</option>
              <option value="All">All Classes</option>
            </select>
          </div>
          <div>
            <label class="block font-semibold text-slate-600 mb-1">Section (leave blank for All)</label>
            <input id="ac-sec" placeholder="e.g. A, B, Bio, or blank" class="w-full px-3 py-2 border border-slate-300 rounded-lg" />
          </div>
          <button type="button" id="ac-add-btn" class="px-3 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white font-bold">+ Add Assignment</button>
        </div>
        <div class="space-y-1.5">${listHtml}</div>
        <div class="flex justify-end gap-2 pt-3 border-t border-slate-200">
          <button type="button" onclick="closeModal()" class="px-4 py-2 rounded-lg border border-slate-300 font-semibold">Cancel</button>
          <button type="button" id="ac-save-btn" class="px-4 py-2 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white font-semibold">Save Class Assignments</button>
        </div>
      </div>
    `, 'max-w-lg');

    document.getElementById('ac-add-btn').addEventListener('click', () => {
      const cls = document.getElementById('ac-cls').value;
      const sec = document.getElementById('ac-sec').value.trim();
      const dup = assigned.some(a => a.class_name === cls && (a.section_name || '').toLowerCase() === sec.toLowerCase());
      if (!dup) assigned.push({ class_name: cls, section_name: sec });
      drawBody();
    });
    document.querySelectorAll('[data-rm-ac]').forEach(b => {
      b.addEventListener('click', () => {
        assigned.splice(Number(b.dataset.rmAc), 1);
        drawBody();
      });
    });
    document.getElementById('ac-save-btn').addEventListener('click', async () => {
      st.assigned_classes = assigned;
      saveState();
      await sbUpdate('staff', st.id, { assigned_classes: assigned });
      closeModal();
      renderStaff();
      lucide.createIcons();
      toast(`Updated class assignments for ${st.name}`);
    });
  }
  drawBody();
}

// ============================================================================
// MY STAFF PROFILE (TEACHER / NON-TEACHING / STI SELF-SERVICE — EVERY FIELD EDITABLE)
// ============================================================================
function renderMyStaffProfile() {
  const me = getCurrentStaffRecord();
  const sch = getSchoolById(session?.school_id);
  if (!me) {
    document.getElementById('main-content').innerHTML = `<div class="p-6 glass-surface rounded-xl text-sm text-rose-700">Your staff record could not be located. Please contact your School Head.</div>`;
    return;
  }
  const isSti = me.group === 'STI';
  const assigned = Array.isArray(me.assigned_classes) ? me.assigned_classes : [];
  let stiExpiryBanner = '';
  if (isSti && me.contract_end) {
    const today = new Date(); today.setHours(0, 0, 0, 0);
    const diff = Math.ceil((new Date(me.contract_end) - today) / 86400000);
    if (diff <= 30) {
      stiExpiryBanner = `
        <div class="p-3.5 rounded-xl bg-rose-50 border border-rose-300 text-rose-900 text-xs flex items-center gap-2.5">
          <i data-lucide="alert-circle" class="w-4 h-4 text-rose-600 shrink-0"></i>
          <div><strong>STI Contract Expiry Alert:</strong> Your contract ${diff < 0 ? 'expired on' : 'expires in ' + diff + ' day(s) on'} <strong>${formatDateDMY(me.contract_end)}</strong>. Please coordinate with your School Head.</div>
        </div>
      `;
    }
  }

  const fields = [
    ['Full Name', me.name],
    ["Father's Name", me.parentage],
    ['CNIC (Login ID)', formatCNICDash(me.cnic)],
    ['Personal No', me.personal_no || '-'],
    ['Group', me.group],
    ['Designation', `${me.designation} (BPS-${me.bps})`],
    ['Posted As', me.posted_as || me.designation],
    ['School', `${sch?.school_name || '-'} (EMIS: ${sch?.emis_code || me.emis_code || '-'})`],
    ['District / Tehsil', `${me.district || 'Muzaffargarh'} / ${me.tehsil || '-'}`],
    ['Academic Qualification', `${me.academic_qual || '-'} (${me.subject || '-'})`],
    ['Professional Qualification', me.prof_qual || 'None'],
    ['Date of Birth', formatDateDMY(me.dob)],
    ...(isSti
      ? [['Contract Start Date', formatDateDMY(me.contract_start)], ['Contract End Date', formatDateDMY(me.contract_end)]]
      : [['Retirement Date (Auto)', formatDateDMY(calcRetirementDate(me.dob))], ['Current Age', calcTotalAge(me.dob)]]),
    ['Govt. Service Entry', formatDateDMY(me.govt_entry_date)],
    ['Present School Joining', formatDateDMY(me.present_school_date)],
    ['Cell / WhatsApp', `${me.cell_no || '-'} / ${me.whatsapp_no || '-'}`],
    ['Email', me.email || '-'],
    ['Salary Bank & IBAN', `${me.bank_name || '-'} • ${me.iban || '-'}`],
    ['Home Address', me.address || '-']
  ];

  document.getElementById('main-content').innerHTML = `
    <div class="space-y-4">
      ${stiExpiryBanner}
      <div class="glass-surface rounded-xl p-5 shadow-sm">
        <div class="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-200">
          <div>
            <h2 class="text-lg font-extrabold text-slate-900">${escapeHtml(me.name)}</h2>
            <p class="text-xs text-slate-600 mt-0.5">${escapeHtml(me.designation)} (BPS-${me.bps}) • <span class="font-semibold text-emerald-700">${escapeHtml(me.group)}</span> • ${escapeHtml(sch?.school_name || '')}</p>
            ${assigned.length > 0 ? `<div class="mt-2 flex flex-wrap items-center gap-1.5"><span class="text-[11px] font-semibold text-slate-500">Assigned Mock Exam Classes:</span>${assigned.map(a => `<span class="px-2 py-0.5 rounded-full bg-indigo-50 text-indigo-800 border border-indigo-200 text-[10px] font-bold">${escapeHtml(a.class_name)}${a.section_name ? ' — Sec ' + escapeHtml(a.section_name) : ' (All Sections)'}</span>`).join('')}</div>` : ''}
          </div>
          <div class="flex flex-wrap items-center gap-2">
            <button id="myprof-edit-btn" class="px-4 py-2 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold inline-flex items-center gap-1.5 shadow-sm"><i data-lucide="edit-3" class="w-3.5 h-3.5"></i> Edit My Profile (All Fields)</button>
            <button id="myprof-pdf-btn" class="px-4 py-2 rounded-xl bg-indigo-700 hover:bg-indigo-800 text-white text-xs font-bold inline-flex items-center gap-1.5"><i data-lucide="file-down" class="w-3.5 h-3.5"></i> Download Profile PDF</button>
            <button id="myprof-pass-btn" class="px-3 py-2 rounded-xl border border-slate-300 hover:bg-slate-50 text-slate-700 text-xs font-semibold">Change Password</button>
          </div>
        </div>
        <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 mt-4">
          ${fields.map(([k, v]) => `
            <div class="p-3 rounded-xl bg-slate-50/80 border border-slate-200/80">
              <div class="text-[10px] font-bold uppercase tracking-wider text-slate-400">${escapeHtml(k)}</div>
              <div class="text-xs font-semibold text-slate-900 mt-0.5 break-words">${escapeHtml(String(v || '-'))}</div>
            </div>
          `).join('')}
        </div>
      </div>
    </div>
  `;

  document.getElementById('myprof-edit-btn').addEventListener('click', () => openStaffModal(me.id));
  document.getElementById('myprof-pdf-btn').addEventListener('click', () => exportStaffProfilesPDF([me]));
  document.getElementById('myprof-pass-btn').addEventListener('click', openChangeStaffPasswordModal);
}

// ============================================================================
// STI CASUAL LEAVE (C-LEAVE ONLY) + CONTRACT EXPIRY MONITORING
// ============================================================================
function renderStiLeaves(statusFilter = 'All') {
  const isStaff = session.role === 'staff';
  const isHead = session.role === 'school';
  const isDeo = session.role === 'deo';
  const me = isStaff ? getCurrentStaffRecord() : null;
  if (isStaff && me?.group !== 'STI') {
    document.getElementById('main-content').innerHTML = `<div class="p-6 glass-surface rounded-xl text-xs text-slate-600">This module is exclusively for <strong>STIs (School Teaching Interns)</strong>. Regular Teaching &amp; Non-Teaching staff manage leave through HRMIS.</div>`;
    return;
  }

  const allStis = getVisibleStaff().filter(s => s.group === 'STI');
  const today = new Date(); today.setHours(0, 0, 0, 0);
  const expiringStis = allStis.filter(r => {
    if (!r.contract_end) return false;
    const diff = Math.ceil((new Date(r.contract_end) - today) / 86400000);
    return diff <= 30;
  });

  const allLeaves = getVisibleStiLeaves().slice().sort((a, b) => (b.created_at || '').localeCompare(a.created_at || ''));
  const filtered = statusFilter === 'All' ? allLeaves : allLeaves.filter(l => l.status === statusFilter);
  const schoolMap = new Map(state.schools.map(s => [s.id, s.school_name]));

  const rowsHtml = filtered.map((l, i) => `
    <tr class="hover:bg-slate-50 border-b border-slate-100 text-xs">
      <td class="px-3 py-2.5 text-slate-400 font-mono">${i + 1}</td>
      <td class="px-3 py-2.5 font-semibold text-slate-900">${escapeHtml(l.staff_name)}<div class="text-[10px] font-mono text-slate-500">${escapeHtml(formatCNICDash(l.cnic_no || ''))}</div></td>
      ${isDeo ? `<td class="px-3 py-2.5">${escapeHtml(schoolMap.get(l.school_id) || l.emis_code || '')}</td>` : ''}
      <td class="px-3 py-2.5"><span class="px-2 py-0.5 rounded-full bg-amber-100 text-amber-800 text-[10px] font-bold">C-Leave</span></td>
      <td class="px-3 py-2.5 font-mono">${formatDateDMY(l.from_date)} → ${formatDateDMY(l.to_date)}</td>
      <td class="px-3 py-2.5 font-bold text-center">${l.days}</td>
      <td class="px-3 py-2.5 max-w-xs">${escapeHtml(l.reason || '-')} ${l.head_remarks ? `<div class="text-[10px] text-indigo-700 mt-0.5">Head: ${escapeHtml(l.head_remarks)}</div>` : ''}</td>
      <td class="px-3 py-2.5">
        <span class="px-2 py-0.5 rounded-full text-[10px] font-bold ${l.status==='Approved'?'bg-emerald-100 text-emerald-800':l.status==='Rejected'?'bg-rose-100 text-rose-800':'bg-amber-100 text-amber-800'}">${escapeHtml(l.status)}</span>
      </td>
      <td class="px-3 py-2.5 text-right whitespace-nowrap">
        ${(isHead || isDeo) && l.status === 'Pending' ? `
          <button data-sti-approve="${l.id}" class="px-2 py-1 rounded bg-emerald-600 hover:bg-emerald-700 text-white font-semibold mr-1">Approve</button>
          <button data-sti-reject="${l.id}" class="px-2 py-1 rounded bg-rose-600 hover:bg-rose-700 text-white font-semibold mr-1">Reject</button>
        ` : ''}
        ${(isHead || isDeo || (isStaff && l.status === 'Pending')) ? `<button data-sti-del="${l.id}" class="px-2 py-1 rounded bg-slate-100 hover:bg-rose-100 text-slate-600 hover:text-rose-700 font-semibold">Delete</button>` : ''}
      </td>
    </tr>
  `).join('');

  document.getElementById('main-content').innerHTML = `
    <div class="space-y-4">
      ${expiringStis.length > 0 ? `
        <div class="p-4 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-900">
          <div class="font-bold flex items-center gap-1.5 mb-1"><i data-lucide="alert-triangle" class="w-4 h-4 text-rose-600"></i> STI Contract Expiry Alert (${expiringStis.length} STI${expiringStis.length>1?'s':''} expiring ≤30 days or expired)</div>
          <div class="flex flex-wrap gap-2 mt-1.5">
            ${expiringStis.map(s => `<span class="px-2.5 py-1 rounded-lg bg-white border border-rose-200 font-semibold">${escapeHtml(s.name)} — Ends: <strong class="font-mono text-rose-700">${formatDateDMY(s.contract_end)}</strong></span>`).join('')}
          </div>
        </div>
      ` : ''}

      <div class="glass-surface rounded-xl shadow-sm overflow-hidden">
        <div class="p-4 border-b border-slate-200 flex flex-wrap items-center justify-between gap-3">
          <div class="flex items-center gap-2">
            <select id="sti-lv-filter" class="px-3 py-2 border border-slate-300 rounded-lg text-xs">
              <option value="All" ${statusFilter==='All'?'selected':''}>All Status (${allLeaves.length})</option>
              <option value="Pending" ${statusFilter==='Pending'?'selected':''}>Pending (${allLeaves.filter(x=>x.status==='Pending').length})</option>
              <option value="Approved" ${statusFilter==='Approved'?'selected':''}>Approved (${allLeaves.filter(x=>x.status==='Approved').length})</option>
              <option value="Rejected" ${statusFilter==='Rejected'?'selected':''}>Rejected (${allLeaves.filter(x=>x.status==='Rejected').length})</option>
            </select>
            <span class="text-[11px] text-slate-500 hidden sm:inline">STI C-Leave only (Regular staff use HRMIS).</span>
          </div>
          <div class="flex flex-wrap items-center gap-2">
            <button id="sti-reload-btn" class="px-3 py-2 rounded-lg border border-slate-300 hover:bg-slate-100 text-slate-700 text-xs font-semibold">↻ Refresh</button>
            ${(isStaff || isHead) ? `<button id="sti-apply-btn" class="px-3.5 py-2 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold">${isStaff ? '+ Apply for C-Leave' : '+ Log STI C-Leave'}</button>` : ''}
            <button id="sti-exp-excel" class="px-3 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold">Excel</button>
            <button id="sti-exp-pdf" class="px-3 py-2 rounded-lg bg-slate-800 hover:bg-slate-900 text-white text-xs font-semibold">PDF</button>
          </div>
        </div>
        <div class="overflow-x-auto">
          <table class="w-full text-left border-collapse">
            <thead class="bg-slate-50 border-b border-slate-200 text-[11px] font-bold text-slate-600 uppercase">
              <tr>
                <th class="px-3 py-2.5">#</th>
                <th class="px-3 py-2.5">STI Name &amp; CNIC</th>
                ${isDeo ? '<th class="px-3 py-2.5">School</th>' : ''}
                <th class="px-3 py-2.5">Leave Type</th>
                <th class="px-3 py-2.5">Dates</th>
                <th class="px-3 py-2.5 text-center">Days</th>
                <th class="px-3 py-2.5">Reason / Remarks</th>
                <th class="px-3 py-2.5">Status</th>
                <th class="px-3 py-2.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody>${rowsHtml || `<tr><td colspan="${isDeo?9:8}" class="p-6 text-center text-xs text-slate-400">No STI C-Leave records yet.</td></tr>`}</tbody>
          </table>
        </div>
      </div>
    </div>
  `;

  document.getElementById('sti-lv-filter').addEventListener('change', e => renderStiLeaves(e.target.value));
  document.getElementById('sti-reload-btn')?.addEventListener('click', async () => {
    if (!initSupabase()) return toast('Not connected to Supabase', 'error');
    isLiveMode = true;
    await syncFromSupabase();
    renderStiLeaves(statusFilter);
    lucide.createIcons();
    toast(`Refreshed STI C-Leave records (${getVisibleStiLeaves().length})`);
  });
  document.getElementById('sti-apply-btn')?.addEventListener('click', () => openStiLeaveModal(allStis, me));
  document.getElementById('sti-exp-excel').addEventListener('click', () => {
    exportToExcel('STI_C_Leaves_DEA_MZG.xlsx', filtered.map((l, i) => ({
      'Sr.': i + 1, 'STI Name': l.staff_name, 'CNIC': formatCNICDash(l.cnic_no),
      'School': schoolMap.get(l.school_id) || l.emis_code, 'Leave Type': 'C-Leave',
      'From': formatDateDMY(l.from_date), 'To': formatDateDMY(l.to_date), 'Days': l.days,
      'Reason': l.reason, 'Status': l.status, 'Head Remarks': l.head_remarks
    })));
  });
  document.getElementById('sti-exp-pdf').addEventListener('click', () => {
    exportToPDF('STI Casual Leave (C-Leave) Register', ['Sr.', 'STI Name', 'School', 'From', 'To', 'Days', 'Status'], filtered.map((l, i) => [
      i + 1, l.staff_name, schoolMap.get(l.school_id) || l.emis_code, formatDateDMY(l.from_date), formatDateDMY(l.to_date), l.days, l.status
    ]), 'STI_C_Leaves_DEA_MZG.pdf');
  });

  document.querySelectorAll('[data-sti-approve], [data-sti-reject]').forEach(btn => {
    btn.addEventListener('click', async () => {
      const id = btn.dataset.stiApprove || btn.dataset.stiReject;
      const newStatus = btn.dataset.stiApprove ? 'Approved' : 'Rejected';
      const lv = state.stiLeaves.find(x => x.id === id);
      if (!lv) return;
      let rem = '';
      if (newStatus === 'Rejected') {
        const entered = prompt(`Reject C-Leave for ${lv.staff_name} — optional Head remarks:`, lv.head_remarks || '');
        if (entered === null) return;
        rem = entered.trim();
      }
      const ok = await sbUpdate('sti_leaves', lv.id, { status: newStatus, head_remarks: rem });
      if (!ok && isLiveMode) {
        return toast('Could not update C-Leave in Supabase — check connection and try again.', 'error');
      }
      lv.status = newStatus;
      lv.head_remarks = rem;
      saveState();
      renderStiLeaves(statusFilter);
      lucide.createIcons();
      toast(`STI C-Leave ${newStatus} ✓`);
    });
  });

  document.querySelectorAll('[data-sti-del]').forEach(btn => {
    btn.addEventListener('click', () => {
      confirmAction('Delete STI C-Leave', 'Remove this C-Leave record?', async () => {
        await sbRemove('sti_leaves', btn.dataset.stiDel);
        state.stiLeaves = state.stiLeaves.filter(x => x.id !== btn.dataset.stiDel);
        saveState();
        renderStiLeaves(statusFilter);
        lucide.createIcons();
        toast('STI C-Leave deleted');
      });
    });
  });
}

function openStiLeaveModal(schoolStis, me) {
  const isStaff = session.role === 'staff';
  const todayISO = new Date().toISOString().split('T')[0];
  openModal(isStaff ? 'Apply for STI Casual Leave (C-Leave)' : 'Log STI Casual Leave (C-Leave)', `
    <form id="sti-lv-form" class="space-y-3 text-xs">
      ${isStaff ? `<div class="p-2.5 rounded-lg bg-amber-50 border border-amber-200 font-semibold text-amber-900">Applicant: ${escapeHtml(me.name)} (${escapeHtml(formatCNICDash(me.cnic))}) — Leave Type: <strong>C-Leave</strong></div>` : `
        <div>
          <label class="block font-semibold text-slate-600 mb-1">Select STI *</label>
          <select id="sl-staff" required class="w-full px-3 py-2 border border-slate-300 rounded-lg">
            ${schoolStis.length ? schoolStis.map(s => `<option value="${s.id}">${escapeHtml(s.name)} (${escapeHtml(formatCNICDash(s.cnic))})</option>`).join('') : '<option value="">No STIs found in this school</option>'}
          </select>
        </div>
      `}
      <div class="grid grid-cols-2 gap-3">
        <div>
          <label class="block font-semibold text-slate-600 mb-1">From Date *</label>
          <input id="sl-from" type="date" required value="${todayISO}" class="w-full px-3 py-2 border border-slate-300 rounded-lg" />
        </div>
        <div>
          <label class="block font-semibold text-slate-600 mb-1">To Date *</label>
          <input id="sl-to" type="date" required value="${todayISO}" class="w-full px-3 py-2 border border-slate-300 rounded-lg" />
        </div>
      </div>
      <div>
        <label class="block font-semibold text-slate-600 mb-1">Reason for C-Leave *</label>
        <textarea id="sl-reason" rows="3" required placeholder="e.g. Urgent piece of work at home" class="w-full px-3 py-2 border border-slate-300 rounded-lg"></textarea>
      </div>
      <div class="flex justify-end gap-2 pt-2 border-t border-slate-200">
        <button type="button" onclick="closeModal()" class="px-4 py-2 rounded-lg border border-slate-300 font-semibold">Cancel</button>
        <button type="submit" class="px-4 py-2 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white font-semibold">Submit C-Leave</button>
      </div>
    </form>
  `, 'max-w-md');

  document.getElementById('sti-lv-form').addEventListener('submit', async e => {
    e.preventDefault();
    const st = isStaff ? me : schoolStis.find(s => s.id === document.getElementById('sl-staff').value);
    if (!st) return toast('Please select an STI first', 'error');
    const fromD = document.getElementById('sl-from').value;
    const toD = document.getElementById('sl-to').value;
    const days = Math.max(1, Math.round((new Date(toD) - new Date(fromD)) / 86400000) + 1);
    const sch = getSchoolById(st.school_id);
    const rec = {
      id: makeUUID(),
      school_id: st.school_id,
      emis_code: sch?.emis_code || st.emis_code || '',
      staff_id: st.id,
      staff_name: st.name,
      cnic_no: st.cnic || '',
      leave_type: 'C-Leave',
      from_date: fromD,
      to_date: toD,
      days,
      reason: document.getElementById('sl-reason').value.trim(),
      status: isStaff ? 'Pending' : 'Approved',
      head_remarks: isStaff ? '' : 'Logged by School Head',
      applied_by: isStaff ? 'STI' : 'Head',
      created_at: new Date().toISOString()
    };
    let ok = true;
    if (isLiveMode) {
      ok = await sbWrite('sti_leaves', rec);
    }
    if (!ok) {
      return toast('Failed to submit C-Leave to Supabase — please run Section 15 SQL and try again.', 'error');
    }
    state.stiLeaves.unshift(rec);
    saveState();
    closeModal();
    renderStiLeaves();
    lucide.createIcons();
    toast(isStaff ? 'C-Leave application submitted to School Head ✓' : 'STI C-Leave recorded ✓');
  });
}


// ============================================================================
// v2.7: RETIRED / EX-STAFF ARCHIVE TAB & TRANSFER / PROMOTION MODAL
// ============================================================================
function renderRetiredStaffTab(searchQuery = '', groupFilter = 'All') {
  const retired = typeof getRetiredOrSeparatedStaff === 'function' ? getRetiredOrSeparatedStaff() : [];
  const activeAll = getVisibleStaff();
  const passSetCount = activeAll.filter(x => x.portal_password && String(x.portal_password).trim()).length;
  const schoolMap = new Map(state.schools.map(s => [s.id, s.school_name]));
  const q = (searchQuery || '').toLowerCase();

  const list = retired.filter(r => {
    if (groupFilter !== 'All' && r.group !== groupFilter) return false;
    if (!q) return true;
    return (r.name || '').toLowerCase().includes(q) ||
      (r.personal_no || '').toLowerCase().includes(q) ||
      (r.cnic || '').includes(q) ||
      (schoolMap.get(r.school_id) || '').toLowerCase().includes(q);
  });

  const rowsHtml = list.map(r => {
    const statusLabel = typeof getStaffServiceStatusLabel === 'function' ? getStaffServiceStatusLabel(r) : (r.service_status || 'Retired');
    const retDate = typeof getEffectiveRetirementDate === 'function' ? getEffectiveRetirementDate(r) : calcRetirementDate(r.dob);
    return `
      <tr class="hover:bg-slate-50 border-b border-slate-100 text-xs">
        <td class="px-3 py-2.5 font-mono font-bold text-slate-600">${escapeHtml(r.personal_no)}</td>
        <td class="px-3 py-2.5 font-semibold text-slate-900">${escapeHtml(r.name)}<div class="text-[11px] text-slate-500">${escapeHtml(typeof formatFatherRelation === 'function' ? formatFatherRelation(r.gender, r.parentage) : r.parentage)}</div></td>
        <td class="px-3 py-2.5">${escapeHtml(r.designation)} <span class="text-slate-400">(BPS-${r.bps})</span></td>
        <td class="px-3 py-2.5">${escapeHtml(schoolMap.get(r.school_id) || '-')}</td>
        <td class="px-3 py-2.5 font-mono">${escapeHtml(r.cnic || '-')}</td>
        <td class="px-3 py-2.5">
          <span class="px-2 py-0.5 rounded-full text-[10px] font-bold bg-slate-200 text-slate-700">${escapeHtml(statusLabel)}</span>
          <div class="text-[10px] text-slate-500 mt-0.5">${escapeHtml(formatDateDMY(r.separation_date || retDate) || '-')}</div>
        </td>
        <td class="px-3 py-2.5 text-right whitespace-nowrap">
          <button data-edit-ret-staff="${r.id}" class="px-2 py-1 rounded bg-slate-100 hover:bg-emerald-100 text-slate-700 font-semibold mr-1" title="Edit DOB or Details">Edit</button>
          ${session?.role === 'deo' ? `<button data-restore-staff="${r.id}" class="px-2 py-1 rounded bg-emerald-50 hover:bg-emerald-100 text-emerald-800 font-semibold" title="Set service status back to Active">Restore Active</button>` : ''}
        </td>
      </tr>
    `;
  }).join('');

  document.getElementById('main-content').innerHTML = `
    <div class="space-y-4">
      <div class="flex flex-wrap items-center gap-2">
        <button id="stf-tab-dir" class="px-4 py-2 rounded-xl text-xs font-bold bg-white text-slate-700 border border-slate-200 hover:bg-slate-50">Active Staff (${activeAll.length})</button>
        <button id="stf-tab-pass" class="px-4 py-2 rounded-xl text-xs font-bold bg-white text-slate-700 border border-slate-200 hover:bg-slate-50">Staff Portal Passwords (${passSetCount}/${activeAll.length} Set)</button>
        <button id="stf-tab-ret" class="px-4 py-2 rounded-xl text-xs font-bold bg-slate-800 text-white shadow-sm">Retired / Ex-Staff (${retired.length})</button>
      </div>
      <div class="glass-surface rounded-xl shadow-sm overflow-hidden">
        <div class="p-4 border-b border-slate-200 flex flex-wrap items-center justify-between gap-3">
          <div class="flex flex-wrap items-center gap-2 flex-1">
            <input id="stf-ret-search" value="${escapeHtml(searchQuery)}" placeholder="Search retired/ex-staff by Name, CNIC, Personal No, School..." class="w-full max-w-xs px-3 py-2 border border-slate-300 rounded-lg text-xs outline-none focus:ring-2 focus:ring-emerald-600" />
          </div>
          <div class="text-[11px] text-slate-500">Staff reaching age 60 are automatically archived here (removed from active school rosters &amp; pending counts).</div>
        </div>
        <div class="overflow-x-auto">
          <table class="w-full text-left border-collapse">
            <thead class="bg-slate-50 border-b border-slate-200 text-[11px] font-bold text-slate-600 uppercase">
              <tr>
                <th class="px-3 py-2.5">Personal No</th>
                <th class="px-3 py-2.5">Name &amp; Father's Name</th>
                <th class="px-3 py-2.5">Designation</th>
                <th class="px-3 py-2.5">Last School</th>
                <th class="px-3 py-2.5">CNIC</th>
                <th class="px-3 py-2.5">Status &amp; Date</th>
                <th class="px-3 py-2.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody>${rowsHtml || '<tr><td colspan="7" class="p-6 text-center text-xs text-slate-400">No retired or separated staff records.</td></tr>'}</tbody>
          </table>
        </div>
      </div>
    </div>
  `;

  document.getElementById('stf-tab-dir')?.addEventListener('click', () => { staffActiveTab = 'directory'; renderStaff('', groupFilter, 1); lucide.createIcons(); });
  document.getElementById('stf-tab-pass')?.addEventListener('click', () => { staffActiveTab = 'passwords'; renderStaff('', groupFilter, 1); lucide.createIcons(); });
  document.getElementById('stf-ret-search')?.addEventListener('input', e => {
    const pos = e.target.selectionStart;
    renderRetiredStaffTab(e.target.value, groupFilter);
    const inp = document.getElementById('stf-ret-search');
    if (inp) { inp.focus(); inp.setSelectionRange(pos, pos); }
  });
  document.querySelectorAll('[data-edit-ret-staff]').forEach(b => b.addEventListener('click', () => openStaffModal(b.dataset.editRetStaff)));
  document.querySelectorAll('[data-restore-staff]').forEach(b => b.addEventListener('click', async () => {
    const st = state.staff.find(x => x.id === b.dataset.restoreStaff);
    if (!st) return;
    st.service_status = 'Active';
    st.separation_date = '';
    st.separation_remarks = '';
    if (!st.custom_fields) st.custom_fields = {};
    st.custom_fields.__service_status = 'Active';
    saveState();
    await sbUpdate('staff', st.id, { service_status: 'Active', separation_date: '', separation_remarks: '', custom_fields: st.custom_fields });
    renderRetiredStaffTab(searchQuery, groupFilter);
    toast(isStaffAutoRetired(st) ? 'Status set to Active — note: DOB still shows age 60+; edit DOB if it was a typo.' : `${st.name} restored to Active Staff ✓`, 'info');
  }));
  lucide.createIcons();
}

function openStaffTransferModal(staffId) {
  const st = state.staff.find(x => x.id === staffId);
  if (!st) return;
  const curSch = getSchoolById(st.school_id);
  const todayIso = typeof getTodayIsoPKT === 'function' ? getTodayIsoPKT() : new Date().toISOString().split('T')[0];

  openModal(`Transfer / Promotion / Status — ${st.name}`, `
    <form id="stf-transfer-form" class="space-y-4 text-xs">
      <div class="p-3 rounded-xl bg-slate-50 border border-slate-200 grid grid-cols-1 sm:grid-cols-2 gap-2">
        <div><strong>Employee:</strong> ${escapeHtml(st.name)} (${escapeHtml(typeof formatFatherRelation === 'function' ? formatFatherRelation(st.gender, st.parentage) : st.parentage)})</div>
        <div><strong>Current Post:</strong> ${escapeHtml(st.designation)} (BPS-${st.bps})</div>
        <div class="sm:col-span-2"><strong>Current School:</strong> ${escapeHtml(curSch?.school_name || '-')} (${escapeHtml(curSch?.emis_code || st.emis_code || '')})</div>
      </div>

      <div>
        <label class="block font-bold text-slate-700 mb-1">Action Type *</label>
        <select id="trf-action" class="w-full px-3 py-2 border border-slate-300 rounded-lg font-semibold">
          <option value="Transfer">Transfer to Another School (Muzaffargarh 124 Schools)</option>
          <option value="Retired">Mark Retired (Remove from Active School)</option>
          <option value="Transferred Out">Mark Transferred Out of District</option>
          <option value="Resigned">Mark Resigned / Separated</option>
        </select>
      </div>

      <div id="trf-school-section" class="space-y-3 p-3.5 rounded-xl bg-emerald-50/60 border border-emerald-200">
        <div>
          <label class="block font-bold text-emerald-950 mb-1">New Target School (Muzaffargarh) *</label>
          <select id="trf-new-school" class="w-full px-3 py-2 border border-slate-300 rounded-lg bg-white">
            ${state.schools.map(s => `<option value="${s.id}" ${s.id === st.school_id ? 'selected' : ''}>${escapeHtml(s.emis_code)} — ${escapeHtml(s.school_name)}</option>`).join('')}
          </select>
        </div>
        <div>
          <label class="block font-bold text-emerald-950 mb-1">Date of Joining in New School *</label>
          <input id="trf-join-date" type="date" required value="${todayIso}" class="w-full px-3 py-2 border border-slate-300 rounded-lg bg-white" />
        </div>
        <label class="flex items-center gap-2 pt-1 cursor-pointer font-bold text-indigo-900">
          <input id="trf-is-promo" type="checkbox" class="w-4 h-4 accent-indigo-700" />
          <span>In Case of Promotion (Update Designation, Posted As &amp; BPS)</span>
        </label>
        <div id="trf-promo-fields" class="hidden grid grid-cols-1 sm:grid-cols-3 gap-2.5 pt-2 border-t border-emerald-200">
          <div>
            <label class="block font-semibold text-slate-700 mb-1">New Designation *</label>
            <input id="trf-new-desig" value="${escapeHtml(st.designation || '')}" class="w-full px-2.5 py-2 border border-slate-300 rounded-lg bg-white" />
          </div>
          <div>
            <label class="block font-semibold text-slate-700 mb-1">New Posted As</label>
            <input id="trf-new-posted" value="${escapeHtml(st.posted_as || st.designation || '')}" class="w-full px-2.5 py-2 border border-slate-300 rounded-lg bg-white" />
          </div>
          <div>
            <label class="block font-semibold text-slate-700 mb-1">New BPS *</label>
            <input id="trf-new-bps" type="number" min="1" max="22" value="${Number(st.bps || 14)}" class="w-full px-2.5 py-2 border border-slate-300 rounded-lg bg-white" />
          </div>
        </div>
      </div>

      <div id="trf-sep-section" class="hidden space-y-3 p-3.5 rounded-xl bg-amber-50/70 border border-amber-200">
        <div>
          <label class="block font-bold text-amber-950 mb-1">Effective Date *</label>
          <input id="trf-sep-date" type="date" value="${todayIso}" class="w-full px-3 py-2 border border-slate-300 rounded-lg bg-white" />
        </div>
      </div>

      <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div>
          <label class="block font-semibold text-slate-600 mb-1">Order / Notification No. (Optional)</label>
          <input id="trf-order-no" placeholder="e.g. 1425/DEO(SE)/MZG" class="w-full px-3 py-2 border border-slate-300 rounded-lg" />
        </div>
        <div>
          <label class="block font-semibold text-slate-600 mb-1">Order Date (Optional)</label>
          <input id="trf-order-date" type="date" class="w-full px-3 py-2 border border-slate-300 rounded-lg" />
        </div>
      </div>
      <div>
        <label class="block font-semibold text-slate-600 mb-1">Remarks (Optional)</label>
        <input id="trf-remarks" placeholder="Optional transfer / promotion / relieving note..." class="w-full px-3 py-2 border border-slate-300 rounded-lg" />
      </div>
      <div class="flex justify-end gap-2 pt-3 border-t border-slate-200">
        <button type="button" onclick="closeModal()" class="px-4 py-2 rounded-lg border border-slate-300 font-semibold">Cancel</button>
        <button type="submit" class="px-5 py-2 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white font-bold">Save &amp; Update Record</button>
      </div>
    </form>
  `, 'max-w-xl');

  document.getElementById('trf-action').addEventListener('change', e => {
    const isTrf = e.target.value === 'Transfer';
    document.getElementById('trf-school-section').classList.toggle('hidden', !isTrf);
    document.getElementById('trf-sep-section').classList.toggle('hidden', isTrf);
    document.getElementById('trf-join-date').required = isTrf;
  });
  document.getElementById('trf-is-promo').addEventListener('change', e => {
    document.getElementById('trf-promo-fields').classList.toggle('hidden', !e.target.checked);
  });

  document.getElementById('stf-transfer-form').addEventListener('submit', async e => {
    e.preventDefault();
    const action = document.getElementById('trf-action').value;
    const orderNo = document.getElementById('trf-order-no').value.trim();
    const orderDate = document.getElementById('trf-order-date').value || '';
    const remarks = document.getElementById('trf-remarks').value.trim();
    if (!st.custom_fields) st.custom_fields = {};

    const hist = {
      id: crypto.randomUUID ? crypto.randomUUID() : ('trf-' + Date.now()),
      staff_id: st.id,
      staff_name: st.name,
      personal_no: st.personal_no || '',
      cnic_no: st.cnic || '',
      action_type: action,
      from_school_id: st.school_id || '',
      from_emis_code: curSch?.emis_code || st.emis_code || '',
      from_school_name: curSch?.school_name || '',
      to_school_id: st.school_id || '',
      to_emis_code: curSch?.emis_code || st.emis_code || '',
      to_school_name: curSch?.school_name || '',
      old_designation: st.designation || '',
      new_designation: st.designation || '',
      old_bps: Number(st.bps || 0),
      new_bps: Number(st.bps || 0),
      joining_date: '',
      order_no: orderNo,
      order_date: orderDate,
      remarks,
      recorded_at: new Date().toISOString()
    };

    if (action === 'Transfer') {
      const targetSchId = document.getElementById('trf-new-school').value;
      const targetSch = getSchoolById(targetSchId);
      const joinDate = document.getElementById('trf-join-date').value;
      const isPromo = document.getElementById('trf-is-promo').checked;
      if (!targetSch) return toast('Please select target school', 'error');
      if (!joinDate) return toast('New School Date of Joining is required', 'error');

      const emisPrefix = String(targetSch.emis_code || '').slice(0, 4);
      const tehsilMap = { '3231': 'Alipur', '3232': 'Kot Addu', '3233': 'Muzaffargarh', '3234': 'Jatoi' };
      const newTehsil = tehsilMap[emisPrefix] || st.tehsil || 'Muzaffargarh';

      st.school_id = targetSch.id;
      st.emis_code = targetSch.emis_code;
      st.tehsil = newTehsil;
      st.ddo_code = targetSch.ddo_code || st.ddo_code;
      st.present_school_date = joinDate;
      st.assigned_classes = [];

      const patch = {
        school_id: st.school_id,
        emis_code: st.emis_code,
        tehsil: st.tehsil,
        ddo_code: st.ddo_code,
        date_of_joining_present_school: joinDate,
        assigned_classes: []
      };

      if (isPromo) {
        const nd = document.getElementById('trf-new-desig').value.trim() || st.designation;
        const np = document.getElementById('trf-new-posted').value.trim() || nd;
        const nb = Math.min(22, Math.max(1, Number(document.getElementById('trf-new-bps').value || st.bps)));
        st.designation = nd;
        st.posted_as = np;
        st.bps = nb;
        st.current_post_date = joinDate;
        st.channel = 'Promotee';
        patch.designation = nd;
        patch.posted_as = np;
        patch.bps = nb;
        patch.current_post_joining_date = joinDate;
        patch.appointment_channel = 'Promotee';
        hist.action_type = 'Transfer & Promotion';
        hist.new_designation = nd;
        hist.new_bps = nb;
      }

      hist.to_school_id = targetSch.id;
      hist.to_emis_code = targetSch.emis_code;
      hist.to_school_name = targetSch.school_name;
      hist.joining_date = joinDate;

      await sbUpdate('staff', st.id, patch);
    } else {
      const sepDate = document.getElementById('trf-sep-date').value || todayIso;
      st.service_status = action;
      st.separation_date = sepDate;
      st.separation_remarks = remarks;
      st.custom_fields.__service_status = action;
      st.custom_fields.__separation_date = sepDate;
      st.custom_fields.__separation_remarks = remarks;
      hist.joining_date = sepDate;
      await sbUpdate('staff', st.id, {
        service_status: action,
        separation_date: sepDate,
        separation_remarks: remarks,
        custom_fields: st.custom_fields
      });
    }

    if (!Array.isArray(state.staffTransferHistory)) state.staffTransferHistory = [];
    state.staffTransferHistory.unshift(hist);
    sbWrite('staff_transfer_history', hist).catch(() => {});
    saveState();
    closeModal();
    renderStaff();
    lucide.createIcons();
    toast(action === 'Transfer' ? `${st.name} transferred & updated ✓` : `${st.name} moved to Retired / Ex-Staff archive ✓`);
  });
}
