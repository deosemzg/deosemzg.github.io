// ============================================================================
// 4. VACANCY POSITION MODULE
// ============================================================================

function buildStaffProfileSections(r) {
  const sch = getSchoolById(r.school_id);
  const retDate = formatDateDMY(calcRetirementDate(r.dob));
  const totalAge = calcTotalAge(r.dob);
  const sections = [
    {
      title: '1. Official & Posting Details',
      rows: [
        ['Personal No', r.personal_no || '-'],
        ['School Name', sch ? `${sch.school_name} (${sch.emis_code})` : '-'],
        ['DDO Code', r.ddo_code || sch?.ddo_code || '-'],
        ['Staff Group', r.group || '-'],
        ['Designation', r.designation || '-'],
        ['Posted As', r.posted_as || '-'],
        ['BPS', `BPS-${String(r.bps || 14).padStart(2, '0')}`],
        ['District / Tehsil / Markaz', `${r.district || 'Muzaffargarh'} / ${r.tehsil || 'Muzaffargarh'}${r.markaz ? ' / ' + r.markaz : ''}`]
      ]
    },
    {
      title: '2. Personal & Contact Information',
      rows: [
        ['Full Name', r.name || '-'],
        ['Father / Husband Name', r.parentage || '-'],
        ['Gender', r.gender || '-'],
        ['CNIC No', r.cnic || '-'],
        ['Date of Birth', formatDateDMY(r.dob) || '-'],
        ['Current Age', totalAge || '-'],
        ['Retirement Date (60Y-1D)', retDate || '-'],
        ['Cell / WhatsApp No', `${r.cell_no || '-'}${r.whatsapp_no ? ' / ' + r.whatsapp_no : ''}`],
        ['Email Address', r.email || '-'],
        ['Present Home Address', r.address || '-']
      ]
    },
    {
      title: '3. Service, Joining & Appointment History',
      rows: [
        ['Employment Type', r.employment_type || '-'],
        ['Appointment Channel', r.channel || '-'],
        ['Mode of Appointment', r.mode_of_appointment || '-'],
        ['Date of Entry in Govt Service', formatDateDMY(r.govt_entry_date) || '-'],
        ['1st Joining SED As', r.first_sed_as || '-'],
        ['Date of Regularization', formatDateDMY(r.regular_date) || '-'],
        ['Present School Joining Date', formatDateDMY(r.present_school_date) || '-'],
        ['Current Post Joining Date', formatDateDMY(r.current_post_date) || '-'],
        ...(r.group === 'STI' ? [['Contract Period', `${formatDateDMY(r.contract_start) || '-'} to ${formatDateDMY(r.contract_end) || '-'}`]] : []),
        ...(r.channel === 'Promotee' ? [['Promotion Actualization Date', formatDateDMY(r.promo_date) || '-'], ['Promoted School', r.promo_school || '-']] : [])
      ]
    },
    {
      title: '4. Qualifications & Banking',
      rows: [
        ['Academic Qualification', r.academic_qual || '-'],
        ['Subject', r.subject || '-'],
        ['Professional Qualification', r.prof_qual || '-'],
        ['GP Fund No', r.group === 'STI' ? 'N/A (STI Contract)' : (r.gp_fund_no || '-')],
        ['Salary Bank', r.bank_name || '-'],
        ['IBAN', r.iban || '-']
      ]
    }
  ];

  // Dynamically include all Custom Fields (and any future non-standard fields)
  const cfEntries = Object.entries(r.custom_fields || {}).filter(([k]) => String(k).trim());
  const knownKeys = new Set(['id','personal_no','school_id','markaz','district','tehsil','group','name','parentage','gender','designation','posted_as','bps','academic_qual','subject','prof_qual','dob','govt_entry_date','first_sed_as','employment_type','contract_start','contract_end','regular_date','present_school_date','channel','promo_date','promo_school','current_post_date','cell_no','whatsapp_no','cnic','email','gp_fund_no','bank_name','iban','ddo_code','address','mode_of_appointment','custom_fields']);
  const extraEntries = Object.entries(r).filter(([k, v]) => !knownKeys.has(k) && v !== null && v !== undefined && String(v).trim() !== '' && typeof v !== 'object');
  const dynamicRows = [
    ...cfEntries.map(([k, v]) => [k, String(v ?? '-')]),
    ...extraEntries.map(([k, v]) => [k.replace(/_/g, ' ').replace(/\b\w/g, c => c.toUpperCase()), String(v)])
  ];
  if (dynamicRows.length > 0) {
    sections.push({ title: '5. Additional / Custom Fields', rows: dynamicRows });
  }
  return { sch, sections };
}

