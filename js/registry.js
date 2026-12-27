// ============================================================================
// MASTER STUDENT REGISTRY + PUNJAB SIS APP PDF IMPORTER
// (100% INDEPENDENT OF MOCK EXAMS — ZERO DISTURBANCE TO EXISTING DATA)
// ============================================================================

const REGISTRY_CLASSES_ORDER = ['ECE', 'Nursery', '1', '2', '3', '4', '5', '6', '7', '8', '9th', '10th', '11th', '12th'];
const REGISTRY_PAGE_SIZE = 50;
let registryPage = 1;
let registrySearchTimer = null;
let registryActiveTab = 'list'; // 'list' | 'summary'

const REGISTRY_EXPORT_COLS = [
  { key: 'sr', label: 'Sr. No', defaultOn: true, get: (r, i) => i + 1 },
  { key: 'enrl_no', label: 'Enrl #', defaultOn: true, get: r => r.enrl_no || '' },
  { key: 'student_name', label: 'Student Name', defaultOn: true, get: r => r.student_name || '' },
  { key: 'father_name', label: 'Father / Guardian', defaultOn: true, get: r => r.father_name || '' },
  { key: 'gender', label: 'Gender', defaultOn: true, get: r => r.gender || '' },
  { key: 'class_name', label: 'Class', defaultOn: true, get: r => r.class_name || '' },
  { key: 'section_name', label: 'Section', defaultOn: true, get: r => r.section_name || '' },
  { key: 'study_group', label: 'Study Group', defaultOn: false, get: r => r.study_group || '' },
  { key: 'form_b', label: 'Form-B', defaultOn: true, get: r => r.form_b || '' },
  { key: 'dob', label: 'DOB', defaultOn: true, get: r => formatDateDMY(r.dob) || '' },
  { key: 'age', label: 'Age', defaultOn: false, get: r => r.dob ? calcTotalAge(r.dob) : (r.sis_age || '') },
  { key: 'adm_date', label: 'Adm. Date', defaultOn: false, get: r => formatDateDMY(r.adm_date) || '' },
  { key: 'parent_phone', label: 'Parent Phone', defaultOn: true, get: r => r.parent_phone || '' },
  { key: 'parent_whatsapp', label: 'Parent WhatsApp', defaultOn: false, get: r => r.parent_whatsapp || '' },
  { key: 'father_cnic', label: 'Father CNIC', defaultOn: false, get: r => r.father_cnic || '' },
  { key: 'address', label: 'Home Address', defaultOn: false, get: r => r.address || '' },
  { key: 'student_status', label: 'Status', defaultOn: false, get: r => r.student_status || 'Active' },
  { key: 'sis_dup_bform', label: 'SIS Dup B-Form', defaultOn: false, get: r => r.sis_dup_bform ? 'Yes' : 'No' },
  { key: 'remarks', label: 'Remarks', defaultOn: false, get: r => r.remarks || '' },
  { key: 'school_name', label: 'School Name', defaultOn: false, get: r => getSchoolById(r.school_id)?.school_name || '' },
  { key: 'emis_code', label: 'EMIS Code', defaultOn: false, get: r => r.emis_code || '' }
];

function parseSisDateToISO(str) {
  if (!str) return '';
  const s = String(str).trim();
  if (/^\d{4}-\d{2}-\d{2}$/.test(s)) return s;
  const monMap = { jan:'01', feb:'02', mar:'03', apr:'04', may:'05', jun:'06', jul:'07', aug:'08', sep:'09', oct:'10', nov:'11', dec:'12' };
  const m = s.match(/^(\d{1,2})[-\/\s]([A-Za-z]{3})[-\/\s](\d{2,4})$/);
  if (m) {
    const dd = m[1].padStart(2, '0');
    const mm = monMap[m[2].toLowerCase()];
    if (!mm) return '';
    let yy = m[3];
    if (yy.length === 2) {
      const n = parseInt(yy, 10);
      yy = (n > 35 ? '19' : '20') + yy;
    }
    return `${yy}-${mm}-${dd}`;
  }
  return parseDateToISO(s) || '';
}

function parseSisClassCell(rawClass) {
  const clean = String(rawClass || '').replace(/\s+/g, ' ').trim();
  if (!clean) return { class_name: '', section_name: '', study_group: '' };

  let studyGroup = '';
  let head = clean;
  const parenIdx = clean.indexOf('(');
  if (parenIdx >= 0) {
    head = clean.slice(0, parenIdx).trim();
    let inner = clean.slice(parenIdx + 1).replace(/\)+$/, '').trim();
    if (/^null$/i.test(inner)) {
      inner = '';
    } else {
      // Shorten verbose SIS subject brackets like "BIOLOGY (PHYSICS; CHEMISTRY; BIOLOGY)"
      const up = inner.toUpperCase();
      if (up.startsWith('BIOLOGY')) studyGroup = 'Biology';
      else if (up.includes('COMPUTER SCIENCE-SCIENCE') || up.includes('CS-SCIENCE')) studyGroup = 'CS-Science Tech';
      else if (up.startsWith('COMPUTER SCIENCE')) studyGroup = 'Computer Science';
      else if (up.includes('HEALTH')) studyGroup = 'Health Sciences Tech';
      else if (up.includes('AGRICULTURE')) studyGroup = 'Agriculture Tech';
      else if (up.includes('FASHION')) studyGroup = 'Fashion Designing Tech';
      else if (up.startsWith('PRE-MED')) studyGroup = 'Pre-Medical';
      else if (up.startsWith('PRE-ENG')) studyGroup = 'Pre-Engineering';
      else if (up.startsWith('ICS')) studyGroup = 'ICS';
      else if (up.startsWith('ARTS') || up.startsWith('HUMANITIES')) studyGroup = 'Arts / Humanities';
      else studyGroup = inner.split('(')[0].trim();
    }
  }

  // Normalize double dashes e.g. "9--A", "ECE-P", "NURSERY-1", "10-B", "12"
  head = head.replace(/--+/g, '-').trim();
  let cls = head;
  let sec = '';
  const dashIdx = head.indexOf('-');
  if (dashIdx >= 0) {
    cls = head.slice(0, dashIdx).trim();
    sec = head.slice(dashIdx + 1).trim();
  }
  if (/^null$/i.test(sec)) sec = '';

  const uCls = cls.toUpperCase();
  if (uCls === 'ECE' || uCls === 'KACHI') cls = 'ECE';
  else if (uCls === 'NURSERY' || uCls === 'NUR') cls = 'Nursery';
  else if (uCls === '9' || uCls === '9TH') cls = '9th';
  else if (uCls === '10' || uCls === '10TH') cls = '10th';
  else if (uCls === '11' || uCls === '11TH') cls = '11th';
  else if (uCls === '12' || uCls === '12TH') cls = '12th';
  else if (/^[1-8]$/.test(uCls)) cls = uCls;

  return { class_name: cls, section_name: sec, study_group: studyGroup };
}

function buildRegistryDbPayload(r) {
  return {
    id: r.id,
    school_id: r.school_id,
    emis_code: String(r.emis_code || '').trim(),
    enrl_no: String(r.enrl_no || '').trim(),
    student_name: r.student_name || '',
    gender: r.gender || 'Male',
    dob: r.dob || null,
    sis_age: r.sis_age || '',
    adm_date: r.adm_date || null,
    guardian_relation: r.guardian_relation || 'F',
    father_name: r.father_name || '',
    form_b: r.form_b || '',
    class_name: r.class_name || '',
    section_name: r.section_name || '',
    study_group: r.study_group || '',
    sis_raw_class: r.sis_raw_class || '',
    sis_dup_bform: !!r.sis_dup_bform,
    parent_phone: r.parent_phone || '',
    parent_whatsapp: r.parent_whatsapp || '',
    father_cnic: r.father_cnic || '',
    address: r.address || '',
    student_status: r.student_status || 'Active',
    remarks: r.remarks || '',
    custom_fields: (r.custom_fields && typeof r.custom_fields === 'object') ? r.custom_fields : {}
  };
}