function drawStaffProfileOnDoc(doc, r) {
  const { sch, sections } = buildStaffProfileSections(r);
  const pageW = doc.internal.pageSize.getWidth();
  const pageH = doc.internal.pageSize.getHeight();
  const margin = 36;

  // Header Band
  doc.setFillColor(6, 78, 59);
  doc.rect(0, 0, pageW, 74, 'F');
  if (cachedLogoDataUrl) {
    try { doc.addImage(cachedLogoDataUrl, 'JPEG', margin, 14, 46, 46); } catch (e) {}
  }
  const textX = cachedLogoDataUrl ? margin + 56 : margin;
  doc.setTextColor(255, 255, 255);
  doc.setFontSize(13);
  doc.setFont(undefined, 'bold');
  doc.text('DISTRICT EDUCATION AUTHORITY (SECONDARY) MUZAFFARGARH', textX, 28);
  doc.setFontSize(10);
  doc.setFont(undefined, 'normal');
  doc.text('OFFICIAL STAFF SERVICE PROFILE', textX, 43);
  doc.setFontSize(8.5);
  doc.text(sch ? `${sch.school_name} (EMIS: ${sch.emis_code})` : 'District Education Authority Muzaffargarh', textX, 57);

  // Staff Banner
  doc.setFillColor(240, 253, 244);
  doc.setDrawColor(167, 243, 208);
  doc.roundedRect(margin, 84, pageW - margin * 2, 34, 4, 4, 'FD');
  doc.setTextColor(6, 78, 59);
  doc.setFontSize(11);
  doc.setFont(undefined, 'bold');
  doc.text(`${r.name || 'Staff Member'} (${r.designation || ''} — BPS-${String(r.bps || 14).padStart(2, '0')})`, margin + 10, 99);
  doc.setFontSize(8.5);
  doc.setFont(undefined, 'normal');
  doc.setTextColor(51, 65, 85);
  doc.text(`Personal No: ${r.personal_no || '-'}   |   CNIC: ${r.cnic || '-'}   |   Group: ${r.group || '-'}`, margin + 10, 112);

  let y = 128;
  sections.forEach(sec => {
    const body = [];
    for (let i = 0; i < sec.rows.length; i += 2) {
      const left = sec.rows[i];
      const right = sec.rows[i + 1] || ['', ''];
      body.push([left[0], String(left[1] || '-'), right[0], String(right[1] || '')]);
    }
    doc.autoTable({
      startY: y,
      head: [[{ content: sec.title, colSpan: 4, styles: { fillColor: [15, 23, 42], textColor: 255, fontSize: 8.5, fontStyle: 'bold', halign: 'left' } }]],
      body,
      theme: 'grid',
      margin: { left: margin, right: margin },
      styles: { fontSize: 7.8, cellPadding: 3.5, textColor: [30, 41, 59], lineColor: [226, 232, 240] },
      columnStyles: {
        0: { fontStyle: 'bold', fillColor: [248, 250, 252], cellWidth: 110 },
        1: { cellWidth: (pageW - margin * 2 - 220) / 2 },
        2: { fontStyle: 'bold', fillColor: [248, 250, 252], cellWidth: 110 },
        3: { cellWidth: (pageW - margin * 2 - 220) / 2 }
      }
    });
    y = doc.lastAutoTable.finalY + 8;
  });

  doc.setFontSize(7.5);
  doc.setTextColor(100, 116, 139);
  doc.text(`Generated via DEA (SE) Muzaffargarh Portal on ${formatDateDMY(new Date().toISOString().slice(0, 10))}`, margin, pageH - 22);
  doc.text('Head of Institution Signature & Stamp: ________________________', pageW - margin, pageH - 22, { align: 'right' });
}