// ============================================================================
// PUNJAB SIS APP PDF PARSER (CLIENT-SIDE PDF.JS — EXACT 10-COLUMN FORMAT)
// ============================================================================
async function parsePunjabSisPdfFile(file) {
  if (!window.pdfjsLib) {
    throw new Error('PDF.js library failed to load. Please check your internet connection and refresh.');
  }
  pdfjsLib.GlobalWorkerOptions.workerSrc = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';

  const buf = await file.arrayBuffer();
  const pdf = await pdfjsLib.getDocument({ data: buf }).promise;
  let detectedEmis = '';
  let detectedSchoolName = '';

  // Default relative x-boundaries (updated dynamically from the PDF header row!)
  let colBounds = null;
  const students = [];

  for (let p = 1; p <= pdf.numPages; p++) {
    const page = await pdf.getPage(p);
    const tc = await page.getTextContent();
    const items = tc.items
      .filter(it => it.str && it.str.trim() !== '')
      .map(it => ({
        text: it.str.trim(),
        x: it.transform[4],
        y: it.transform[5]
      }));

    // Group items into visual rows by Y coordinate (within 3.5px)
    items.sort((a, b) => (b.y - a.y) || (a.x - b.x));
    const rows = [];
    for (const it of items) {
      let row = rows.find(r => Math.abs(r.y - it.y) <= 3.5);
      if (!row) {
        row = { y: it.y, items: [] };
        rows.push(row);
      }
      row.items.push(it);
    }
    rows.forEach(r => r.items.sort((a, b) => a.x - b.x));

    for (const row of rows) {
      const fullLine = row.items.map(i => i.text).join(' ').replace(/\s+/g, ' ').trim();
      if (!fullLine) continue;

      // 1. Detect EMIS title line
      const titleMatch = fullLine.match(/All students of EMIS:\s*(\d{8})\s*-\s*(.+)$/i);
      if (titleMatch) {
        if (!detectedEmis) detectedEmis = titleMatch[1];
        if (!detectedSchoolName) detectedSchoolName = titleMatch[2].trim();
        continue;
      }

      // 2. Ignore SIS footer / watermark lines
      if (/^Downloaded by\s*\[/i.test(fullLine) || /All this data is for official use only/i.test(fullLine) || /^Page\s+\d+\s+of\s+\d+/i.test(fullLine)) {
        continue;
      }

      // 3. Detect column header row to calibrate exact X boundaries
      if (/\bENRL\s*#/i.test(fullLine) && /\bNAME\b/i.test(fullLine) && /\bFORM-B\b/i.test(fullLine)) {
        const findX = (re) => {
          const hit = row.items.find(i => re.test(i.text));
          return hit ? hit.x : null;
        };
        const xSr = findX(/^#$/) ?? 10;
        const xEnrl = findX(/^ENRL/i);
        const xName = findX(/^NAME$/i);
        const xGender = findX(/^F\s*\/?\s*M$/i) ?? findX(/^F$/i);
        const xDob = findX(/^DOB$/i);
        const xAge = findX(/^AGE$/i);
        const xAdm = findX(/^ADM/i);
        const xFather = findX(/^FATHER/i);
        const xFormB = findX(/^FORM-B$/i);
        const xClass = findX(/^CLASS$/i);
        if (xEnrl && xName && xFather && xClass) {
          colBounds = [
            { key: 'sr', x: xSr },
            { key: 'enrl', x: xEnrl },
            { key: 'name', x: xName },
            { key: 'gender', x: xGender ?? (xName + 95) },
            { key: 'dob', x: xDob ?? (xName + 125) },
            { key: 'age', x: xAge ?? (xName + 180) },
            { key: 'adm', x: xAdm ?? (xName + 215) },
            { key: 'father', x: xFather },
            { key: 'formb', x: xFormB ?? (xFather + 110) },
            { key: 'cls', x: xClass }
          ].sort((a, b) => a.x - b.x);
        }
        continue;
      }

      // 4. Detect SIS duplicate B-Form warning row -> attach flag to preceding student
      if (/STUDENTS ALREADY EXIST AGAINST THIS B FORM/i.test(fullLine)) {
        if (students.length > 0) {
          students[students.length - 1].sis_dup_bform = true;
        }
        continue;
      }

      if (!colBounds) continue;

      // Bucket items into the 10 columns by nearest left-aligned boundary (with slight left grace of 8px)
      const cells = { sr:'', enrl:'', name:'', gender:'', dob:'', age:'', adm:'', father:'', formb:'', cls:'' };
      for (const it of row.items) {
        let colKey = colBounds[0].key;
        for (let c = 0; c < colBounds.length; c++) {
          if (it.x >= colBounds[c].x - 8) {
            colKey = colBounds[c].key;
          }
        }
        cells[colKey] = cells[colKey] ? (cells[colKey] + ' ' + it.text) : it.text;
      }

      const isNewStudent = /^\d+$/.test(cells.sr.trim()) && (cells.enrl.trim() !== '' || cells.name.trim() !== '');
      if (isNewStudent) {
        let rel = 'F';
        let fName = cells.father.trim();
        const relM = fName.match(/^\(([FG])\)\s*(.*)$/i);
        if (relM) {
          rel = relM[1].toUpperCase();
          fName = relM[2].trim();
        }
        const gRaw = cells.gender.trim().toUpperCase();
        const gender = gRaw.startsWith('F') ? 'Female' : 'Male';
        students.push({
          sr: parseInt(cells.sr.trim(), 10),
          enrl_no: cells.enrl.trim(),
          student_name: cells.name.trim(),
          gender,
          dob: parseSisDateToISO(cells.dob.trim()),
          sis_age: cells.age.trim(),
          adm_date: parseSisDateToISO(cells.adm.trim()),
          guardian_relation: rel,
          father_name: fName,
          form_b: cells.formb.replace(/\s+/g, '').trim(),
          sis_raw_class: cells.cls.trim(),
          sis_dup_bform: false
        });
      } else if (students.length > 0) {
        // Multi-line continuation for wrapped NAME, FATHER/GUARDIAN, FORM-B, or CLASS
        const prev = students[students.length - 1];
        if (cells.name.trim()) prev.student_name = (prev.student_name + ' ' + cells.name.trim()).trim();
        if (cells.father.trim()) {
          let extraF = cells.father.trim().replace(/^\([FG]\)\s*/i, '');
          prev.father_name = (prev.father_name + ' ' + extraF).trim();
        }
        if (cells.formb.trim() && !prev.form_b) prev.form_b = cells.formb.replace(/\s+/g, '').trim();
        if (cells.cls.trim()) prev.sis_raw_class = (prev.sis_raw_class + ' ' + cells.cls.trim()).trim();
      }
    }
  }

  // Finalize class / section / study_group split for every parsed student
  const normalized = students.map(s => {
    const parsedCls = parseSisClassCell(s.sis_raw_class);
    return {
      ...s,
      class_name: parsedCls.class_name,
      section_name: parsedCls.section_name,
      study_group: parsedCls.study_group
    };
  });

  return {
    emis_code: detectedEmis,
    school_name: detectedSchoolName,
    total_pages: pdf.numPages,
    students: normalized
  };
}

// ============================================================================
// MAIN STUDENT REGISTRY RENDERER
// ============================================================================
function renderStudentRegistry(searchQuery = '', schoolFilter = 'All', classFilter = 'All', sectionFilter = 'All', page = 1) {
  registryPage = page;
  const isDeo = session?.role === 'deo';
  const isStaff = session?.role === 'staff';
  const isHead = session?.role === 'school';
  const all = getVisibleRegistryStudents();
  const schoolMap = new Map(state.schools.map(s => [s.id, s.school_name]));

  const classesPresent = [...new Set(all.map(s => s.class_name).filter(Boolean))].sort((a, b) => {
    const ia = REGISTRY_CLASSES_ORDER.indexOf(a);
    const ib = REGISTRY_CLASSES_ORDER.indexOf(b);
    if (ia >= 0 && ib >= 0) return ia - ib;
    if (ia >= 0) return -1;
    if (ib >= 0) return 1;
    return String(a).localeCompare(String(b));
  });
  const sectionsPresent = [...new Set(all.filter(s => classFilter === 'All' || s.class_name === classFilter).map(s => s.section_name).filter(Boolean))].sort();

  const q = (searchQuery || '').toLowerCase();
  const list = all.filter(r => {
    if (isDeo && schoolFilter !== 'All' && r.school_id !== schoolFilter) return false;
    if (classFilter !== 'All' && r.class_name !== classFilter) return false;
    if (sectionFilter !== 'All' && (r.section_name || '') !== sectionFilter) return false;
    if (!q) return true;
    return (r.student_name || '').toLowerCase().includes(q) ||
      (r.father_name || '').toLowerCase().includes(q) ||
      (r.enrl_no || '').toLowerCase().includes(q) ||
      (r.form_b || '').toLowerCase().includes(q) ||
      (r.parent_phone || '').toLowerCase().includes(q) ||
      (r.class_name || '').toLowerCase().includes(q) ||
      (schoolMap.get(r.school_id) || '').toLowerCase().includes(q);
  });

  const missingFormB = list.filter(r => !r.form_b || !String(r.form_b).trim()).length;
  const missingPhone = list.filter(r => !r.parent_phone || !String(r.parent_phone).trim()).length;
  const dupBformCount = list.filter(r => r.sis_dup_bform).length;
  const maleCount = list.filter(r => r.gender === 'Male').length;
  const femaleCount = list.filter(r => r.gender === 'Female').length;

  // Summary Tab HTML (Class-wise ECE to 12th)
  const summaryRowsHtml = classesPresent.map((cls, i) => {
    const sub = list.filter(r => r.class_name === cls);
    const mCnt = sub.filter(r => r.gender === 'Male').length;
    const fCnt = sub.filter(r => r.gender === 'Female').length;
    const noB = sub.filter(r => !r.form_b).length;
    const noP = sub.filter(r => !r.parent_phone).length;
    const secs = [...new Set(sub.map(r => r.section_name).filter(Boolean))].sort().join(', ') || '-';
    return `
      <tr class="border-b border-slate-100 hover:bg-slate-50 text-xs">
        <td class="px-3 py-2 font-mono text-slate-400">${i + 1}</td>
        <td class="px-3 py-2 font-bold text-slate-900">${escapeHtml(cls)}</td>
        <td class="px-3 py-2 text-slate-600">${escapeHtml(secs)}</td>
        <td class="px-3 py-2 text-center font-bold text-blue-700">${mCnt}</td>
        <td class="px-3 py-2 text-center font-bold text-pink-700">${fCnt}</td>
        <td class="px-3 py-2 text-center font-extrabold text-emerald-800">${sub.length}</td>
        <td class="px-3 py-2 text-center ${noB > 0 ? 'text-rose-600 font-bold' : 'text-slate-400'}">${noB}</td>
        <td class="px-3 py-2 text-center ${noP > 0 ? 'text-amber-700 font-bold' : 'text-slate-400'}">${noP}</td>
      </tr>
    `;
  }).join('');

  const totalPages = Math.max(1, Math.ceil(list.length / REGISTRY_PAGE_SIZE));
  if (registryPage > totalPages) registryPage = totalPages;
  const startIdx = (registryPage - 1) * REGISTRY_PAGE_SIZE;
  const pageItems = list.slice(startIdx, startIdx + REGISTRY_PAGE_SIZE);

  const rowsHtml = pageItems.map((r, i) => `
    <tr class="hover:bg-slate-50 border-b border-slate-100 text-xs">
      <td class="px-3 py-2 font-mono text-slate-400">${startIdx + i + 1}</td>
      <td class="px-3 py-2 font-mono font-bold text-slate-800">${escapeHtml(r.enrl_no || '-')}</td>
      <td class="px-3 py-2 font-semibold text-slate-900">
        ${escapeHtml(r.student_name)}
        <div class="text-[10px] text-slate-500">${escapeHtml(r.father_name || '-')}</div>
      </td>
      ${isDeo ? `<td class="px-3 py-2 text-[11px]">${escapeHtml(schoolMap.get(r.school_id) || r.emis_code || '')}</td>` : ''}
      <td class="px-3 py-2 whitespace-nowrap">
        <span class="px-2 py-0.5 rounded bg-emerald-50 text-emerald-800 border border-emerald-200 font-bold text-[10px]">${escapeHtml(r.class_name || '-')}${r.section_name ? ' - ' + escapeHtml(r.section_name) : ''}</span>
        ${r.study_group ? `<div class="text-[10px] text-indigo-700 font-medium mt-0.5">${escapeHtml(r.study_group)}</div>` : ''}
      </td>
      <td class="px-3 py-2">
        <span class="px-1.5 py-0.5 rounded text-[10px] font-bold ${r.gender==='Female'?'bg-pink-50 text-pink-700':'bg-blue-50 text-blue-700'}">${escapeHtml(r.gender || '-')}</span>
        <div class="text-[10px] text-slate-500 font-mono mt-0.5">${escapeHtml(formatDateDMY(r.dob) || '-')}</div>
      </td>
      <td class="px-3 py-2 font-mono text-[11px]">
        ${r.form_b ? escapeHtml(r.form_b) : '<span class="text-rose-500 font-sans font-semibold">Missing</span>'}
        ${r.sis_dup_bform ? '<div class="text-[9px] font-sans font-bold text-rose-700 bg-rose-50 px-1.5 py-0.5 rounded mt-0.5 inline-block">⚠ SIS Dup B-Form</div>' : ''}
      </td>
      <td class="px-3 py-2 font-mono text-[11px]">
        ${r.parent_phone ? escapeHtml(r.parent_phone) : '<span class="text-amber-600 font-sans">Not Added</span>'}
        ${r.student_status && r.student_status !== 'Active' ? `<div class="text-[9px] font-sans font-bold text-slate-600">${escapeHtml(r.student_status)}</div>` : ''}
      </td>
      <td class="px-3 py-2 text-right whitespace-nowrap">
        <button data-edit-reg="${r.id}" class="px-2 py-1 rounded bg-slate-100 hover:bg-emerald-100 text-slate-700 font-semibold mr-1">${isStaff ? 'Edit Contact' : 'Edit'}</button>
        ${!isStaff ? `<button data-del-reg="${r.id}" class="px-2 py-1 rounded bg-rose-50 hover:bg-rose-100 text-rose-700 font-semibold">Delete</button>` : ''}
      </td>
    </tr>
  `).join('');

  document.getElementById('main-content').innerHTML = `
    <div class="space-y-4">
      <div class="grid grid-cols-2 sm:grid-cols-5 gap-3">
        <div class="glass-surface rounded-xl p-3.5 shadow-sm">
          <div class="text-[10px] font-bold text-slate-500 uppercase">Total Students</div>
          <div class="text-xl font-extrabold text-slate-900 mt-1">${list.length}</div>
          <div class="text-[10px] text-slate-500">Boys: ${maleCount} | Girls: ${femaleCount}</div>
        </div>
        <div class="glass-surface rounded-xl p-3.5 shadow-sm">
          <div class="text-[10px] font-bold text-emerald-700 uppercase">Classes Active</div>
          <div class="text-xl font-extrabold text-emerald-700 mt-1">${classesPresent.length}</div>
          <div class="text-[10px] text-slate-500">ECE to 12th</div>
        </div>
        <div class="glass-surface rounded-xl p-3.5 shadow-sm">
          <div class="text-[10px] font-bold text-rose-700 uppercase">Missing Form-B</div>
          <div class="text-xl font-extrabold text-rose-700 mt-1">${missingFormB}</div>
        </div>
        <div class="glass-surface rounded-xl p-3.5 shadow-sm">
          <div class="text-[10px] font-bold text-amber-700 uppercase">Missing Parent Phone</div>
          <div class="text-xl font-extrabold text-amber-700 mt-1">${missingPhone}</div>
        </div>
        <div class="glass-surface rounded-xl p-3.5 shadow-sm">
          <div class="text-[10px] font-bold text-purple-700 uppercase">SIS Dup B-Form Flags</div>
          <div class="text-xl font-extrabold text-purple-700 mt-1">${dupBformCount}</div>
        </div>
      </div>

      <div class="flex flex-wrap items-center justify-between gap-2">
        <div class="flex flex-wrap items-center gap-2">
          <button id="reg-tab-list" class="px-4 py-2 rounded-xl text-xs font-bold ${registryActiveTab==='list'?'bg-emerald-700 text-white shadow-sm':'bg-white text-slate-700 border border-slate-200 hover:bg-slate-50'}">Student Directory (${list.length})</button>
          <button id="reg-tab-sum" class="px-4 py-2 rounded-xl text-xs font-bold ${registryActiveTab==='summary'?'bg-emerald-700 text-white shadow-sm':'bg-white text-slate-700 border border-slate-200 hover:bg-slate-50'}">Class-Wise Enrollment Summary</button>
        </div>
        ${isStaff ? '<span class="text-[11px] font-semibold text-indigo-700 bg-indigo-50 px-3 py-1 rounded-full border border-indigo-200">Showing only your Head-assigned class(es)</span>' : ''}
      </div>

      <div class="glass-surface rounded-xl shadow-sm overflow-hidden">
        <div class="p-4 border-b border-slate-200 flex flex-wrap items-center justify-between gap-3">
          <div class="flex flex-wrap items-center gap-2 flex-1">
            <input id="reg-search" value="${escapeHtml(searchQuery)}" placeholder="Search Name, Father, Enrl #, Form-B, Phone..." class="w-full sm:max-w-xs px-3 py-2 border border-slate-300 rounded-lg text-xs outline-none focus:ring-2 focus:ring-emerald-600" />
            ${isDeo ? `
              <select id="reg-sch-filter" class="px-3 py-2 border border-slate-300 rounded-lg text-xs bg-white max-w-[210px]">
                <option value="All">All Schools</option>
                ${state.schools.map(s => `<option value="${s.id}" ${schoolFilter===s.id?'selected':''}>${escapeHtml(s.school_name)} (${s.emis_code})</option>`).join('')}
              </select>
            ` : ''}
            <select id="reg-cls-filter" class="px-3 py-2 border border-slate-300 rounded-lg text-xs bg-white font-semibold">
              <option value="All">All Classes</option>
              ${classesPresent.map(c => `<option value="${escapeHtml(c)}" ${classFilter===c?'selected':''}>Class ${escapeHtml(c)}</option>`).join('')}
            </select>
            <select id="reg-sec-filter" class="px-3 py-2 border border-slate-300 rounded-lg text-xs bg-white">
              <option value="All">All Sections</option>
              ${sectionsPresent.map(s => `<option value="${escapeHtml(s)}" ${sectionFilter===s?'selected':''}>Section ${escapeHtml(s)}</option>`).join('')}
            </select>
          </div>
          <div class="flex flex-wrap items-center gap-2">
            ${!isStaff ? `
              <button id="reg-import-pdf" class="px-3.5 py-2 rounded-lg bg-indigo-700 hover:bg-indigo-800 text-white text-xs font-bold flex items-center gap-1.5 shadow-sm" title="Upload official Punjab SIS App Student List PDF">
                <i data-lucide="file-up" class="w-3.5 h-3.5"></i> Import SIS PDF
              </button>
              <button id="reg-import-csv" class="px-3 py-2 rounded-lg border border-emerald-600 text-emerald-700 hover:bg-emerald-50 text-xs font-semibold">Import CSV/Excel</button>
              <button id="reg-tpl-csv" class="px-2.5 py-2 rounded-lg border border-slate-300 hover:bg-slate-50 text-slate-700 text-xs font-semibold">CSV Template</button>
            ` : ''}
            <button id="reg-custom-export" class="px-3 py-2 rounded-lg bg-slate-800 hover:bg-slate-900 text-white text-xs font-bold flex items-center gap-1.5">
              <i data-lucide="sliders" class="w-3.5 h-3.5"></i> Export PDF / Excel (Select Fields)
            </button>
            <button id="reg-def-export" class="px-3 py-2 rounded-lg border border-rose-300 bg-rose-50 hover:bg-rose-100 text-rose-700 text-xs font-semibold" title="Download students missing Form-B or Parent Phone">Missing B-Form/Phone</button>
            <button id="reg-reload" class="px-2.5 py-2 rounded-lg border border-slate-300 hover:bg-slate-100 text-slate-700 text-xs font-semibold">↻</button>
            ${isDeo ? `<button id="reg-manage-fields" class="px-3 py-2 rounded-lg bg-amber-50 hover:bg-amber-100 text-amber-900 border border-amber-300 text-xs font-bold flex items-center gap-1" title="Add/Rename/Hide Student Registry Fields">⚙ Manage Fields</button>` : ''}
            ${!isStaff ? `<button id="reg-add-btn" class="px-3.5 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold">+ Add Student</button>` : ''}
          </div>
        </div>

        ${registryActiveTab === 'summary' ? `
          <div class="overflow-x-auto">
            <table class="w-full text-left border-collapse">
              <thead class="bg-slate-50 border-b border-slate-200 text-[11px] font-bold text-slate-600 uppercase">
                <tr>
                  <th class="px-3 py-2.5">#</th>
                  <th class="px-3 py-2.5">Class</th>
                  <th class="px-3 py-2.5">Sections</th>
                  <th class="px-3 py-2.5 text-center">Boys</th>
                  <th class="px-3 py-2.5 text-center">Girls</th>
                  <th class="px-3 py-2.5 text-center">Total</th>
                  <th class="px-3 py-2.5 text-center">Missing Form-B</th>
                  <th class="px-3 py-2.5 text-center">Missing Phone</th>
                </tr>
              </thead>
              <tbody>${summaryRowsHtml || '<tr><td colspan="8" class="p-6 text-center text-xs text-slate-400">No students imported yet. Click <strong>Import SIS PDF</strong> to load your school student list in seconds.</td></tr>'}</tbody>
              <tfoot class="bg-emerald-50 border-t-2 border-emerald-200 text-xs font-extrabold text-emerald-950">
                <tr>
                  <td colspan="3" class="px-3 py-2.5 text-right uppercase">Grand Total:</td>
                  <td class="px-3 py-2.5 text-center text-blue-700">${maleCount}</td>
                  <td class="px-3 py-2.5 text-center text-pink-700">${femaleCount}</td>
                  <td class="px-3 py-2.5 text-center">${list.length}</td>
                  <td class="px-3 py-2.5 text-center text-rose-700">${missingFormB}</td>
                  <td class="px-3 py-2.5 text-center text-amber-700">${missingPhone}</td>
                </tr>
              </tfoot>
            </table>
          </div>
        ` : `
          <div class="overflow-x-auto">
            <table class="w-full text-left border-collapse">
              <thead class="bg-slate-50 border-b border-slate-200 text-[11px] font-bold text-slate-600 uppercase">
                <tr>
                  <th class="px-3 py-2.5">Sr.</th>
                  <th class="px-3 py-2.5">Enrl #</th>
                  <th class="px-3 py-2.5">Student &amp; Father Name</th>
                  ${isDeo ? '<th class="px-3 py-2.5">School</th>' : ''}
                  <th class="px-3 py-2.5">Class / Section</th>
                  <th class="px-3 py-2.5">Gender &amp; DOB</th>
                  <th class="px-3 py-2.5">Form-B</th>
                  <th class="px-3 py-2.5">Parent Phone</th>
                  <th class="px-3 py-2.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody>${rowsHtml || `<tr><td colspan="${isDeo?9:8}" class="p-8 text-center text-xs text-slate-400">No students in registry yet. ${!isStaff ? 'Tap <strong>Import SIS PDF</strong> to upload your Punjab SIS App PDF or click <strong>+ Add Student</strong>.' : 'Ask your School Head to import students and assign your class.'}</td></tr>`}</tbody>
            </table>
          </div>
          <div class="px-4 py-3 border-t border-slate-200 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-600">
            <span>Showing <strong>${list.length ? startIdx + 1 : 0}–${Math.min(startIdx + REGISTRY_PAGE_SIZE, list.length)}</strong> of <strong>${list.length}</strong> students</span>
            <div class="flex items-center gap-2">
              <button id="reg-prev-pg" ${registryPage<=1?'disabled':''} class="px-3 py-1 rounded-lg border border-slate-300 disabled:opacity-40 hover:bg-slate-100 font-semibold">Previous</button>
              <span>Page <strong>${registryPage}</strong> of <strong>${totalPages}</strong></span>
              <button id="reg-next-pg" ${registryPage>=totalPages?'disabled':''} class="px-3 py-1 rounded-lg border border-slate-300 disabled:opacity-40 hover:bg-slate-100 font-semibold">Next</button>
            </div>
          </div>
        `}
      </div>
    </div>
  `;

  document.getElementById('reg-tab-list').addEventListener('click', () => { registryActiveTab = 'list'; renderStudentRegistry(searchQuery, schoolFilter, classFilter, sectionFilter, 1); });
  document.getElementById('reg-tab-sum').addEventListener('click', () => { registryActiveTab = 'summary'; renderStudentRegistry(searchQuery, schoolFilter, classFilter, sectionFilter, 1); });

  document.getElementById('reg-search').addEventListener('input', e => {
    const val = e.target.value, pos = e.target.selectionStart;
    clearTimeout(registrySearchTimer);
    registrySearchTimer = setTimeout(() => {
      renderStudentRegistry(val, document.getElementById('reg-sch-filter')?.value || 'All', document.getElementById('reg-cls-filter').value, document.getElementById('reg-sec-filter').value, 1);
      const inp = document.getElementById('reg-search');
      if (inp) { inp.focus(); inp.setSelectionRange(pos, pos); }
    }, 180);
  });
  document.getElementById('reg-sch-filter')?.addEventListener('change', e => renderStudentRegistry(document.getElementById('reg-search').value, e.target.value, document.getElementById('reg-cls-filter').value, 'All', 1));
  document.getElementById('reg-cls-filter').addEventListener('change', e => renderStudentRegistry(document.getElementById('reg-search').value, document.getElementById('reg-sch-filter')?.value || 'All', e.target.value, 'All', 1));
  document.getElementById('reg-sec-filter').addEventListener('change', e => renderStudentRegistry(document.getElementById('reg-search').value, document.getElementById('reg-sch-filter')?.value || 'All', document.getElementById('reg-cls-filter').value, e.target.value, 1));
  document.getElementById('reg-prev-pg')?.addEventListener('click', () => renderStudentRegistry(searchQuery, schoolFilter, classFilter, sectionFilter, registryPage - 1));
  document.getElementById('reg-next-pg')?.addEventListener('click', () => renderStudentRegistry(searchQuery, schoolFilter, classFilter, sectionFilter, registryPage + 1));

  document.getElementById('reg-reload').addEventListener('click', async () => {
    if (!initSupabase()) return toast('Not connected to Supabase', 'error');
    isLiveMode = true;
    await syncFromSupabase();
    renderStudentRegistry(searchQuery, schoolFilter, classFilter, sectionFilter, 1);
    toast(`Loaded ${getVisibleRegistryStudents().length} registry student(s)`);
  });

  document.getElementById('reg-import-pdf')?.addEventListener('click', openSisPdfImportModal);
  document.getElementById('reg-tpl-csv')?.addEventListener('click', downloadRegistryCsvTemplate);
  document.getElementById('reg-import-csv')?.addEventListener('click', openRegistryCsvImportModal);
  document.getElementById('reg-manage-fields')?.addEventListener('click', () => openFieldManagerModal('registry'));
  document.getElementById('reg-add-btn')?.addEventListener('click', () => openRegistryStudentModal(null));
  document.getElementById('reg-custom-export').addEventListener('click', () => {
    const titleSuffix = [classFilter !== 'All' ? `Class ${classFilter}` : '', sectionFilter !== 'All' ? `Sec ${sectionFilter}` : ''].filter(Boolean).join(' ');
    openRegistryCustomExportModal(list, titleSuffix);
  });
  document.getElementById('reg-def-export').addEventListener('click', () => {
    const defs = list.filter(r => !r.form_b || !r.parent_phone);
    if (!defs.length) return toast('All listed students have Form-B and Parent Phone ✓');
    exportToExcel('Missing_FormB_Or_Phone_Students', defs.map((r, i) => ({
      'Sr.': i + 1, 'Enrl #': r.enrl_no, 'Student Name': r.student_name, 'Father Name': r.father_name,
      'Class': r.class_name, 'Section': r.section_name, 'Form-B': r.form_b || 'MISSING', 'Parent Phone': r.parent_phone || 'MISSING'
    })));
    toast(`Exported ${defs.length} student(s) missing Form-B or Phone`);
  });

  document.querySelectorAll('[data-edit-reg]').forEach(b => b.addEventListener('click', () => openRegistryStudentModal(b.dataset.editReg)));
  document.querySelectorAll('[data-del-reg]').forEach(b => b.addEventListener('click', () => {
    if (session?.role === 'staff') return toast('Only School Head or DEO can delete students.', 'error');
    confirmAction('Delete Student', 'Remove this student from the Master Student Registry?', async () => {
      await sbRemove('student_registry', b.dataset.delReg);
      state.studentRegistry = state.studentRegistry.filter(x => x.id !== b.dataset.delReg);
      saveState();
      renderStudentRegistry(searchQuery, schoolFilter, classFilter, sectionFilter, registryPage);
      toast('Student removed from registry');
    });
  }));

  lucide.createIcons();
}

// ============================================================================
// SELECTED-FIELDS EXPORT MODAL (PDF & EXCEL)
// ============================================================================
function getRegistryExportCols() {
  const base = REGISTRY_EXPORT_COLS.map(c => ({
    ...c,
    label: getFieldLabel('registry', c.key, c.label)
  }));
  const cfg = getModuleFieldConfig('registry');
  const extras = (cfg.custom || []).map(cf => ({
    key: cf.key,
    label: cf.label,
    defaultOn: true,
    get: r => (r.custom_fields && (r.custom_fields[cf.key] ?? r.custom_fields[cf.label])) || ''
  }));
  return [...base, ...extras];
}

function openRegistryCustomExportModal(studentList, titleSuffix = '') {
  const allExportCols = getRegistryExportCols();
  if (!studentList || studentList.length === 0) return toast('No students to export.', 'error');
  const checksHtml = allExportCols.map(c => `
    <label class="inline-flex items-center gap-2 p-2 rounded-lg border border-slate-200 hover:bg-slate-50 cursor-pointer text-xs">
      <input type="checkbox" data-reg-exp-col="${c.key}" ${c.defaultOn ? 'checked' : ''} class="rounded text-emerald-700" />
      <span class="font-medium text-slate-700">${escapeHtml(c.label)}</span>
    </label>
  `).join('');

  openModal(`Export Student Registry (${studentList.length} Students)`, `
    <div class="space-y-4 text-xs">
      <div class="flex items-center justify-between">
        <span class="font-bold text-slate-700">Select the exact columns you want in your PDF or Excel file:</span>
        <div class="flex gap-2">
          <button type="button" id="rexp-all" class="text-emerald-700 font-bold hover:underline">Select All</button>
          <button type="button" id="rexp-def" class="text-slate-600 font-semibold hover:underline">Default</button>
        </div>
      </div>
      <div class="grid grid-cols-2 sm:grid-cols-3 gap-2">${checksHtml}</div>
      <div class="flex flex-wrap justify-end gap-2 pt-3 border-t border-slate-200">
        <button type="button" onclick="closeModal()" class="px-4 py-2 rounded-lg border border-slate-300 font-semibold">Cancel</button>
        <button type="button" id="rexp-excel" class="px-4 py-2 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white font-bold">Download Excel</button>
        <button type="button" id="rexp-pdf" class="px-4 py-2 rounded-lg bg-slate-800 hover:bg-slate-900 text-white font-bold">Download PDF</button>
      </div>
    </div>
  `, 'max-w-2xl');

  function getSelectedCols() {
    const keys = new Set(Array.from(document.querySelectorAll('[data-reg-exp-col]:checked')).map(el => el.dataset.regExpCol));
    return allExportCols.filter(c => keys.has(c.key));
  }

  document.getElementById('rexp-all').addEventListener('click', () => {
    document.querySelectorAll('[data-reg-exp-col]').forEach(el => el.checked = true);
  });
  document.getElementById('rexp-def').addEventListener('click', () => {
    document.querySelectorAll('[data-reg-exp-col]').forEach(el => {
      const col = allExportCols.find(c => c.key === el.dataset.regExpCol);
      el.checked = !!col?.defaultOn;
    });
  });
  document.getElementById('rexp-excel').addEventListener('click', () => {
    const cols = getSelectedCols();
    if (!cols.length) return toast('Select at least one column', 'error');
    const rows = studentList.map((r, i) => Object.fromEntries(cols.map(c => [c.label, c.get(r, i)])));
    exportToExcel(`Student_Registry_${titleSuffix.replace(/\s+/g, '_') || 'List'}`, rows);
    closeModal();
  });
  document.getElementById('rexp-pdf').addEventListener('click', () => {
    const cols = getSelectedCols();
    if (!cols.length) return toast('Select at least one column', 'error');
    const headers = cols.map(c => c.label);
    const body = studentList.map((r, i) => cols.map(c => String(c.get(r, i) ?? '')));
    exportToPDF(`Student Registry${titleSuffix ? ' — ' + titleSuffix : ''} (${studentList.length} Students)`, headers, body, `Student_Registry_${titleSuffix.replace(/\s+/g, '_') || 'List'}`);
    closeModal();
  });
}

// ============================================================================
// SIS PDF IMPORT MODAL (WITH EMIS CHECK + SMART RE-IMPORT PREVIEW)
// ============================================================================
function openSisPdfImportModal() {
  openModal('Import Punjab SIS App Student List PDF', `
    <div class="space-y-4 text-xs">
      <div class="p-3.5 rounded-xl bg-indigo-50 border border-indigo-200 text-indigo-900 space-y-1">
        <div class="font-bold">How SIS PDF Smart Import Works:</div>
        <ul class="list-disc pl-4 space-y-0.5 text-[11px]">
          <li>Upload the official <strong>Student List PDF</strong> exported from the Punjab SIS App on your school tablet.</li>
          <li>Automatically verifies your school's <strong>8-digit EMIS Code</strong> and reads all pages (ECE/Nursery up to Class 12).</li>
          <li>Handles multi-line names, Father/Guardian names, Form-B, and flags SIS duplicate B-Form warnings automatically.</li>
          <li><strong>Smart Re-Import:</strong> Uploading an updated SIS PDF next month updates SIS data <strong>WITHOUT erasing</strong> Parent Phone Numbers, Addresses, or Remarks you entered in the portal.</li>
        </ul>
      </div>
      <div>
        <label class="block font-bold text-slate-700 mb-1.5">Select SIS App PDF File *</label>
        <input id="sis-pdf-file" type="file" accept=".pdf,application/pdf" class="w-full px-3 py-2.5 border-2 border-dashed border-indigo-300 rounded-xl bg-white cursor-pointer" />
      </div>
      <div id="sis-pdf-status" class="hidden p-3 rounded-xl border text-xs"></div>
      <div id="sis-pdf-preview" class="hidden space-y-3"></div>
      <div class="flex justify-end gap-2 pt-3 border-t border-slate-200">
        <button type="button" onclick="closeModal()" class="px-4 py-2 rounded-lg border border-slate-300 font-semibold">Cancel</button>
        <button type="button" id="sis-pdf-commit" class="hidden px-5 py-2 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white font-bold">Save All to Student Registry</button>
      </div>
    </div>
  `, 'max-w-4xl');

  let preparedBatch = null;
  let targetSchool = null;

  document.getElementById('sis-pdf-file').addEventListener('change', async e => {
    const file = e.target.files[0];
    if (!file) return;
    const statusBox = document.getElementById('sis-pdf-status');
    const previewBox = document.getElementById('sis-pdf-preview');
    const commitBtn = document.getElementById('sis-pdf-commit');
    statusBox.className = 'p-3 rounded-xl border bg-amber-50 border-amber-200 text-amber-900 font-semibold';
    statusBox.textContent = 'Reading Punjab SIS PDF pages... please wait a few seconds.';
    statusBox.classList.remove('hidden');
    previewBox.classList.add('hidden');
    commitBtn.classList.add('hidden');

    try {
      const parsed = await parsePunjabSisPdfFile(file);
      if (!parsed.students.length) {
        statusBox.className = 'p-3 rounded-xl border bg-rose-50 border-rose-200 text-rose-800 font-semibold';
        statusBox.textContent = 'No student rows were detected in this PDF. Please make sure you uploaded the official Punjab SIS App "All Students" PDF.';
        return;
      }

      // Match school & verify EMIS
      if (session.role === 'school') {
        const mySch = getSchoolById(session.school_id);
        if (parsed.emis_code && mySch && String(mySch.emis_code).trim() !== String(parsed.emis_code).trim()) {
          statusBox.className = 'p-3 rounded-xl border bg-rose-50 border-rose-200 text-rose-800 font-bold';
          statusBox.textContent = `EMIS Mismatch! This PDF belongs to EMIS ${parsed.emis_code} (${parsed.school_name}), but you are logged into EMIS ${mySch.emis_code} (${mySch.school_name}). Import blocked for safety.`;
          return;
        }
        targetSchool = mySch;
      } else {
        targetSchool = state.schools.find(s => String(s.emis_code).trim() === String(parsed.emis_code).trim()) || state.schools[0];
      }

      if (!targetSchool) {
        statusBox.className = 'p-3 rounded-xl border bg-rose-50 border-rose-200 text-rose-800 font-bold';
        statusBox.textContent = `Could not match EMIS ${parsed.emis_code} to a school in the portal.`;
        return;
      }

      // Smart Re-Import matching (prevent two parsed students from claiming the same existing UUID)
      const existing = state.studentRegistry.filter(x => x.school_id === targetSchool.id);
      const byEnrl = new Map(existing.filter(x => x.enrl_no).map(x => [String(x.enrl_no).trim(), x]));
      const byFormB = new Map(existing.filter(x => x.form_b).map(x => [String(x.form_b).replace(/\D/g, ''), x]));
      const usedMatchIds = new Set();

      let newCnt = 0, updCnt = 0, unchCnt = 0, dupFlagCnt = 0;
      const mergedList = [];

      for (const s of parsed.students) {
        if (s.sis_dup_bform) dupFlagCnt++;
        const cleanEnrl = String(s.enrl_no || '').trim();
        const cleanB = String(s.form_b || '').replace(/\D/g, '');
        let match = null;
        const enrlCand = cleanEnrl ? byEnrl.get(cleanEnrl) : null;
        if (enrlCand && !usedMatchIds.has(enrlCand.id)) {
          match = enrlCand;
        } else if (cleanB) {
          const bCand = byFormB.get(cleanB);
          if (bCand && !usedMatchIds.has(bCand.id)) match = bCand;
        }
        if (match) usedMatchIds.add(match.id);
        if (match) {
          const changed = match.student_name !== s.student_name || match.class_name !== s.class_name || match.section_name !== s.section_name || match.study_group !== s.study_group || match.form_b !== s.form_b || match.dob !== s.dob || !!match.sis_dup_bform !== !!s.sis_dup_bform;
          if (changed) updCnt++; else unchCnt++;
          mergedList.push({
            ...match,
            enrl_no: s.enrl_no || match.enrl_no,
            student_name: s.student_name,
            gender: s.gender,
            dob: s.dob || match.dob,
            sis_age: s.sis_age || match.sis_age,
            adm_date: s.adm_date || match.adm_date,
            guardian_relation: s.guardian_relation,
            father_name: s.father_name,
            form_b: s.form_b || match.form_b,
            class_name: s.class_name || match.class_name,
            section_name: s.section_name || match.section_name,
            study_group: s.study_group || match.study_group,
            sis_raw_class: s.sis_raw_class,
            sis_dup_bform: !!s.sis_dup_bform
            // Preserves parent_phone, parent_whatsapp, father_cnic, address, student_status, remarks!
          });
        } else {
          newCnt++;
          mergedList.push({
            id: makeUUID(),
            school_id: targetSchool.id,
            emis_code: targetSchool.emis_code,
            enrl_no: s.enrl_no,
            student_name: s.student_name,
            gender: s.gender,
            dob: s.dob,
            sis_age: s.sis_age,
            adm_date: s.adm_date,
            guardian_relation: s.guardian_relation,
            father_name: s.father_name,
            form_b: s.form_b,
            class_name: s.class_name,
            section_name: s.section_name,
            study_group: s.study_group,
            sis_raw_class: s.sis_raw_class,
            sis_dup_bform: !!s.sis_dup_bform,
            parent_phone: '',
            parent_whatsapp: '',
            father_cnic: '',
            address: '',
            student_status: 'Active',
            remarks: '',
            custom_fields: {}
          });
        }
      }

      preparedBatch = mergedList;
      statusBox.className = 'p-3.5 rounded-xl border bg-emerald-50 border-emerald-200 text-emerald-900 font-semibold';
      statusBox.innerHTML = `
        <div>✓ Parsed <strong>${parsed.students.length} students</strong> from <strong>${parsed.total_pages} pages</strong> — School: <strong>${escapeHtml(targetSchool.school_name)} (${escapeHtml(targetSchool.emis_code)})</strong></div>
        <div class="mt-1.5 flex flex-wrap gap-2 text-[11px]">
          <span class="px-2 py-0.5 rounded-full bg-emerald-700 text-white font-bold">${newCnt} New Students</span>
          <span class="px-2 py-0.5 rounded-full bg-blue-600 text-white font-bold">${updCnt} Updated</span>
          <span class="px-2 py-0.5 rounded-full bg-slate-600 text-white font-bold">${unchCnt} Unchanged</span>
          <span class="px-2 py-0.5 rounded-full bg-rose-600 text-white font-bold">${dupFlagCnt} SIS Dup B-Form Flags</span>
        </div>
      `;

      const sample = mergedList.slice(0, 10);
      previewBox.innerHTML = `
        <div class="font-bold text-slate-700">Preview (First ${sample.length} of ${mergedList.length} Students):</div>
        <div class="overflow-x-auto border rounded-xl max-h-60">
          <table class="w-full text-left border-collapse text-[11px]">
            <thead class="bg-slate-100 text-slate-600 uppercase sticky top-0">
              <tr><th class="px-2 py-1.5">Enrl #</th><th class="px-2 py-1.5">Student Name</th><th class="px-2 py-1.5">Father/Guardian</th><th class="px-2 py-1.5">Gender</th><th class="px-2 py-1.5">DOB</th><th class="px-2 py-1.5">Form-B</th><th class="px-2 py-1.5">Class / Sec / Group</th></tr>
            </thead>
            <tbody class="divide-y divide-slate-100">
              ${sample.map(s => `
                <tr>
                  <td class="px-2 py-1 font-mono">${escapeHtml(s.enrl_no)}</td>
                  <td class="px-2 py-1 font-semibold">${escapeHtml(s.student_name)}</td>
                  <td class="px-2 py-1">${escapeHtml(s.father_name)}</td>
                  <td class="px-2 py-1">${escapeHtml(s.gender)}</td>
                  <td class="px-2 py-1 font-mono">${escapeHtml(formatDateDMY(s.dob))}</td>
                  <td class="px-2 py-1 font-mono">${escapeHtml(s.form_b || '-')}${s.sis_dup_bform ? ' ⚠' : ''}</td>
                  <td class="px-2 py-1">${escapeHtml(s.class_name)}${s.section_name ? '-' + escapeHtml(s.section_name) : ''} ${s.study_group ? '(' + escapeHtml(s.study_group) + ')' : ''}</td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
      `;
      previewBox.classList.remove('hidden');
      commitBtn.classList.remove('hidden');
    } catch (err) {
      statusBox.className = 'p-3 rounded-xl border bg-rose-50 border-rose-200 text-rose-800 font-semibold';
      statusBox.textContent = 'PDF Parse Error: ' + (err.message || err);
    }
  });

  document.getElementById('sis-pdf-commit').addEventListener('click', async () => {
    if (!preparedBatch || !preparedBatch.length) return;
    const btn = document.getElementById('sis-pdf-commit');
    btn.disabled = true;
    btn.textContent = `Saving ${preparedBatch.length} students...`;

    // Upsert in chunks of 200 to Supabase
    let ok = true;
    if (isLiveMode && sbClient) {
      updateCloudSyncPill('saving');
      // Deduplicate by id across entire batch so PostgreSQL ON CONFLICT DO UPDATE never sees a duplicate PK in one chunk
      const uniqueBatch = Array.from(new Map(preparedBatch.map(item => [item.id, item])).values());
      for (let i = 0; i < uniqueBatch.length; i += 200) {
        const chunk = uniqueBatch.slice(i, i + 200).map(buildRegistryDbPayload);
        const { error } = await sbClient.from('student_registry').upsert(chunk, { onConflict: 'id' });
        if (error) {
          ok = false;
          toast('Supabase Student Registry error: ' + error.message, 'error');
          break;
        }
      }
      updateCloudSyncPill();
    }

    if (!ok) {
      btn.disabled = false;
      btn.textContent = 'Save All to Student Registry';
      return;
    }

    // Merge into local state.studentRegistry
    const byId = new Map(state.studentRegistry.map(x => [x.id, x]));
    preparedBatch.forEach(item => byId.set(item.id, item));
    state.studentRegistry = Array.from(byId.values());
    saveState();
    closeModal();
    renderStudentRegistry();
    toast(`Successfully imported ${preparedBatch.length} students from SIS PDF ✓`);
  });
}

// ============================================================================
// CSV / EXCEL TEMPLATE & IMPORTER FOR STUDENT REGISTRY
// ============================================================================
function downloadRegistryCsvTemplate() {
  const sample = [{
    'Enrl #': '2401',
    'Student Name': 'Ayesha Bibi',
    'Father / Guardian Name': 'Muhammad Akram',
    'Relation (F/G)': 'F',
    'Gender (Male/Female)': 'Female',
    'DOB (YYYY-MM-DD)': '2012-03-15',
    'Adm Date (YYYY-MM-DD)': '2024-04-01',
    'Form-B': '3230312345672',
    'Class': '9th',
    'Section': 'A',
    'Study Group': 'Biology',
    'Parent Phone (11 Digits)': '03001234567',
    'Parent WhatsApp': '03001234567',
    'Father CNIC': '32303-1234567-1',
    'Address': 'Mouza Mir Hazar Khan',
    'Status': 'Active',
    'Remarks': ''
  }];
  const ws = XLSX.utils.json_to_sheet(sample);
  const csv = XLSX.utils.sheet_to_csv(ws);
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = 'Student_Registry_Template_DEA_MZG.csv';
  a.click();
  toast('Student Registry CSV Template downloaded!');
}

function openRegistryCsvImportModal() {
  openImportModal('Student Registry (CSV / Excel)', async rows => {
    const sch = session.role === 'school' ? getSchoolById(session.school_id) : state.schools[0];
    if (!sch) return toast('No school selected', 'error');
    const batch = [];
    rows.forEach(r => {
      const name = String(r['Student Name'] || r['NAME'] || r.student_name || '').trim();
      if (!name) return;
      const emis = String(r['EMIS Code'] || r.emis_code || '').trim();
      const targetSch = (session.role === 'deo' && emis) ? (state.schools.find(s => s.emis_code === emis) || sch) : sch;
      const rec = {
        id: makeUUID(),
        school_id: targetSch.id,
        emis_code: targetSch.emis_code,
        enrl_no: String(r['Enrl #'] || r['ENRL #'] || r.enrl_no || '').trim(),
        student_name: name,
        father_name: String(r['Father / Guardian Name'] || r['Father Name'] || r.father_name || '').trim(),
        guardian_relation: String(r['Relation (F/G)'] || r.guardian_relation || 'F').trim().toUpperCase().slice(0, 1) || 'F',
        gender: normalizeGender(r['Gender (Male/Female)'] || r['Gender'] || r.gender || 'Male'),
        dob: parseSisDateToISO(r['DOB (YYYY-MM-DD)'] || r['DOB'] || r.dob || ''),
        sis_age: '',
        adm_date: parseSisDateToISO(r['Adm Date (YYYY-MM-DD)'] || r['Adm Date'] || r.adm_date || ''),
        form_b: String(r['Form-B'] || r['FORM-B'] || r.form_b || '').trim(),
        class_name: String(r['Class'] || r['CLASS'] || r.class_name || '9th').trim(),
        section_name: String(r['Section'] || r.section_name || '').trim(),
        study_group: String(r['Study Group'] || r.study_group || '').trim(),
        sis_raw_class: '',
        sis_dup_bform: false,
        parent_phone: String(r['Parent Phone (11 Digits)'] || r['Parent Phone'] || r.parent_phone || '').trim(),
        parent_whatsapp: String(r['Parent WhatsApp'] || r.parent_whatsapp || '').trim(),
        father_cnic: formatCNICDash(String(r['Father CNIC'] || r.father_cnic || '')),
        address: String(r['Address'] || r.address || '').trim(),
        student_status: String(r['Status'] || r.student_status || 'Active').trim() || 'Active',
        remarks: String(r['Remarks'] || r.remarks || '').trim(),
        custom_fields: {}
      };
      batch.push(rec);
    });
    if (!batch.length) return toast('No valid student rows found in file.', 'error');
    if (isLiveMode && sbClient) {
      for (let i = 0; i < batch.length; i += 200) {
        const { error } = await sbClient.from('student_registry').upsert(batch.slice(i, i + 200).map(buildRegistryDbPayload));
        if (error) return toast('Import Supabase error: ' + error.message, 'error');
      }
    }
    state.studentRegistry.push(...batch);
    saveState();
    renderStudentRegistry();
    toast(`Imported ${batch.length} student(s) into Registry ✓`);
  });
}

// ============================================================================
// ADD / EDIT SINGLE STUDENT MODAL (HEAD CAN ADD CLASS/SECTION + EXTRA FIELDS)
// ============================================================================
function openRegistryStudentModal(regId) {
  const isStaff = session?.role === 'staff';
  const visSchools = getVisibleSchools();
  const r = regId ? state.studentRegistry.find(x => x.id === regId) : {
    school_id: visSchools[0]?.id || '', enrl_no: '', student_name: '', father_name: '', guardian_relation: 'F',
    gender: 'Male', dob: '', adm_date: '', form_b: '', class_name: '9th', section_name: 'A', study_group: '',
    parent_phone: '', parent_whatsapp: '', father_cnic: '', address: '', student_status: 'Active', remarks: '',
    sis_dup_bform: false, sis_age: '', sis_raw_class: ''
  };
  if (!r) return;

  const schOpts = visSchools.map(s => `<option value="${s.id}" ${r.school_id===s.id?'selected':''}>${escapeHtml(s.school_name)} (${s.emis_code})</option>`).join('');
  const ro = isStaff ? 'readonly class="w-full px-3 py-2 border border-slate-200 bg-slate-100 rounded-lg"' : 'class="w-full px-3 py-2 border border-slate-300 rounded-lg"';

  openModal(regId ? `Edit Student — ${r.student_name}` : 'Add Student to Registry', `
    <form id="reg-stu-form" class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 text-xs">
      ${session.role === 'deo' ? `
        <div class="sm:col-span-2 lg:col-span-3">
          <label class="block font-semibold text-slate-600 mb-1">School *</label>
          <select id="rs-school" class="w-full px-3 py-2 border border-slate-300 rounded-lg">${schOpts}</select>
        </div>
      ` : ''}
      <div data-field-wrap="enrl_no">
        <label data-field-label="enrl_no" class="block font-semibold text-slate-600 mb-1">Enrollment / Admission #</label>
        <input id="rs-enrl" value="${escapeHtml(r.enrl_no)}" ${ro} />
      </div>
      <div data-field-wrap="student_name">
        <label data-field-label="student_name" data-required="1" class="block font-semibold text-slate-600 mb-1">Student Name *</label>
        <input id="rs-name" required value="${escapeHtml(r.student_name)}" ${ro} />
      </div>
      <div data-field-wrap="father_name">
        <label data-field-label="father_name" class="block font-semibold text-slate-600 mb-1">Father / Guardian Name</label>
        <input id="rs-father" value="${escapeHtml(r.father_name)}" ${ro} />
      </div>
      <div data-field-wrap="class_name">
        <label data-field-label="class_name" data-required="1" class="block font-semibold text-slate-600 mb-1">Class Name *</label>
        <input id="rs-class" list="rs-class-list" required value="${escapeHtml(r.class_name)}" placeholder="e.g. ECE, Nursery, 6, 9th, 10th" ${ro} />
        <datalist id="rs-class-list">${REGISTRY_CLASSES_ORDER.map(c => `<option value="${c}">`).join('')}</datalist>
      </div>
      <div data-field-wrap="section_name">
        <label data-field-label="section_name" class="block font-semibold text-slate-600 mb-1">Section Name</label>
        <input id="rs-section" value="${escapeHtml(r.section_name)}" placeholder="e.g. A, B, Green" class="w-full px-3 py-2 border border-slate-300 rounded-lg" />
      </div>
      <div data-field-wrap="study_group">
        <label data-field-label="study_group" class="block font-semibold text-slate-600 mb-1">Study Group (9th–12th)</label>
        <input id="rs-group" value="${escapeHtml(r.study_group)}" placeholder="e.g. Biology, CS, Arts, ICS" class="w-full px-3 py-2 border border-slate-300 rounded-lg" />
      </div>
      <div data-field-wrap="gender">
        <label data-field-label="gender" class="block font-semibold text-slate-600 mb-1">Gender</label>
        <select id="rs-gender" ${isStaff?'disabled':''} class="w-full px-3 py-2 border border-slate-300 rounded-lg">
          <option value="Male" ${r.gender==='Male'?'selected':''}>Male</option>
          <option value="Female" ${r.gender==='Female'?'selected':''}>Female</option>
        </select>
      </div>
      <div data-field-wrap="dob">
        <label data-field-label="dob" class="block font-semibold text-slate-600 mb-1">Date of Birth</label>
        <input id="rs-dob" type="date" value="${escapeHtml(r.dob)}" ${ro} />
      </div>
      <div data-field-wrap="adm_date">
        <label data-field-label="adm_date" class="block font-semibold text-slate-600 mb-1">Admission Date</label>
        <input id="rs-adm" type="date" value="${escapeHtml(r.adm_date)}" ${ro} />
      </div>
      <div data-field-wrap="form_b">
        <label data-field-label="form_b" class="block font-semibold text-slate-600 mb-1">Form-B (13 Digits)</label>
        <input id="rs-formb" value="${escapeHtml(r.form_b)}" placeholder="3230312345671" class="w-full px-3 py-2 border border-slate-300 rounded-lg font-mono" />
      </div>
      <div data-field-wrap="parent_phone">
        <label data-field-label="parent_phone" class="block font-semibold text-emerald-700 mb-1">Parent Phone No (11 Digits)</label>
        <input id="rs-phone" value="${escapeHtml(r.parent_phone)}" placeholder="0300-1234567" class="w-full px-3 py-2 border border-emerald-400 rounded-lg font-mono" />
      </div>
      <div data-field-wrap="parent_whatsapp">
        <label data-field-label="parent_whatsapp" class="block font-semibold text-emerald-700 mb-1">Parent WhatsApp No (11 Digits)</label>
        <input id="rs-wa" value="${escapeHtml(r.parent_whatsapp)}" placeholder="0300-1234567" class="w-full px-3 py-2 border border-emerald-400 rounded-lg font-mono" />
      </div>
      <div data-field-wrap="father_cnic">
        <label data-field-label="father_cnic" class="block font-semibold text-slate-600 mb-1">Father / Guardian CNIC</label>
        <input id="rs-fcnic" value="${escapeHtml(r.father_cnic)}" placeholder="32303-1234567-1" class="w-full px-3 py-2 border border-slate-300 rounded-lg font-mono" />
      </div>
      <div data-field-wrap="student_status">
        <label data-field-label="student_status" class="block font-semibold text-slate-600 mb-1">Student Status</label>
        <select id="rs-status" class="w-full px-3 py-2 border border-slate-300 rounded-lg">
          <option ${r.student_status==='Active'?'selected':''}>Active</option>
          <option ${r.student_status==='Struck Off'?'selected':''}>Struck Off</option>
          <option ${r.student_status==='SLC Issued'?'selected':''}>SLC Issued</option>
          <option ${r.student_status==='Passed Out'?'selected':''}>Passed Out</option>
        </select>
      </div>
      <div data-field-wrap="remarks">
        <label data-field-label="remarks" class="block font-semibold text-slate-600 mb-1">Remarks</label>
        <input id="rs-remarks" value="${escapeHtml(r.remarks)}" class="w-full px-3 py-2 border border-slate-300 rounded-lg" />
      </div>
      <div data-field-wrap="address" class="sm:col-span-2 lg:col-span-3">
        <label data-field-label="address" class="block font-semibold text-slate-600 mb-1">Home Address / Village / Mohalla</label>
        <input id="rs-addr" value="${escapeHtml(r.address)}" class="w-full px-3 py-2 border border-slate-300 rounded-lg" />
      </div>
      ${renderDeoGlobalCustomFieldsHtml('registry', r.custom_fields)}
      <div class="sm:col-span-2 lg:col-span-3 flex justify-end gap-2 pt-3 border-t border-slate-200">
        <button type="button" onclick="closeModal()" class="px-4 py-2 rounded-lg border border-slate-300 font-semibold">Cancel</button>
        <button type="submit" class="px-5 py-2 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white font-bold">Save Student</button>
      </div>
    </form>
  `, 'max-w-3xl');

  applyBuiltInFieldConfigToForm('registry', document.getElementById('reg-stu-form'));
  ['rs-phone', 'rs-wa'].forEach(id => {
    document.getElementById(id).addEventListener('input', e => e.target.value = formatPhoneDash(e.target.value));
  });
  document.getElementById('rs-fcnic').addEventListener('input', e => e.target.value = formatCNICDash(e.target.value));

  document.getElementById('reg-stu-form').addEventListener('submit', async e => {
    e.preventDefault();
    const phoneDigits = document.getElementById('rs-phone').value.replace(/\D/g, '');
    if (phoneDigits && phoneDigits.length !== 11) {
      return toast('Parent Phone No must be exactly 11 digits (e.g. 0300-1234567)', 'error');
    }
    const schId = session.role === 'deo' ? document.getElementById('rs-school').value : (r.school_id || session.school_id);
    const schObj = getSchoolById(schId);
    const rec = {
      ...r,
      id: regId || makeUUID(),
      school_id: schId,
      emis_code: schObj?.emis_code || r.emis_code || '',
      enrl_no: document.getElementById('rs-enrl').value.trim(),
      student_name: document.getElementById('rs-name').value.trim(),
      father_name: document.getElementById('rs-father').value.trim(),
      class_name: document.getElementById('rs-class').value.trim(),
      section_name: document.getElementById('rs-section').value.trim(),
      study_group: document.getElementById('rs-group').value.trim(),
      gender: document.getElementById('rs-gender').value,
      dob: document.getElementById('rs-dob').value || '',
      adm_date: document.getElementById('rs-adm').value || '',
      form_b: document.getElementById('rs-formb').value.trim(),
      parent_phone: document.getElementById('rs-phone').value.trim(),
      parent_whatsapp: document.getElementById('rs-wa').value.trim(),
      father_cnic: document.getElementById('rs-fcnic').value.trim(),
      student_status: document.getElementById('rs-status').value,
      remarks: document.getElementById('rs-remarks').value.trim(),
      address: document.getElementById('rs-addr').value.trim(),
      custom_fields: collectDeoGlobalCustomFields('registry', document.getElementById('reg-stu-form'), r.custom_fields || {})
    };

    let ok = true;
    if (isLiveMode) ok = await sbWrite('student_registry', buildRegistryDbPayload(rec));
    if (!ok) return toast('Failed to save student to Supabase — run Section 15 SQL and try again.', 'error');

    if (regId) {
      const idx = state.studentRegistry.findIndex(x => x.id === regId);
      if (idx >= 0) state.studentRegistry[idx] = rec; else state.studentRegistry.push(rec);
    } else {
      state.studentRegistry.unshift(rec);
    }
    saveState();
    closeModal();
    renderStudentRegistry();
    toast('Student record saved ✓');
  });
}