function exportSingleStaffProfilePDF(r) {
  const { jsPDF } = window.jspdf;
  const doc = new jsPDF('p', 'pt', 'a4');
  drawStaffProfileOnDoc(doc, r);
  const safeName = (r.name || 'Staff').replace(/[^a-z0-9]/gi, '_');
  doc.save(`Profile_${safeName}_${r.personal_no || 'Record'}.pdf`);
  toast('Staff Profile PDF downloaded');
}

function exportStaffProfilesPDF(staffList) {
  const { jsPDF } = window.jspdf;
  const doc = new jsPDF('p', 'pt', 'a4');
  toast(`Generating ${staffList.length} separate profile pages...`, 'info');
  staffList.forEach((r, idx) => {
    if (idx > 0) doc.addPage();
    drawStaffProfileOnDoc(doc, r);
  });
  doc.save(`Staff_Profiles_${staffList.length}_Records_${new Date().toISOString().slice(0, 10)}.pdf`);
  toast(`Downloaded ${staffList.length} staff profiles (separate pages)`);
}

function openStaffProfileModal(id) {
  const r = state.staff.find(x => x.id === id);
  if (!r) return;
  const { sch, sections } = buildStaffProfileSections(r);
  const sectionsHtml = sections.map(sec => `
    <div class="border border-slate-200 rounded-xl overflow-hidden">
      <div class="bg-slate-900 text-white px-3.5 py-2 text-xs font-bold">${escapeHtml(sec.title)}</div>
      <div class="grid grid-cols-1 sm:grid-cols-2 divide-y sm:divide-y-0 sm:gap-px bg-slate-200">
        ${sec.rows.map(([k, v]) => `
          <div class="bg-white px-3 py-2 flex justify-between gap-2 text-xs">
            <span class="font-semibold text-slate-500">${escapeHtml(k)}</span>
            <span class="font-bold text-slate-900 text-right">${escapeHtml(String(v || '-'))}</span>
          </div>
        `).join('')}
      </div>
    </div>
  `).join('');

  openModal(`Staff Profile — ${r.name}`, `
    <div class="space-y-4">
      <div class="p-4 rounded-xl bg-emerald-50 border border-emerald-200 flex flex-wrap items-center justify-between gap-3">
        <div>
          <div class="text-base font-extrabold text-emerald-950">${escapeHtml(r.name)} <span class="text-xs font-bold text-emerald-700">(${escapeHtml(r.designation)} · BPS-${String(r.bps || 14).padStart(2, '0')})</span></div>
          <div class="text-xs text-slate-600 mt-0.5">${escapeHtml(sch ? `${sch.school_name} (${sch.emis_code})` : '')} · Personal No: <strong>${escapeHtml(r.personal_no)}</strong></div>
        </div>
        <button id="prof-dl-pdf" class="px-4 py-2 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold flex items-center gap-1.5">
          <i data-lucide="download" class="w-3.5 h-3.5"></i> Download Profile PDF
        </button>
      </div>
      ${sectionsHtml}
    </div>
  `, () => {
    document.getElementById('prof-dl-pdf')?.addEventListener('click', () => exportSingleStaffProfilePDF(r));
  });
}

const VACANCY_COLS = [
  { label: 'EMIS Code', get: v => getSchoolById(v.school_id)?.emis_code || '' },
  { label: 'School Name', get: v => getSchoolById(v.school_id)?.school_name || '' },
  { label: 'Sanctioned Post Name', get: v => v.post_name },
  { label: 'BPS', get: v => 'BPS-' + String(v.bps || 14).padStart(2, '0') },
  { label: 'Sanctioned Count', get: v => v.sanctioned },
  { label: 'Working', get: v => v.working },
  { label: 'Vacant (Auto)', get: v => Number(v.sanctioned) - Number(v.working) }
];

let vacancyPage = 1;
const NON_TEACHING_POST_RE = /(clerk|superintendent|assistant|lab\s*attendant|lab\s*asst|laboratory|naib\s*qasid|qasid|peon|chowkidar|watchman|sweeper|sanitary|mali|gardener|driver|security|guard|librarian|accountant|stenographer|data\s*entry|computer\s*operator|store\s*keeper|daftari|class\s*iv|class-iv|bulawi|water\s*carrier|cook|cleaner|gate\s*keeper|khakrob|non[\s-]*teaching)/i;

function getVacancyCategory(v) {
  if (v && (v.staff_category === 'Teaching' || v.staff_category === 'Non-Teaching')) return v.staff_category;
  return NON_TEACHING_POST_RE.test(String(v?.post_name || '')) ? 'Non-Teaching' : 'Teaching';
}

function sortVacanciesTopBpsFirst(arr) {
  return arr.slice().sort((a, b) => {
    const bpsDiff = Number(b.bps || 0) - Number(a.bps || 0);
    if (bpsDiff !== 0) return bpsDiff;
    return String(a.post_name || '').localeCompare(String(b.post_name || ''));
  });
}

let vacancyCatFilter = 'All';

const VACANCY_PAGE_SIZE = 50;
let vacancySearchTimer = null;

function renderVacancies(searchQuery = '', page = 1, catFilter = vacancyCatFilter) {
  vacancyPage = page;
  vacancyCatFilter = catFilter || 'All';
  const q = searchQuery.toLowerCase();
  const schoolMap = new Map(state.schools.map(s => [s.id, s.school_name]));
  const rawList = getVisibleVacancies().filter(v => {
    if (vacancyCatFilter !== 'All' && getVacancyCategory(v) !== vacancyCatFilter) return false;
    if (!q) return true;
    const sch = schoolMap.get(v.school_id) || '';
    return (v.post_name || '').toLowerCase().includes(q) || sch.toLowerCase().includes(q) || getVacancyCategory(v).toLowerCase().includes(q);
  });
  const list = sortVacanciesTopBpsFirst(rawList);

  const totSanc = list.reduce((s, v) => s + Number(v.sanctioned || 0), 0);
  const totWork = list.reduce((s, v) => s + Number(v.working || 0), 0);
  const totVac = totSanc - totWork;

  const totalPages = Math.max(1, Math.ceil(list.length / VACANCY_PAGE_SIZE));
  if (vacancyPage > totalPages) vacancyPage = totalPages;
  const startIdx = (vacancyPage - 1) * VACANCY_PAGE_SIZE;
  const pageItems = list.slice(startIdx, startIdx + VACANCY_PAGE_SIZE);

  const rowsHtml = pageItems.map((v, i) => {
    const vacant = Number(v.sanctioned) - Number(v.working);
    return `
      <tr class="hover:bg-slate-50 border-b border-slate-100 text-xs">
        <td class="px-3 py-2.5 font-mono text-slate-500">${startIdx + i + 1}</td>
        <td class="px-3 py-2.5 font-semibold text-slate-900">${escapeHtml(schoolMap.get(v.school_id) || '')}</td>
        <td class="px-3 py-2.5 font-medium">${escapeHtml(v.post_name)} <span class="ml-1 px-1.5 py-0.5 rounded text-[9px] font-bold ${getVacancyCategory(v)==='Teaching'?'bg-emerald-50 text-emerald-700':'bg-blue-50 text-blue-700'}">${getVacancyCategory(v)}</span></td>
        <td class="px-3 py-2.5 font-mono">BPS-${String(v.bps || 14).padStart(2, '0')}</td>
        <td class="px-3 py-2.5 text-center font-bold">${v.sanctioned}</td>
        <td class="px-3 py-2.5 text-center font-bold text-emerald-700">${v.working}</td>
        <td class="px-3 py-2.5 text-center"><span class="px-2 py-0.5 rounded-full font-bold ${vacant > 0 ? 'bg-amber-100 text-amber-800' : 'bg-slate-100 text-slate-600'}">${vacant}</span></td>
        <td class="px-3 py-2.5 text-right">
          <button data-edit-vac="${v.id}" class="px-2 py-1 rounded bg-slate-100 hover:bg-emerald-100 text-slate-700 font-semibold mr-1">Edit</button>
          <button data-del-vac="${v.id}" class="px-2 py-1 rounded bg-rose-50 hover:bg-rose-100 text-rose-700 font-semibold">Delete</button>
        </td>
      </tr>
    `;
  }).join('');

  document.getElementById('main-content').innerHTML = `
    <div class="glass-surface rounded-xl shadow-sm overflow-hidden">
      <div class="p-4 border-b border-slate-200 flex flex-wrap items-center justify-between gap-3">
        <div class="flex flex-wrap items-center gap-2 flex-1">
          <input id="vac-search" value="${escapeHtml(searchQuery)}" placeholder="Search Post or School for Totals..." class="w-full max-w-xs px-3 py-2 border border-slate-300 rounded-lg text-xs outline-none focus:ring-2 focus:ring-emerald-600" />
          <select id="vac-cat-filter" class="px-3 py-2 border border-slate-300 rounded-lg text-xs bg-white font-semibold">
            <option value="All" ${vacancyCatFilter==='All'?'selected':''}>All Posts (Teaching + Non-Teaching)</option>
            <option value="Teaching" ${vacancyCatFilter==='Teaching'?'selected':''}>Teaching Staff Only</option>
            <option value="Non-Teaching" ${vacancyCatFilter==='Non-Teaching'?'selected':''}>Non-Teaching Staff Only</option>
          </select>
        </div>
        <div class="flex flex-wrap items-center gap-2">
          <button id="vac-template-btn" class="px-3 py-2 rounded-lg border border-emerald-600 text-emerald-700 hover:bg-emerald-50 text-xs font-semibold">Excel Template</button>
          <button id="vac-import-btn" class="px-3 py-2 rounded-lg border border-emerald-600 text-emerald-700 hover:bg-emerald-50 text-xs font-semibold">Import Excel</button>
          <button id="vac-custom-exp" class="px-3 py-2 rounded-lg border border-slate-300 hover:bg-slate-50 text-xs font-semibold text-slate-700">Custom Export</button>
          <button id="vac-exp-excel" class="px-3 py-2 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-semibold">Excel</button>
          <button id="vac-exp-pdf" class="px-3 py-2 rounded-lg bg-slate-800 hover:bg-slate-900 text-white text-xs font-semibold">PDF</button>
          <button id="vac-add-btn" class="px-3 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold">+ Add Post</button>
        </div>
      </div>
      <div class="overflow-x-auto">
        <table class="w-full text-left border-collapse">
          <thead class="bg-slate-50 border-b border-slate-200 text-[11px] font-bold text-slate-600 uppercase">
            <tr>
              <th class="px-3 py-2.5">Sr.</th>
              <th class="px-3 py-2.5">School Name</th>
              <th class="px-3 py-2.5">Sanctioned Post Name</th>
              <th class="px-3 py-2.5">BPS</th>
              <th class="px-3 py-2.5 text-center">Sanctioned</th>
              <th class="px-3 py-2.5 text-center">Working</th>
              <th class="px-3 py-2.5 text-center">Vacant (Auto)</th>
              <th class="px-3 py-2.5 text-right">Actions</th>
            </tr>
          </thead>
          <tbody>${rowsHtml || '<tr><td colspan="8" class="p-6 text-center text-xs text-slate-400">No vacancy records.</td></tr>'}</tbody>
          <tfoot class="bg-emerald-50/80 border-t-2 border-emerald-200 text-xs font-extrabold text-emerald-950">
            <tr>
              <td colspan="4" class="px-3 py-2.5 text-right uppercase">Total (${list.length} Rows):</td>
              <td class="px-3 py-2.5 text-center">${totSanc}</td>
              <td class="px-3 py-2.5 text-center text-emerald-700">${totWork}</td>
              <td class="px-3 py-2.5 text-center text-amber-800">${totVac}</td>
              <td></td>
            </tr>
          </tfoot>
        </table>
      </div>
      <div class="px-4 py-3 border-t border-slate-200 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-600">
        <span>Showing <strong>${list.length ? startIdx + 1 : 0}–${Math.min(startIdx + VACANCY_PAGE_SIZE, list.length)}</strong> of <strong>${list.length}</strong> vacancy rows</span>
        <div class="flex items-center gap-2">
          <button id="vac-prev-pg" ${vacancyPage<=1?'disabled':''} class="px-3 py-1 rounded-lg border border-slate-300 disabled:opacity-40 hover:bg-slate-100 font-semibold">Previous</button>
          <span>Page <strong>${vacancyPage}</strong> of <strong>${totalPages}</strong></span>
          <button id="vac-next-pg" ${vacancyPage>=totalPages?'disabled':''} class="px-3 py-1 rounded-lg border border-slate-300 disabled:opacity-40 hover:bg-slate-100 font-semibold">Next</button>
        </div>
      </div>
    </div>
  `;

  document.getElementById('vac-search').addEventListener('input', e => {
    const val = e.target.value;
    const pos = e.target.selectionStart;
    clearTimeout(vacancySearchTimer);
    vacancySearchTimer = setTimeout(() => {
      renderVacancies(val, 1);
      const inp = document.getElementById('vac-search');
      if (inp) { inp.focus(); inp.setSelectionRange(pos, pos); }
      lucide.createIcons();
    }, 180);
  });
  document.getElementById('vac-prev-pg').addEventListener('click', () => renderVacancies(searchQuery, vacancyPage - 1));
  document.getElementById('vac-next-pg').addEventListener('click', () => renderVacancies(searchQuery, vacancyPage + 1));
  document.getElementById('vac-add-btn').addEventListener('click', () => openVacancyModal(null));
  document.getElementById('vac-template-btn').addEventListener('click', downloadVacancyTemplate);
  document.getElementById('vac-import-btn').addEventListener('click', () => openImportModal('Vacancy Position', async rows => {
    let added = 0;
    const batch = [];
    rows.forEach(r => {
      const emis = String(r['EMIS Code'] || r.emis_code || '').trim();
      const sch = state.schools.find(s => s.emis_code === emis) || getVisibleSchools()[0];
      if (!sch) return;
      const rec = {
        id: crypto.randomUUID ? crypto.randomUUID() : ('vac-' + Date.now() + Math.random()),
        school_id: sch.id,
        post_name: r['Sanctioned Post Name'] || r.post_name || 'SST (Sci)',
        bps: Math.min(22, Math.max(1, parseInt(String(r['BPS'] || r.bps || '14').replace(/\D/g, ''), 10) || 14)),
        sanctioned: Number(r['Sanctioned Count'] || r.sanctioned || 1),
        working: Number(r['Working'] || r.working || 0)
      };
      state.vacancies.push(rec);
      batch.push({ id: rec.id, school_id: rec.school_id, emis_code: sch.emis_code, sanctioned_post_name: rec.post_name, bps: rec.bps, staff_category: rec.staff_category, sanctioned_count: rec.sanctioned, working_count: rec.working });
      added++;
    });
    if (isLiveMode && sbClient && batch.length) {
      const dedupVac = Array.from(new Map(batch.map(x => [`${x.school_id}__${x.sanctioned_post_name}`, x])).values());
      const { error } = await sbClient.from('vacancy_positions').upsert(dedupVac, { onConflict: 'school_id,sanctioned_post_name' });
      if (error) toast('Vacancy Supabase sync error: ' + error.message, 'error');
      else await syncFromSupabase();
    }
    saveState();
    renderVacancies();
    toast(`Imported ${added} vacancy row(s)`);
  }));
  document.getElementById('vac-cat-filter').addEventListener('change', e => renderVacancies(document.getElementById('vac-search').value, 1, e.target.value));
  document.getElementById('vac-exp-excel').addEventListener('click', () => {
    const sorted = sortVacanciesTopBpsFirst(list);
    const catTag = vacancyCatFilter === 'All' ? 'All' : vacancyCatFilter.replace('-', '_');
    const rows = sorted.map((v, i) => ({
      'Sr. No': i + 1,
      'School Name': schoolMap.get(v.school_id) || '',
      'Category': getVacancyCategory(v),
      'Sanctioned Post Name': v.post_name,
      'BPS': `BPS-${String(v.bps || 14).padStart(2, '0')}`,
      'Sanctioned': Number(v.sanctioned || 0),
      'Working': Number(v.working || 0),
      'Vacant': Number(v.sanctioned || 0) - Number(v.working || 0)
    }));
    rows.push({ 'Sr. No': '', 'School Name': 'TOTAL', 'Category': '', 'Sanctioned Post Name': `${sorted.length} Posts`, 'BPS': '', 'Sanctioned': totSanc, 'Working': totWork, 'Vacant': totVac });
    exportToExcel(`Vacancy_Position_${catTag}`, rows);
  });
  document.getElementById('vac-exp-pdf').addEventListener('click', () => {
    const sorted = sortVacanciesTopBpsFirst(list);
    const catLabel = vacancyCatFilter === 'All' ? 'Teaching & Non-Teaching' : `${vacancyCatFilter} Staff`;
    const catTag = vacancyCatFilter === 'All' ? 'All' : vacancyCatFilter.replace('-', '_');
    const isSingleSchool = session?.role === 'school';
    const headers = isSingleSchool
      ? ['Sr.', 'Sanctioned Post Name', 'Category', 'BPS', 'Sanctioned', 'Working', 'Vacant']
      : ['Sr.', 'School Name', 'Sanctioned Post Name', 'Category', 'BPS', 'Sanctioned', 'Working', 'Vacant'];
    const body = sorted.map((v, i) => {
      const vac = Number(v.sanctioned || 0) - Number(v.working || 0);
      return isSingleSchool
        ? [i + 1, v.post_name, getVacancyCategory(v), `BPS-${String(v.bps || 14).padStart(2, '0')}`, v.sanctioned, v.working, vac]
        : [i + 1, schoolMap.get(v.school_id) || '', v.post_name, getVacancyCategory(v), `BPS-${String(v.bps || 14).padStart(2, '0')}`, v.sanctioned, v.working, vac];
    });
    body.push(isSingleSchool
      ? ['', 'TOTAL', '', '', totSanc, totWork, totVac]
      : ['', 'TOTAL', `${sorted.length} Posts`, '', '', totSanc, totWork, totVac]);
    exportToPDF(`Vacancy Position (${catLabel} — Top BPS First)`, headers, body, `Vacancy_Position_${catTag}`);
  });
  document.getElementById('vac-custom-exp').addEventListener('click', () => openCustomExportModal('Vacancy Position', VACANCY_COLS, () => list, 'Vacancy_Custom'));
  document.querySelectorAll('[data-edit-vac]').forEach(b => b.addEventListener('click', () => openVacancyModal(b.dataset.editVac)));
  document.querySelectorAll('[data-del-vac]').forEach(b => b.addEventListener('click', () => {
    confirmAction('Delete Vacancy Row', 'Remove this sanctioned post entry?', () => {
      sbRemove('vacancy_positions', b.dataset.delVac);
      state.vacancies = state.vacancies.filter(x => x.id !== b.dataset.delVac);
      saveState();
      renderVacancies();
      toast('Vacancy removed');
    });
  }));
}

function openVacancyModal(vacId) {
  const visSchools = getVisibleSchools();
  const v = vacId ? state.vacancies.find(x => x.id === vacId) : { school_id: visSchools[0]?.id || '', post_name: 'SST (Sci)', bps: 16, sanctioned: 1, working: 0 };
  const schOpts = visSchools.map(s => `<option value="${s.id}" ${v.school_id===s.id?'selected':''}>${escapeHtml(s.school_name)}</option>`).join('');
  const postOpts = state.customLookups.designations.map(d => `<option value="${escapeHtml(d)}" ${v.post_name===d?'selected':''}>${escapeHtml(d)}</option>`).join('');
  const bpsOpts = Array.from({length: 22}, (_, i) => i + 1).map(b => `<option value="${b}" ${Number(v.bps||14)===b?'selected':''}>BPS-${String(b).padStart(2,'0')}</option>`).join('');

  openModal(vacId ? 'Edit Vacancy Position' : 'Add Sanctioned Post', `
    <form id="vac-form" class="space-y-4 text-xs">
      <div>
        <label class="block font-semibold text-slate-600 mb-1">School</label>
        <select id="vf-school" class="w-full px-3 py-2 border border-slate-300 rounded-lg">${schOpts}</select>
      </div>
      <div class="grid grid-cols-3 gap-3">
        <div class="col-span-2">
          <label class="block font-semibold text-slate-600 mb-1">Sanctioned Post Name</label>
          <select id="vf-post" class="w-full px-3 py-2 border border-slate-300 rounded-lg">${postOpts}</select>
        </div>
        <div>
          <label class="block font-semibold text-slate-600 mb-1">BPS (01–22)</label>
          <select id="vf-bps" class="w-full px-3 py-2 border border-slate-300 rounded-lg">${bpsOpts}</select>
        </div>
      </div>
      <div>
        <label class="block font-semibold text-slate-600 mb-1">Staff Category</label>
        <select id="vf-cat" class="w-full px-3 py-2 border border-slate-300 rounded-lg">
          <option value="Teaching" ${getVacancyCategory(v)==='Teaching'?'selected':''}>Teaching</option>
          <option value="Non-Teaching" ${getVacancyCategory(v)==='Non-Teaching'?'selected':''}>Non-Teaching</option>
        </select>
      </div>
      <div class="grid grid-cols-3 gap-3">
        <div>
          <label class="block font-semibold text-slate-600 mb-1">Sanctioned Count</label>
          <input id="vf-sanc" type="number" min="0" value="${v.sanctioned}" class="w-full px-3 py-2 border border-slate-300 rounded-lg" />
        </div>
        <div>
          <label class="block font-semibold text-slate-600 mb-1">Working Count</label>
          <input id="vf-work" type="number" min="0" value="${v.working}" class="w-full px-3 py-2 border border-slate-300 rounded-lg" />
        </div>
        <div>
          <label class="block font-semibold text-slate-600 mb-1">Vacant (Auto)</label>
          <input id="vf-vac" readonly class="w-full px-3 py-2 border border-slate-200 bg-slate-100 rounded-lg font-bold text-amber-800" />
        </div>
      </div>
      <div class="flex justify-end pt-3 border-t border-slate-200">
        <button type="submit" class="px-5 py-2 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white font-semibold">Save Vacancy</button>
      </div>
    </form>
  `, 'max-w-lg');

  function syncVac() {
    document.getElementById('vf-vac').value = Number(document.getElementById('vf-sanc').value || 0) - Number(document.getElementById('vf-work').value || 0);
  }
  syncVac();
  document.getElementById('vf-post').addEventListener('change', e => { document.getElementById('vf-cat').value = getVacancyCategory({ post_name: e.target.value }); });
  document.getElementById('vf-sanc').addEventListener('input', syncVac);
  document.getElementById('vf-work').addEventListener('input', syncVac);

  document.getElementById('vac-form').addEventListener('submit', e => {
    e.preventDefault();
    const rec = {
      id: vacId || (crypto.randomUUID ? crypto.randomUUID() : ('vac-' + Date.now())),
      school_id: document.getElementById('vf-school').value,
      post_name: document.getElementById('vf-post').value,
      bps: Number(document.getElementById('vf-bps').value || 14),
      staff_category: document.getElementById('vf-cat').value || 'Teaching',
      sanctioned: Number(document.getElementById('vf-sanc').value || 0),
      working: Number(document.getElementById('vf-work').value || 0)
    };
    if (vacId) {
      const idx = state.vacancies.findIndex(x => x.id === vacId);
      state.vacancies[idx] = rec;
    } else {
      state.vacancies.push(rec);
    }
    const schObj = getSchoolById(rec.school_id);
    sbWrite('vacancy_positions', {
      id: rec.id, school_id: rec.school_id, emis_code: schObj?.emis_code || '',
      sanctioned_post_name: rec.post_name, bps: rec.bps, staff_category: rec.staff_category, sanctioned_count: rec.sanctioned, working_count: rec.working
    });
    saveState();
    closeModal();
    renderVacancies();
    toast('Vacancy saved');
  });
}

