// ============================================================================
// ============================================================================
// 5B. STUDENTS MODULE (10th CLASS 2026–2027 SCHEME: SCIENCE, MATRIC-TECH & HUMANITIES)
// ============================================================================
const HUMANITIES_ELECTIVES = [
  // 75 Marks (No Practical)
  { name: 'Advance Islamic Studies', max: 75 },
  { name: 'Arabic Studies (Al-Mutaliatul Arabia)', max: 75 },
  { name: 'Bustan-e-Adab', max: 75 },
  { name: 'Civics', max: 75 },
  { name: 'Economics (Muashiat)', max: 75 },
  { name: 'Education', max: 75 },
  { name: 'Elements of Home Economics', max: 75 },
  { name: 'English Grammar & Composition', max: 75 },
  { name: 'Environmental Studies (Mutalia Mahool)', max: 75 },
  { name: 'Farsi', max: 75 },
  { name: 'Geography', max: 75 },
  { name: 'Geometrical & Technical Drawing', max: 75 },
  { name: 'Home Economics', max: 75 },
  { name: 'Islamic History (Tareekh-e-Islam)', max: 75 },
  { name: 'Office Procedures (Daftari Dastoor-ul-Amal)', max: 75 },
  { name: 'Pakistan Studies (Elective)', max: 75 },
  { name: 'Principles of Accounting (Asool-e-Mahasba)', max: 75 },
  { name: 'Principles of Education (Mubadiat-e-Taleem)', max: 75 },
  { name: 'Punjabi', max: 75 },
  { name: 'Urdu Grammar & Composition (Urdu Qwaid-o-Insha)', max: 75 },
  // 60 Marks (Practical separate)
  { name: 'Food & Nutrition (Ghiza Aur Ghizaiat)', max: 60 },
  { name: 'Health & Physical Education', max: 60 },
  { name: 'Textile & Clothing (Parcha Bafi Aur Libas)', max: 60 },
  // 50 Marks (Practical separate)
  { name: 'Computer Science', max: 50 },
  // 40 Marks (Practical separate)
  { name: 'Agricultural Production Workbook (Zarai Padawar)', max: 40 },
  { name: 'Applied Electricity (Itlaqi Barqiat)', max: 40 },
  { name: 'Art & Model Drawing', max: 40 },
  { name: 'Beautician', max: 40 },
  { name: 'Civil Drafting', max: 40 },
  { name: 'Computer Hardware', max: 40 },
  { name: 'Dressmaking & Fashion Designing', max: 40 },
  { name: 'Electrical Wiring', max: 40 },
  { name: 'Fish Farming (Mahi Parwari)', max: 40 },
  { name: 'Poultry Farming', max: 40 },
  { name: 'Refrigeration & Air Conditioning', max: 40 },
  { name: 'Wood Working (Furniture Making)', max: 40 }
];

const STUDENT_GROUPS = [
  { id: 'Biology', label: 'Science — Biology (Total 555)' },
  { id: 'Computer Science', label: 'Science — Computer Science (Total 545)' },
  { id: 'Health Sciences (Matric-Tech)', label: 'Health Sciences — Matric-Tech (Total 535)' },
  { id: 'Agriculture Sciences (Matric-Tech)', label: 'Agriculture Sciences — Matric-Tech (Total 535)' },
  { id: 'Computer Science-Science (Matric-Tech)', label: 'Computer Science-Science — Matric-Tech (Total 535)' },
  { id: 'Fashion Designing (Matric-Tech)', label: 'Fashion Designing — Matric-Tech (Total 545)' },
  { id: 'Humanities', label: 'Humanities Group (450 + 2 Electives)' }
];

function getSubjectsForStudent(st) {
  const grp = st.study_group || st.elective_subject || 'Biology';
  const is9th = String(st.class_name || '10th') === '9th';
  const compulsoryCommon = [
    { key: 'english', label: 'English', short: 'Eng', max: 75 },
    { key: 'urdu', label: 'Urdu', short: 'Urdu', max: 75 },
    { key: 'pak_studies', label: is9th ? 'Islamiyat Compulsory' : 'Pakistan Studies', short: is9th ? 'Isl' : 'Pak St', max: 100 },
    { key: 'quran', label: 'Tarjuma-tul-Quran / Ethics', short: 'Quran', max: 50 }
  ];

  if (grp === 'Biology') {
    return [
      ...compulsoryCommon,
      { key: 'maths', label: 'Mathematics', short: 'Math', max: 75 },
      { key: 'physics', label: 'Physics', short: 'Phy', max: 60 },
      { key: 'chemistry', label: 'Chemistry', short: 'Chem', max: 60 },
      { key: 'elective', label: 'Biology', short: 'Bio', max: 60 }
    ];
  }
  if (grp === 'Computer Science') {
    return [
      ...compulsoryCommon,
      { key: 'maths', label: 'Mathematics', short: 'Math', max: 75 },
      { key: 'physics', label: 'Physics', short: 'Phy', max: 60 },
      { key: 'chemistry', label: 'Chemistry', short: 'Chem', max: 60 },
      { key: 'elective', label: 'Computer Science', short: 'CS', max: 50 }
    ];
  }
  if (grp === 'Health Sciences (Matric-Tech)') {
    return [
      ...compulsoryCommon,
      { key: 'maths', label: 'Mathematics', short: 'Math', max: 75 },
      { key: 'physics', label: 'Physics Tech', short: 'Phy-T', max: 40 },
      { key: 'chemistry', label: 'Chemistry Tech', short: 'Chm-T', max: 40 },
      { key: 'elective', label: 'Biology Tech', short: 'Bio-T', max: 40 },
      { key: 'tech_spec', label: 'Health Sciences', short: 'Health', max: 40 }
    ];
  }
  if (grp === 'Agriculture Sciences (Matric-Tech)') {
    return [
      ...compulsoryCommon,
      { key: 'maths', label: 'Mathematics', short: 'Math', max: 75 },
      { key: 'physics', label: 'Physics Tech', short: 'Phy-T', max: 40 },
      { key: 'chemistry', label: 'Chemistry Tech', short: 'Chm-T', max: 40 },
      { key: 'elective', label: 'Biology Tech', short: 'Bio-T', max: 40 },
      { key: 'tech_spec', label: 'Agriculture Sciences', short: 'Agri', max: 40 }
    ];
  }
  if (grp === 'Computer Science-Science (Matric-Tech)') {
    return [
      ...compulsoryCommon,
      { key: 'maths', label: 'Mathematics', short: 'Math', max: 75 },
      { key: 'physics', label: 'Physics Tech', short: 'Phy-T', max: 40 },
      { key: 'chemistry', label: 'Chemistry Tech', short: 'Chm-T', max: 40 },
      { key: 'elective', label: 'CS & Entrepreneurship Tech', short: 'CS-E', max: 40 },
      { key: 'tech_spec', label: 'ICT', short: 'ICT', max: 40 }
    ];
  }
  if (grp === 'Fashion Designing (Matric-Tech)') {
    return [
      ...compulsoryCommon,
      { key: 'maths', label: 'Mathematics', short: 'Math', max: 75 },
      { key: 'physics', label: 'General Science Tech', short: 'G.Sci-T', max: 50 },
      { key: 'chemistry', label: 'CS & Entrepreneurship Tech', short: 'CS-E', max: 40 },
      { key: 'elective', label: 'Comm. Skills & Personal Grooming', short: 'Comm', max: 40 },
      { key: 'tech_spec', label: 'Fashion Designing', short: 'Fash', max: 40 }
    ];
  }
  // Humanities
  const s1Obj = HUMANITIES_ELECTIVES.find(x => x.name === st.humanities_sub1) || HUMANITIES_ELECTIVES[3]; // Civics
  const s2Obj = HUMANITIES_ELECTIVES.find(x => x.name === st.humanities_sub2) || HUMANITIES_ELECTIVES[5]; // Education
  return [
    ...compulsoryCommon,
    { key: 'maths', label: 'General Mathematics', short: 'G.Math', max: 75 },
    { key: 'gen_sci', label: 'General Science', short: 'G.Sci', max: 75 },
    { key: 'hum_sub1', label: s1Obj.name, short: s1Obj.name.slice(0, 8), max: s1Obj.max },
    { key: 'hum_sub2', label: s2Obj.name, short: s2Obj.name.slice(0, 8), max: s2Obj.max }
  ];
}

function calcStudentResult(st) {
  const subjects = getSubjectsForStudent(st);
  const m = st.marks || {};
  let obtained = 0;
  let enteredCount = 0;
  let enteredMax = 0;
  let totalMax = 0;
  const failedSubjects = [];
  const absentSubjects = [];

  const details = subjects.map(sub => {
    totalMax += sub.max;
    const raw = m[sub.key];
    const isAbsent = raw === 'A' || raw === 'Absent' || raw === 'a';
    if (isAbsent) {
      enteredCount++;
      enteredMax += sub.max;
      absentSubjects.push(sub.label);
      failedSubjects.push(`${sub.label} (Absent)`);
      return { key: sub.key, label: sub.label, short: sub.short, max: sub.max, obt: 'A', isAbsent: true, pct: 0, status: 'Absent' };
    }
    const hasVal = raw !== null && raw !== undefined && String(raw).trim() !== '';
    if (!hasVal) {
      return { key: sub.key, label: sub.label, short: sub.short, max: sub.max, obt: null, isAbsent: false, pct: null, status: 'Pending' };
    }
    const num = Number(raw);
    const pct = (num / sub.max) * 100;
    const isFail = pct < 33;
    obtained += num;
    enteredCount++;
    enteredMax += sub.max;
    if (isFail) failedSubjects.push(sub.label);
    return { key: sub.key, label: sub.label, short: sub.short, max: sub.max, obt: num, isAbsent: false, pct, status: isFail ? 'Fail' : 'Pass' };
  });

  const overallPct = totalMax > 0 ? (obtained / totalMax) * 100 : 0;
  let status = 'In Progress';
  if (failedSubjects.length > 0) status = 'Fail';
  else if (enteredCount === subjects.length) status = 'Pass';

  let grade = '-';
  if (status === 'Fail') grade = 'F';
  else if (enteredCount > 0) {
    const pctBase = enteredCount === subjects.length ? overallPct : (enteredMax > 0 ? (obtained / enteredMax) * 100 : 0);
    if (pctBase >= 80) grade = 'A+';
    else if (pctBase >= 70) grade = 'A';
    else if (pctBase >= 60) grade = 'B';
    else if (pctBase >= 50) grade = 'C';
    else if (pctBase >= 40) grade = 'D';
    else if (pctBase >= 33) grade = 'E';
    else grade = 'F';
  }

  const missingSubjects = details.filter(d => d.status === 'Pending').map(d => d.label);
  return { details, subjectCount: subjects.length, obtained, enteredCount, enteredMax, totalMax, overallPct, failedSubjects, absentSubjects, missingSubjects, status, grade };
}

let studentPage = 1;
const STUDENT_PAGE_SIZE = 50;
let studentSearchTimer = null;
let studentDeoTab = 'status'; // 'status' | 'students'
let studentActivePhase = 'Phase I'; // 'Phase I' | 'Phase II'
let studentActiveClass = '10th';    // '10th' | '9th'

function getAllowedStudentPhases() {
  const allModes = [
    { phase: 'Phase I', cls: '10th', label: 'Mock Phase I — 10th Class', badge: 'Existing' },
    { phase: 'Phase II', cls: '10th', label: 'Mock Phase II — 10th Class', badge: 'Auto-Synced' },
    { phase: 'Phase II', cls: '9th', label: 'Mock Phase II — 9th Class', badge: 'Islamiyat 100' }
  ];
  if (session?.role === 'staff') {
    const me = getCurrentStaffRecord();
    const assigned = Array.isArray(me?.assigned_classes) ? me.assigned_classes : [];
    const allowedClasses = new Set(assigned.map(a => String(a.class_name || a).trim()));
    if (allowedClasses.has('All')) return allModes;
    return allModes.filter(m => allowedClasses.has(m.cls));
  }
  return allModes;
}

function buildStudentPhaseBarHtml() {
  const modes = getAllowedStudentPhases();
  if (!modes.some(m => m.phase === studentActivePhase && m.cls === studentActiveClass) && modes.length > 0) {
    studentActivePhase = modes[0].phase;
    studentActiveClass = modes[0].cls;
  }
  return `
    <div class="glass-surface rounded-xl p-3 shadow-sm flex flex-wrap items-center justify-between gap-2">
      <div class="flex flex-wrap items-center gap-2">
        ${modes.map(m => {
          const active = m.phase === studentActivePhase && m.cls === studentActiveClass;
          const cnt = getVisibleStudents().filter(s => (s.exam_phase || 'Phase I') === m.phase && (s.class_name || '10th') === m.cls).length;
          return `<button data-stu-mode="${m.phase}|${m.cls}" class="px-3.5 py-2 rounded-xl text-xs font-bold transition flex items-center gap-1.5 ${active ? 'bg-emerald-700 text-white shadow-sm' : 'bg-white text-slate-700 border border-slate-200 hover:bg-slate-50'}">
            <span>${escapeHtml(m.label)}</span>
            <span class="px-1.5 py-0.5 rounded-full text-[10px] ${active ? 'bg-white/20 text-white' : 'bg-slate-100 text-slate-600'}">${cnt}</span>
          </button>`;
        }).join('')}
      </div>
      ${studentActiveClass === '10th' && session?.role !== 'staff' ? `
        <button id="stu-sync-phases-btn" class="px-3 py-1.5 rounded-lg bg-indigo-50 hover:bg-indigo-100 text-indigo-800 border border-indigo-200 text-[11px] font-bold inline-flex items-center gap-1.5" title="Copy any missing 10th students between Phase I and Phase II without touching marks">
          <i data-lucide="arrow-left-right" class="w-3.5 h-3.5"></i> Sync All 10th Phase I ↔ II
        </button>
      ` : ''}
    </div>
  `;
}

function buildStudentPayload(rec) {
  const safeNum = v => (typeof v === 'number' && !isNaN(v)) ? v : null;
  const legacyPayload = {
    id: rec.id,
    school_id: rec.school_id,
    emis_code: rec.emis_code,
    student_name: rec.student_name,
    father_name: rec.father_name,
    roll_no: rec.roll_no,
    b_form: rec.b_form || null,
    class_name: rec.class_name || '10th',
    section_name: rec.section_name || '',
    elective_subject: rec.elective_subject || (rec.study_group === 'Computer Science' ? 'Computer Science' : 'Biology'),
    marks_physics: safeNum(rec.marks?.physics),
    marks_english: safeNum(rec.marks?.english),
    marks_chemistry: safeNum(rec.marks?.chemistry),
    marks_urdu: safeNum(rec.marks?.urdu),
    marks_elective: safeNum(rec.marks?.elective),
    marks_maths: safeNum(rec.marks?.maths),
    marks_quran: safeNum(rec.marks?.quran),
    marks_pak_studies: safeNum(rec.marks?.pak_studies)
  };
  const fullPayload = {
    ...legacyPayload,
    exam_phase: rec.exam_phase || 'Phase I',
    study_group: rec.study_group || 'Biology',
    humanities_sub1: rec.humanities_sub1 || null,
    humanities_sub2: rec.humanities_sub2 || null,
    subject_marks: rec.marks || {}
  };
  return { legacyPayload, fullPayload };
}

async function saveStudentRecordToCloud(rec) {
  const { fullPayload } = buildStudentPayload(rec);
  return await sbWrite('student_results', fullPayload, 'school_id,class_name,exam_phase,roll_no');
}

async function autoSyncTenthSibling(rec) {
  if (String(rec.class_name || '10th') !== '10th') return null;
  const curPhase = rec.exam_phase || 'Phase I';
  const siblingPhase = curPhase === 'Phase I' ? 'Phase II' : 'Phase I';
  let sib = state.students.find(x =>
    x.school_id === rec.school_id &&
    String(x.class_name || '10th') === '10th' &&
    (x.exam_phase || 'Phase I') === siblingPhase &&
    String(x.roll_no).trim() === String(rec.roll_no).trim()
  );
  if (sib) {
    // Update roster metadata ONLY — NEVER overwrite sibling marks!
    sib.student_name = rec.student_name;
    sib.father_name = rec.father_name;
    sib.b_form = rec.b_form;
    sib.section_name = rec.section_name;
    sib.study_group = rec.study_group;
    sib.elective_subject = rec.elective_subject;
    sib.humanities_sub1 = rec.humanities_sub1;
    sib.humanities_sub2 = rec.humanities_sub2;
  } else {
    sib = {
      id: makeUUID(),
      school_id: rec.school_id,
      emis_code: rec.emis_code,
      student_name: rec.student_name,
      father_name: rec.father_name,
      roll_no: rec.roll_no,
      b_form: rec.b_form,
      class_name: '10th',
      exam_phase: siblingPhase,
      section_name: rec.section_name,
      study_group: rec.study_group,
      elective_subject: rec.elective_subject,
      humanities_sub1: rec.humanities_sub1,
      humanities_sub2: rec.humanities_sub2,
      marks: {}
    };
    state.students.push(sib);
  }
  await saveStudentRecordToCloud(sib);
  return sib;
}

async function syncAllTenthPhases() {
  const tenthAll = getVisibleStudents().filter(s => String(s.class_name || '10th') === '10th');
  let synced = 0;
  for (const st of tenthAll) {
    const curPhase = st.exam_phase || 'Phase I';
    const siblingPhase = curPhase === 'Phase I' ? 'Phase II' : 'Phase I';
    const exists = state.students.some(x =>
      x.school_id === st.school_id &&
      String(x.class_name || '10th') === '10th' &&
      (x.exam_phase || 'Phase I') === siblingPhase &&
      String(x.roll_no).trim() === String(st.roll_no).trim()
    );
    if (!exists) {
      await autoSyncTenthSibling(st);
      synced++;
    }
  }
  saveState();
  renderStudents();
  toast(synced > 0 ? `Synced ${synced} missing 10th student(s) between Phase I & Phase II!` : 'All 10th students are already synced between Phase I & Phase II ✓');
}

function downloadStudentTemplate(format = 'xlsx') {
  const is9th = studentActiveClass === '9th';
  const subj100 = is9th ? 'Islamiyat (100)' : 'Pak Studies (100)';
  const sampleRows = [
    {
      'EMIS Code': session?.emis_code || '32330001',
      'Roll No': '101',
      'Student Name': 'Muhammad Ali',
      'Father Name': 'Muhammad Akram',
      'B-Form': '32304-1234567-1',
      'Section': 'A',
      'Study Group': 'Biology',
      'Humanities Sub 1': '',
      'Humanities Sub 2': '',
      'English (75)': '',
      'Urdu (75)': '',
      [subj100]: '',
      'Quran / Ethics (50)': '',
      'Maths (75)': '',
      'Physics (60)': '',
      'Chemistry (60)': '',
      'Bio / CS (60/50)': ''
    },
    {
      'EMIS Code': session?.emis_code || '32330001',
      'Roll No': '102',
      'Student Name': 'Ayesha Bibi',
      'Father Name': 'Ghulam Rasool',
      'B-Form': '32304-7654321-2',
      'Section': 'B',
      'Study Group': 'Humanities',
      'Humanities Sub 1': 'Civics',
      'Humanities Sub 2': 'Education',
      'English (75)': '',
      'Urdu (75)': '',
      [subj100]: '',
      'Quran / Ethics (50)': '',
      'Maths (75)': '',
      'Physics (60)': '',
      'Chemistry (60)': '',
      'Bio / CS (60/50)': ''
    }
  ];
  const baseName = `Mock_${studentActivePhase.replace(/\s+/g,'_')}_${studentActiveClass}_Student_Template`;
  if (format === 'csv') {
    const ws = XLSX.utils.json_to_sheet(sampleRows);
    const csv = XLSX.utils.sheet_to_csv(ws);
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `${baseName}.csv`;
    a.click();
    toast('CSV Student Template downloaded!');
  } else {
    exportToExcel(`${baseName}.xlsx`, sampleRows);
  }
}

function openImportStudentsModal() {
  const phaseLabel = `${studentActivePhase} — ${studentActiveClass} Class`;
  openModal(`Import Students (CSV / Excel) — ${phaseLabel}`, `
    <div class="space-y-4 text-xs">
      <div class="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-900">
        Upload a <strong>.CSV</strong> or <strong>.XLSX / .XLS</strong> file to bulk-import students into <strong>${escapeHtml(phaseLabel)}</strong>.
        ${studentActiveClass === '10th' ? '<br/><strong>Auto-Sync Active:</strong> Every imported 10th student will automatically mirror to both Phase I and Phase II (without overwriting existing marks).' : ''}
      </div>
      <div class="flex flex-wrap gap-2">
        <button type="button" id="imp-stu-dl-csv" class="px-3 py-1.5 rounded-lg border border-emerald-600 text-emerald-700 hover:bg-emerald-50 font-semibold">Download CSV Template</button>
        <button type="button" id="imp-stu-dl-xlsx" class="px-3 py-1.5 rounded-lg border border-indigo-600 text-indigo-700 hover:bg-indigo-50 font-semibold">Download Excel Template</button>
      </div>
      <div>
        <label class="block font-semibold text-slate-600 mb-1">Select CSV or Excel File *</label>
        <input id="imp-stu-file" type="file" accept=".csv,.xlsx,.xls" class="w-full px-3 py-2 border border-slate-300 rounded-lg bg-white" />
      </div>
      <div class="flex justify-end gap-2 pt-3 border-t border-slate-200">
        <button type="button" onclick="closeModal()" class="px-4 py-2 rounded-lg border border-slate-300 font-semibold">Cancel</button>
        <button type="button" id="imp-stu-run" class="px-4 py-2 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white font-bold">Import Students</button>
      </div>
    </div>
  `, 'max-w-lg');

  document.getElementById('imp-stu-dl-csv').addEventListener('click', () => downloadStudentTemplate('csv'));
  document.getElementById('imp-stu-dl-xlsx').addEventListener('click', () => downloadStudentTemplate('xlsx'));
  document.getElementById('imp-stu-run').addEventListener('click', async () => {
    const file = document.getElementById('imp-stu-file').files[0];
    if (!file) return toast('Please choose a CSV or Excel file first', 'error');
    try {
      const data = await file.arrayBuffer();
      const wb = XLSX.read(data, { type: 'array' });
      const rows = XLSX.utils.sheet_to_json(wb.Sheets[wb.SheetNames[0]], { defval: '' });
      if (!rows.length) return toast('File is empty', 'error');

      const parseMark = v => {
        const s = String(v ?? '').trim();
        if (s === '') return null;
        if (s.toUpperCase() === 'A' || s.toUpperCase() === 'ABSENT') return 'A';
        const n = Number(s);
        return isNaN(n) ? null : n;
      };

      let imported = 0;
      for (const r of rows) {
        const roll = String(r['Roll No'] || r['Roll'] || r.roll_no || '').trim();
        const sName = String(r['Student Name'] || r['Name'] || r.student_name || '').trim();
        if (!roll || !sName) continue;
        const emis = String(r['EMIS Code'] || r.emis_code || session?.emis_code || '').trim();
        const sch = (session?.role === 'school' || session?.role === 'staff')
          ? getSchoolById(session.school_id)
          : (state.schools.find(s => s.emis_code === emis) || state.schools[0]);
        if (!sch) continue;

        const grpRaw = String(r['Study Group'] || r['Group'] || r.study_group || 'Biology').trim();
        const validGrp = STUDENT_GROUPS.find(g => g.id.toLowerCase() === grpRaw.toLowerCase())?.id || 'Biology';
        const marks = {};
        const setIf = (k, val) => { const p = parseMark(val); if (p !== null) marks[k] = p; };
        setIf('english', r['English (75)'] ?? r['English']);
        setIf('urdu', r['Urdu (75)'] ?? r['Urdu']);
        setIf('pak_studies', r['Islamiyat (100)'] ?? r['Pak Studies (100)'] ?? r['Pakistan Studies'] ?? r['Islamiyat']);
        setIf('quran', r['Quran / Ethics (50)'] ?? r['Quran']);
        setIf('maths', r['Maths (75)'] ?? r['Mathematics'] ?? r['Maths']);
        setIf('physics', r['Physics (60)'] ?? r['Physics']);
        setIf('chemistry', r['Chemistry (60)'] ?? r['Chemistry']);
        setIf('elective', r['Bio / CS (60/50)'] ?? r['Biology'] ?? r['Computer Science'] ?? r['Elective']);

        const existing = state.students.find(x =>
          x.school_id === sch.id &&
          String(x.class_name || '10th') === studentActiveClass &&
          (x.exam_phase || 'Phase I') === studentActivePhase &&
          String(x.roll_no).trim() === roll
        );
        const rec = {
          id: existing ? existing.id : makeUUID(),
          school_id: sch.id,
          emis_code: sch.emis_code,
          student_name: sName,
          father_name: String(r['Father Name'] || r.father_name || '-').trim(),
          roll_no: roll,
          b_form: String(r['B-Form'] || r['B-Form No'] || r.b_form || '').trim(),
          class_name: studentActiveClass,
          exam_phase: studentActivePhase,
          section_name: String(r['Section'] || r.section_name || '').trim(),
          study_group: validGrp,
          elective_subject: validGrp === 'Computer Science' ? 'Computer Science' : 'Biology',
          humanities_sub1: String(r['Humanities Sub 1'] || '').trim(),
          humanities_sub2: String(r['Humanities Sub 2'] || '').trim(),
          marks: Object.assign({}, existing?.marks || {}, marks)
        };
        if (existing) {
          const idx = state.students.findIndex(x => x.id === existing.id);
          state.students[idx] = rec;
        } else {
          state.students.push(rec);
        }
        await saveStudentRecordToCloud(rec);
        if (studentActiveClass === '10th') await autoSyncTenthSibling(rec);
        imported++;
      }
      saveState();
      closeModal();
      if (session.role === 'deo') studentDeoTab = 'students';
      renderStudents();
      toast(`Imported ${imported} student(s) into ${phaseLabel}${studentActiveClass === '10th' ? ' (auto-synced Phase I ↔ II)' : ''}!`);
    } catch (err) {
      toast('Import failed: ' + err.message, 'error');
    }
  });
}

function renderStudents(searchQuery = '', schoolFilter = 'All', sectionFilter = 'All', page = 1, deoStatusFilter = 'All', resultStatusFilter = 'All') {
  studentPage = page;
  const phaseBarHtml = buildStudentPhaseBarHtml();
  const all = getVisibleStudents().filter(st =>
    (st.exam_phase || 'Phase I') === studentActivePhase &&
    String(st.class_name || '10th') === studentActiveClass
  );
  const q = searchQuery.toLowerCase();
  const schoolMap = new Map(state.schools.map(s => [s.id, s.school_name]));

  const bySchool = new Map();
  let totalEnrolled = 0, totalComplete = 0, totalPartial = 0, totalPass = 0, totalFail = 0;
  all.forEach(st => {
    totalEnrolled++;
    const res = calcStudentResult(st);
    const isComplete = res.enteredCount === res.subjectCount;
    if (isComplete) totalComplete++; else totalPartial++;
    if (res.status === 'Pass') totalPass++;
    else if (res.status === 'Fail') totalFail++;

    if (!bySchool.has(st.school_id)) {
      bySchool.set(st.school_id, { enrolled: 0, complete: 0, partial: 0, pass: 0, fail: 0 });
    }
    const b = bySchool.get(st.school_id);
    b.enrolled++;
    if (isComplete) b.complete++; else b.partial++;
    if (res.status === 'Pass') b.pass++;
    else if (res.status === 'Fail') b.fail++;
  });

  const schoolStatusRows = state.schools.map(sch => {
    const b = bySchool.get(sch.id) || { enrolled: 0, complete: 0, partial: 0, pass: 0, fail: 0 };
    let status = 'Pending';
    if (b.enrolled > 0 && b.partial === 0) status = 'Completed';
    else if (b.enrolled > 0) status = 'In Progress';
    return { sch, ...b, status };
  });

  const schoolsUpdatedCount = schoolStatusRows.filter(x => x.enrolled > 0).length;
  const schoolsPendingCount = schoolStatusRows.length - schoolsUpdatedCount;

  // DEO TAB 1: SCHOOL-WISE STATUS & PENDING DEFAULTERS
  if (session.role === 'deo' && studentDeoTab === 'status') {
    const filteredSchools = schoolStatusRows.filter(row => {
      if (deoStatusFilter === 'Pending' && row.status !== 'Pending') return false;
      if (deoStatusFilter === 'Updated' && row.enrolled === 0) return false;
      if (deoStatusFilter === 'In Progress' && row.status !== 'In Progress') return false;
      if (deoStatusFilter === 'Completed' && row.status !== 'Completed') return false;
      if (!q) return true;
      return (row.sch.school_name || '').toLowerCase().includes(q)
        || (row.sch.emis_code || '').includes(q)
        || (row.sch.head_name || '').toLowerCase().includes(q);
    });

    const sRowsHtml = filteredSchools.map((row, idx) => {
      const badge = row.status === 'Completed'
        ? 'bg-emerald-100 text-emerald-800'
        : row.status === 'In Progress'
          ? 'bg-amber-100 text-amber-800'
          : 'bg-rose-100 text-rose-800';
      return `
        <tr class="hover:bg-slate-50 border-b border-slate-100 text-xs">
          <td class="px-3 py-2.5 font-mono text-slate-500">${idx + 1}</td>
          <td class="px-3 py-2.5 font-mono font-bold text-slate-700">${escapeHtml(row.sch.emis_code)}</td>
          <td class="px-3 py-2.5 font-semibold text-slate-900">${escapeHtml(row.sch.school_name)}</td>
          <td class="px-3 py-2.5 text-slate-600">${escapeHtml(row.sch.head_name || '-')}<div class="text-[11px] font-mono text-slate-400 flex items-center">${escapeHtml(row.sch.head_phone_whatsapp || '')}${renderWaIconBtn(row.sch.head_phone_whatsapp, `Assalam-o-Alaikum ${row.sch.head_name || 'Head'} Sb, ${row.sch.school_name} (${row.sch.emis_code}) Mock ${studentActivePhase} (${studentActiveClass} Class) status is ${row.status}${row.partial > 0 ? ' (' + row.partial + ' partial student(s) pending)' : ''}. Kindly complete on deosemzg.github.io urgently. — Office of DEO (SE) Muzaffargarh`, 'Send WhatsApp Reminder to Head')}</div></td>
          <td class="px-3 py-2.5 text-center font-extrabold text-slate-900">${row.enrolled}</td>
          <td class="px-3 py-2.5 text-center font-bold text-emerald-700">${row.complete}</td>
          <td class="px-3 py-2.5 text-center font-bold text-amber-700">${row.partial > 0 ? `<button data-deo-open-pending="${row.sch.id}" class="px-2 py-0.5 rounded-full bg-amber-100 hover:bg-amber-200 text-amber-900 font-extrabold underline cursor-pointer" title="View only the ${row.partial} pending student(s) of this school">${row.partial}</button>` : '0'}</td>
          <td class="px-3 py-2.5 text-center text-emerald-700 font-semibold">${row.pass}</td>
          <td class="px-3 py-2.5 text-center text-rose-700 font-semibold">${row.fail}</td>
          <td class="px-3 py-2.5 text-center"><span class="px-2 py-0.5 rounded-full text-[10px] font-bold ${badge}">${row.status}</span></td>
          <td class="px-3 py-2.5 text-right">
            <button data-deo-open-sch="${row.sch.id}" class="px-2.5 py-1 rounded bg-emerald-50 hover:bg-emerald-100 text-emerald-800 font-semibold">View Students</button>
          </td>
        </tr>
      `;
    }).join('');

    document.getElementById('main-content').innerHTML = `
      <div class="space-y-4">
        ${phaseBarHtml}
        <div class="grid grid-cols-2 lg:grid-cols-4 gap-3">
          <div class="glass-surface rounded-xl p-3.5 shadow-sm">
            <div class="text-[11px] font-semibold text-slate-500 uppercase">Schools Updated</div>
            <div class="text-xl font-extrabold text-emerald-800 mt-1">${schoolsUpdatedCount} <span class="text-xs font-semibold text-slate-400">/ ${schoolStatusRows.length}</span></div>
            <div class="text-[11px] text-rose-600 font-semibold mt-0.5">Pending Schools: ${schoolsPendingCount}</div>
          </div>
          <div class="glass-surface rounded-xl p-3.5 shadow-sm">
            <div class="text-[11px] font-semibold text-slate-500 uppercase">${escapeHtml(studentActiveClass)} Students (${escapeHtml(studentActivePhase)})</div>
            <div class="text-xl font-extrabold text-slate-900 mt-1">${totalEnrolled}</div>
            <div class="text-[11px] text-slate-500 mt-0.5">Across ${schoolsUpdatedCount} school(s)</div>
          </div>
          <div class="glass-surface rounded-xl p-3.5 shadow-sm">
            <div class="text-[11px] font-semibold text-emerald-700 uppercase">Complete Results</div>
            <div class="text-xl font-extrabold text-emerald-700 mt-1">${totalComplete}</div>
            <div class="text-[11px] text-slate-500 mt-0.5">Pass: ${totalPass} | Fail/Absent: ${totalFail}</div>
          </div>
          <div class="glass-surface rounded-xl p-3.5 shadow-sm">
            <div class="text-[11px] font-semibold text-amber-700 uppercase">Partial / Ongoing</div>
            <div class="text-xl font-extrabold text-amber-700 mt-1">${totalPartial}</div>
            <div class="text-[11px] text-slate-500 mt-0.5">Subjects remaining</div>
          </div>
        </div>

        <div class="flex flex-wrap items-center gap-2">
          <button id="stu-tab-status" class="px-4 py-2 rounded-lg bg-emerald-700 text-white text-xs font-bold shadow-sm">School-Wise Status &amp; Pending (${schoolStatusRows.length})</button>
          <button id="stu-tab-list" class="px-4 py-2 rounded-lg bg-white/80 hover:bg-white border border-slate-300 text-slate-700 text-xs font-bold">All Students Result Sheet (${totalEnrolled})</button>
        </div>

        <div class="glass-surface rounded-xl shadow-sm overflow-hidden">
          <div class="p-4 border-b border-slate-200 flex flex-wrap items-center justify-between gap-3">
            <div class="flex flex-wrap items-center gap-2 flex-1">
              <input id="stu-deo-search" value="${escapeHtml(searchQuery)}" placeholder="Search School Name, EMIS, Head..." class="w-full sm:max-w-xs px-3 py-2 border border-slate-300 rounded-lg text-xs outline-none focus:ring-2 focus:ring-emerald-600" />
              <select id="stu-deo-status-filter" class="px-3 py-2 border border-slate-300 rounded-lg text-xs bg-white font-semibold">
                <option value="All" ${deoStatusFilter==='All'?'selected':''}>All Schools (${schoolStatusRows.length})</option>
                <option value="Pending" ${deoStatusFilter==='Pending'?'selected':''}>Pending / Defaulter Schools (${schoolsPendingCount})</option>
                <option value="Updated" ${deoStatusFilter==='Updated'?'selected':''}>Updated Schools (${schoolsUpdatedCount})</option>
                <option value="In Progress" ${deoStatusFilter==='In Progress'?'selected':''}>In Progress / Partial</option>
                <option value="Completed" ${deoStatusFilter==='Completed'?'selected':''}>Completed (All Subjects)</option>
              </select>
            </div>
            <div class="flex flex-wrap items-center gap-2">
              <button id="stu-def-wa" class="px-3 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold" title="Copy Filtered Schools for WhatsApp">${deoStatusFilter==='All'||deoStatusFilter==='Pending' ? 'WhatsApp Defaulters' : 'WhatsApp ' + escapeHtml(deoStatusFilter)}</button>
              <button id="stu-def-pdf" class="px-3 py-2 rounded-lg bg-rose-700 hover:bg-rose-800 text-white text-xs font-semibold">${deoStatusFilter==='All'||deoStatusFilter==='Pending' ? 'Defaulter PDF' : escapeHtml(deoStatusFilter) + ' PDF'}</button>
              <button id="stu-def-xlsx" class="px-3 py-2 rounded-lg bg-amber-600 hover:bg-amber-700 text-white text-xs font-semibold">${deoStatusFilter==='All'||deoStatusFilter==='Pending' ? 'Defaulter Excel' : escapeHtml(deoStatusFilter) + ' Excel'}</button>
              <button id="stu-status-excel" class="px-3 py-2 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-semibold flex items-center gap-1.5">
                <i data-lucide="file-spreadsheet" class="w-3.5 h-3.5"></i> Status Excel
              </button>
              <button id="stu-status-pdf" class="px-3 py-2 rounded-lg bg-slate-800 hover:bg-slate-900 text-white text-xs font-semibold flex items-center gap-1.5">
                <i data-lucide="file-text" class="w-3.5 h-3.5"></i> Status PDF
              </button>
              <button id="stu-deo-pend-stu-xlsx" class="px-3 py-2 rounded-lg bg-orange-600 hover:bg-orange-700 text-white text-xs font-semibold flex items-center gap-1.5" title="Export all individual students with missing subjects across filtered schools">
                <i data-lucide="file-spreadsheet" class="w-3.5 h-3.5"></i> Pending Students Excel
              </button>
              <button id="stu-deo-pend-stu-pdf" class="px-3 py-2 rounded-lg bg-rose-800 hover:bg-rose-900 text-white text-xs font-semibold flex items-center gap-1.5" title="Export PDF of individual students with missing subjects">
                <i data-lucide="file-text" class="w-3.5 h-3.5"></i> Pending Students PDF
              </button>
            </div>
          </div>
          <div class="overflow-x-auto">
            <table class="w-full text-left border-collapse">
              <thead class="bg-slate-50 border-b border-slate-200 text-[11px] font-bold text-slate-600 uppercase">
                <tr>
                  <th class="px-3 py-2.5">Sr.</th>
                  <th class="px-3 py-2.5">EMIS</th>
                  <th class="px-3 py-2.5">School Name</th>
                  <th class="px-3 py-2.5">Head &amp; Phone</th>
                  <th class="px-3 py-2.5 text-center">Enrolled</th>
                  <th class="px-3 py-2.5 text-center">Complete</th>
                  <th class="px-3 py-2.5 text-center">Partial</th>
                  <th class="px-3 py-2.5 text-center">Pass</th>
                  <th class="px-3 py-2.5 text-center">Fail</th>
                  <th class="px-3 py-2.5 text-center">Status</th>
                  <th class="px-3 py-2.5 text-right">Action</th>
                </tr>
              </thead>
              <tbody>${sRowsHtml || '<tr><td colspan="11" class="p-8 text-center text-xs text-slate-400">No schools match this filter.</td></tr>'}</tbody>
            </table>
          </div>
        </div>
      </div>
    `;

    document.querySelectorAll('[data-stu-mode]').forEach(b => b.addEventListener('click', () => {
      const [ph, cl] = b.dataset.stuMode.split('|');
      studentActivePhase = ph; studentActiveClass = cl;
      renderStudents('', 'All', 'All', 1, 'All');
    }));
    document.getElementById('stu-sync-phases-btn')?.addEventListener('click', syncAllTenthPhases);
    const isDefaultPendingMode = (deoStatusFilter === 'All' || deoStatusFilter === 'Pending');
    const targetExportRows = isDefaultPendingMode
      ? schoolStatusRows.filter(r => r.status === 'Pending')
      : filteredSchools;
    const targetSchoolsList = targetExportRows.map(r => r.sch);
    const statusSlug = isDefaultPendingMode ? 'Defaulters' : deoStatusFilter.replace(/\s+/g, '_');
    const listLabel = isDefaultPendingMode ? 'Pending / Defaulter Schools' : `${deoStatusFilter} Schools`;
    const defTitle = `Mock ${studentActivePhase} (${studentActiveClass} Class) — ${listLabel}`;
    const defFile = `Mock_${studentActivePhase.replace(/\s+/g,'_')}_${studentActiveClass}_${statusSlug}`;

    document.getElementById('stu-def-wa')?.addEventListener('click', () => {
      if (isDefaultPendingMode) {
        copyDefaultersWhatsApp(`Mock ${studentActivePhase} (${studentActiveClass} Class)`, targetSchoolsList);
      } else {
        if (!targetExportRows.length) return toast(`No ${deoStatusFilter} schools found to copy.`, 'info');
        const lines = targetExportRows.map((r, i) =>
          `${i + 1}. ${r.sch.emis_code} - ${r.sch.school_name} (${r.sch.head_name || 'Head'}, ${r.sch.head_phone_whatsapp || '-'}) — Enrolled: ${r.enrolled}, Complete: ${r.complete}, Partial: ${r.partial}`
        );
        const msg = `*OFFICE OF THE DEO (SE) MUZAFFARGARH*\n*${defTitle}*\nTotal Schools: ${targetExportRows.length}\n\n${lines.join('\n')}`;
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(msg).then(() => toast(`Copied ${targetExportRows.length} ${deoStatusFilter} school(s) for WhatsApp ✓`));
        } else {
          toast(`Prepared ${targetExportRows.length} ${deoStatusFilter} school(s).`, 'info');
        }
      }
    });
    document.getElementById('stu-def-pdf')?.addEventListener('click', () => {
      if (isDefaultPendingMode) {
        exportDefaultersPDF(`Mock ${studentActivePhase} (${studentActiveClass} Class)`, targetSchoolsList, defFile);
      } else {
        if (!targetExportRows.length) return toast(`No ${deoStatusFilter} schools found to export.`, 'info');
        const headers = ['Sr.', 'EMIS', 'School Name', 'Head Name', 'WhatsApp', 'Enrolled', 'Complete', 'Partial', 'Pass', 'Fail', 'Status'];
        const body = targetExportRows.map((r, i) => [
          String(i + 1), r.sch.emis_code, r.sch.school_name, r.sch.head_name || '-', r.sch.head_phone_whatsapp || '-',
          String(r.enrolled), String(r.complete), String(r.partial), String(r.pass), String(r.fail), r.status
        ]);
        exportToPDF(defTitle, headers, body, defFile);
      }
    });
    document.getElementById('stu-def-xlsx')?.addEventListener('click', () => {
      if (isDefaultPendingMode) {
        exportDefaultersExcel(`Mock ${studentActivePhase} (${studentActiveClass} Class)`, targetSchoolsList, defFile);
      } else {
        if (!targetExportRows.length) return toast(`No ${deoStatusFilter} schools found to export.`, 'info');
        const data = targetExportRows.map((r, i) => ({
          'Sr.': i + 1,
          'EMIS Code': r.sch.emis_code,
          'School Name': r.sch.school_name,
          'Head Name': r.sch.head_name || '',
          'Head Phone': r.sch.head_phone_whatsapp || '',
          'Enrolled': r.enrolled,
          'Complete Results': r.complete,
          'Partial / In Progress': r.partial,
          'Passed': r.pass,
          'Failed / Absent': r.fail,
          'Status': r.status
        }));
        exportToExcel(defFile, data);
      }
    });
    document.getElementById('stu-tab-list').addEventListener('click', () => { studentDeoTab = 'students'; renderStudents('', 'All', 'All', 1); });
    document.getElementById('stu-deo-search').addEventListener('input', e => {
      const val = e.target.value, pos = e.target.selectionStart;
      clearTimeout(studentSearchTimer);
      studentSearchTimer = setTimeout(() => {
        renderStudents(val, 'All', 'All', 1, document.getElementById('stu-deo-status-filter').value);
        const inp = document.getElementById('stu-deo-search');
        if (inp) { inp.focus(); inp.setSelectionRange(pos, pos); }
        lucide.createIcons();
      }, 180);
    });
    document.getElementById('stu-deo-status-filter').addEventListener('change', e => renderStudents(document.getElementById('stu-deo-search').value, 'All', 'All', 1, e.target.value));
    document.getElementById('stu-status-excel').addEventListener('click', () => {
      const data = filteredSchools.map(r => ({
        'EMIS Code': r.sch.emis_code,
        'School Name': r.sch.school_name,
        'Head Name': r.sch.head_name || '',
        'Head Phone': r.sch.head_phone_whatsapp || '',
        '10th Students Enrolled': r.enrolled,
        'Complete Results': r.complete,
        'Partial / Ongoing': r.partial,
        'Passed': r.pass,
        'Failed / Absent': r.fail,
        'Status': r.status
      }));
      exportToExcel(`${studentActiveClass}_Mock_${studentActivePhase.replace(/\s+/g,'_')}_School_Status_${deoStatusFilter}`, data);
    });
    document.getElementById('stu-status-pdf').addEventListener('click', () => {
      const headers = ['EMIS', 'School Name', 'Head Name', 'Phone', 'Enrolled', 'Complete', 'Partial', 'Pass', 'Fail', 'Status'];
      const body = filteredSchools.map(r => [
        r.sch.emis_code, r.sch.school_name, r.sch.head_name || '-', r.sch.head_phone_whatsapp || '-',
        String(r.enrolled), String(r.complete), String(r.partial), String(r.pass), String(r.fail), r.status
      ]);
      exportToPDF(`${studentActiveClass} Class Mock ${studentActivePhase} — School-Wise Status (${deoStatusFilter})`, headers, body, `${studentActiveClass}_Mock_${studentActivePhase.replace(/\s+/g,'_')}_School_Status_${deoStatusFilter}`);
    });
    document.querySelectorAll('[data-deo-open-sch]').forEach(b => b.addEventListener('click', () => {
      studentDeoTab = 'students';
      renderStudents('', b.dataset.deoOpenSch, 'All', 1, 'All', 'All');
    }));
    document.querySelectorAll('[data-deo-open-pending]').forEach(b => b.addEventListener('click', () => {
      studentDeoTab = 'students';
      renderStudents('', b.dataset.deoOpenPending, 'All', 1, 'All', 'Pending');
    }));
    const buildDistrictPendingStudents = () => {
      const allowedSchoolIds = new Set(filteredSchools.map(r => r.sch.id));
      const schById = new Map(state.schools.map(s => [s.id, s]));
      return all.filter(st => allowedSchoolIds.has(st.school_id)).map(st => ({ st, res: calcStudentResult(st), sch: schById.get(st.school_id) })).filter(x => x.res.enteredCount < x.res.subjectCount);
    };
    document.getElementById('stu-deo-pend-stu-xlsx')?.addEventListener('click', () => {
      const pList = buildDistrictPendingStudents();
      if (!pList.length) return toast('No pending/partial students found in the filtered schools!', 'info');
      const data = pList.map(({ st, res, sch }, i) => ({
        'Sr.': i + 1,
        'EMIS Code': sch?.emis_code || st.emis_code || '',
        'School Name': sch?.school_name || '',
        'Head Name': sch?.head_name || '',
        'Roll No': st.roll_no,
        'Student Name': st.student_name,
        'Father Name': st.father_name,
        'Class / Section': `${st.class_name || '10th'}${st.section_name ? ' - ' + st.section_name : ''}`,
        'Study Group': st.study_group || st.elective_subject || 'Biology',
        'Subjects Entered': `${res.enteredCount}/${res.subjectCount}`,
        'Missing Subjects': res.missingSubjects.join(', ')
      }));
      exportToExcel(`${studentActiveClass}_Mock_${studentActivePhase.replace(/\s+/g,'_')}_Pending_Students_List`, data);
    });
    document.getElementById('stu-deo-pend-stu-pdf')?.addEventListener('click', () => {
      const pList = buildDistrictPendingStudents();
      if (!pList.length) return toast('No pending/partial students found in the filtered schools!', 'info');
      const headers = ['Sr.', 'EMIS', 'School Name', 'Roll No', 'Student & Father', 'Group', 'Entered', 'Missing Subjects'];
      const body = pList.map(({ st, res, sch }, i) => [
        String(i + 1), sch?.emis_code || '', sch?.school_name || '', st.roll_no || '-',
        `${st.student_name} / ${st.father_name}`, st.study_group || st.elective_subject || 'Biology',
        `${res.enteredCount}/${res.subjectCount}`, res.missingSubjects.join(', ')
      ]);
      exportToPDF(`${studentActiveClass} Class Mock ${studentActivePhase} — Pending / Partial Students List (${pList.length})`, headers, body, `${studentActiveClass}_Mock_${studentActivePhase.replace(/\s+/g,'_')}_Pending_Students_List`);
    });
    lucide.createIcons();
    return;
  }

  // STUDENTS RESULT SHEET VIEW
  const sectionsSet = [...new Set(all.map(s => (s.section_name || '').trim()).filter(Boolean))].sort();
  const list = all.filter(s => {
    if (session.role === 'deo' && schoolFilter !== 'All' && s.school_id !== schoolFilter) return false;
    if (sectionFilter !== 'All' && (s.section_name || '').trim() !== sectionFilter) return false;
    if (!q) return true;
    return (s.student_name || '').toLowerCase().includes(q)
      || (s.father_name || '').toLowerCase().includes(q)
      || String(s.roll_no || '').toLowerCase().includes(q)
      || String(s.b_form || '').toLowerCase().includes(q)
      || (s.section_name || '').toLowerCase().includes(q)
      || (s.study_group || s.elective_subject || '').toLowerCase().includes(q)
      || (schoolMap.get(s.school_id) || '').toLowerCase().includes(q);
  });

  let passCount = 0, failCount = 0, progCount = 0, pendingSubCount = 0;
  const computedAll = list.map(s => {
    const res = calcStudentResult(s);
    if (res.status === 'Pass') passCount++;
    else if (res.status === 'Fail') failCount++;
    else progCount++;
    if (res.enteredCount < res.subjectCount) pendingSubCount++;
    return { st: s, res };
  });
  const computed = computedAll.filter(({ res }) => {
    if (resultStatusFilter === 'Pending') return res.enteredCount < res.subjectCount;
    if (resultStatusFilter === 'Complete') return res.enteredCount === res.subjectCount;
    if (resultStatusFilter === 'Pass') return res.status === 'Pass';
    if (resultStatusFilter === 'Fail') return res.status === 'Fail';
    return true;
  });

  const totalPages = Math.max(1, Math.ceil(computed.length / STUDENT_PAGE_SIZE));
  if (studentPage > totalPages) studentPage = totalPages;
  const startIdx = (studentPage - 1) * STUDENT_PAGE_SIZE;
  const pageItems = computed.slice(startIdx, startIdx + STUDENT_PAGE_SIZE);

  const rowsHtml = pageItems.map(({ st, res }, i) => {
    const subChips = res.details.map(d => {
      if (d.isAbsent) return `<span class="inline-block px-1.5 py-0.5 rounded bg-rose-600 text-white font-bold text-[10px] mr-1 mb-1">${escapeHtml(d.short)}: A</span>`;
      if (d.obt === null) return `<span class="inline-block px-1.5 py-0.5 rounded bg-slate-100 text-slate-400 text-[10px] mr-1 mb-1">${escapeHtml(d.short)}: -</span>`;
      const cls = d.status === 'Fail' ? 'bg-rose-100 text-rose-800 font-bold border border-rose-200' : 'bg-emerald-50 text-emerald-800';
      return `<span class="inline-block px-1.5 py-0.5 rounded ${cls} text-[10px] mr-1 mb-1">${escapeHtml(d.short)}: ${d.obt}/${d.max}</span>`;
    }).join('');
    const stBadge = res.status === 'Pass'
      ? 'bg-emerald-100 text-emerald-800'
      : res.status === 'Fail'
        ? 'bg-rose-100 text-rose-800'
        : 'bg-amber-100 text-amber-800';
    return `
      <tr class="hover:bg-slate-50 border-b border-slate-100 text-xs">
        <td class="px-3 py-2.5 font-mono text-slate-500">${startIdx + i + 1}</td>
        <td class="px-3 py-2.5 font-mono font-bold text-slate-800">${escapeHtml(st.roll_no)}<div class="text-[10px] text-slate-400 font-normal">${escapeHtml(st.b_form || '')}</div></td>
        <td class="px-3 py-2.5 font-semibold text-slate-900">${escapeHtml(st.student_name)}<div class="text-[11px] text-slate-500">S/D/o ${escapeHtml(st.father_name)}</div></td>
        ${session.role === 'deo' ? `<td class="px-3 py-2.5 text-[11px]">${escapeHtml(schoolMap.get(st.school_id) || '')}</td>` : ''}
        <td class="px-3 py-2.5 whitespace-nowrap"><span class="px-2 py-0.5 rounded bg-slate-100 text-slate-700 font-bold text-[10px]">${escapeHtml(st.class_name || '10th')}${st.section_name ? ' - ' + escapeHtml(st.section_name) : ''}</span><div class="text-[10px] text-emerald-800 font-semibold mt-0.5">${escapeHtml(st.study_group || st.elective_subject || 'Biology')}</div></td>
        <td class="px-3 py-2.5 max-w-xs">${subChips}</td>
        <td class="px-3 py-2.5 text-center font-bold text-slate-900 whitespace-nowrap">${res.obtained} / ${res.totalMax}<div class="text-[11px] font-semibold text-emerald-700">${res.overallPct.toFixed(1)}%</div></td>
        <td class="px-3 py-2.5 text-center whitespace-nowrap">
          <span class="px-2 py-0.5 rounded-full text-[10px] font-bold ${stBadge}">${res.status}</span>
          ${res.failedSubjects.length ? `<div class="text-[10px] text-rose-600 mt-0.5">Fail/A: ${res.failedSubjects.length}</div>` : `<div class="text-[10px] text-slate-400 mt-0.5">${res.enteredCount}/${res.subjectCount} Sub</div>`}
          ${res.missingSubjects.length ? `<div class="text-[10px] text-amber-800 bg-amber-50 border border-amber-200 rounded px-1.5 py-0.5 mt-1 font-semibold max-w-[160px] whitespace-normal">Missing: ${escapeHtml(res.missingSubjects.join(', '))}</div>` : ''}
        </td>
        <td class="px-3 py-2.5 text-right whitespace-nowrap">
          <button data-stu-card="${st.id}" class="px-2 py-1 rounded bg-indigo-50 hover:bg-indigo-100 text-indigo-700 font-semibold mr-1">Result Card</button>
          <button data-edit-stu="${st.id}" class="px-2 py-1 rounded bg-slate-100 hover:bg-emerald-100 text-slate-700 font-semibold mr-1">Edit / Marks</button>
          ${session.role !== 'staff' ? `<button data-del-stu="${st.id}" class="px-2 py-1 rounded bg-rose-50 hover:bg-rose-100 text-rose-700 font-semibold">Delete</button>` : ''}
        </td>
      </tr>
    `;
  }).join('');

  document.getElementById('main-content').innerHTML = `
    <div class="space-y-4">
      ${phaseBarHtml}
      <div class="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div class="glass-surface rounded-xl p-3.5 shadow-sm">
          <div class="text-[11px] font-semibold text-slate-500 uppercase">${escapeHtml(studentActiveClass)} Enrolled (${escapeHtml(studentActivePhase)})</div>
          <div class="text-xl font-extrabold text-slate-900 mt-1">${computed.length}</div>
        </div>
        <div class="glass-surface rounded-xl p-3.5 shadow-sm">
          <div class="text-[11px] font-semibold text-emerald-700 uppercase">Passed (All &ge;33%)</div>
          <div class="text-xl font-extrabold text-emerald-700 mt-1">${passCount}</div>
        </div>
        <div class="glass-surface rounded-xl p-3.5 shadow-sm">
          <div class="text-[11px] font-semibold text-rose-700 uppercase">Failed / Absent</div>
          <div class="text-xl font-extrabold text-rose-700 mt-1">${failCount}</div>
        </div>
        <div class="glass-surface rounded-xl p-3.5 shadow-sm">
          <div class="text-[11px] font-semibold text-amber-700 uppercase">Ongoing / Partial</div>
          <div class="text-xl font-extrabold text-amber-700 mt-1">${progCount}</div>
        </div>
      </div>

      ${session.role === 'deo' ? `
        <div class="flex flex-wrap items-center gap-2">
          <button id="stu-tab-status" class="px-4 py-2 rounded-lg bg-white/80 hover:bg-white border border-slate-300 text-slate-700 text-xs font-bold">School-Wise Status &amp; Pending (${schoolStatusRows.length})</button>
          <button id="stu-tab-list" class="px-4 py-2 rounded-lg bg-emerald-700 text-white text-xs font-bold shadow-sm">All Students Result Sheet (${totalEnrolled})</button>
        </div>
      ` : ''}

      <div class="glass-surface rounded-xl shadow-sm overflow-hidden">
        <div class="p-4 border-b border-slate-200 flex flex-wrap items-center justify-between gap-3">
          <div class="flex flex-wrap items-center gap-2 flex-1">
            <input id="stu-search" value="${escapeHtml(searchQuery)}" placeholder="Search Name, Father, Roll No, Group, Section..." class="w-full sm:max-w-xs px-3 py-2 border border-slate-300 rounded-lg text-xs outline-none focus:ring-2 focus:ring-emerald-600" />
            ${session.role === 'deo' ? `
              <select id="stu-school-filter" class="px-3 py-2 border border-slate-300 rounded-lg text-xs bg-white max-w-[220px]">
                <option value="All">All Schools</option>
                ${state.schools.map(s => `<option value="${s.id}" ${schoolFilter===s.id?'selected':''}>${escapeHtml(s.school_name)} (${s.emis_code})</option>`).join('')}
              </select>
            ` : ''}
            <select id="stu-section-filter" class="px-3 py-2 border border-slate-300 rounded-lg text-xs bg-white">
              <option value="All">All Sections</option>
              ${sectionsSet.map(sec => `<option value="${escapeHtml(sec)}" ${sectionFilter===sec?'selected':''}>Section ${escapeHtml(sec)}</option>`).join('')}
            </select>
            <select id="stu-result-status-filter" class="px-3 py-2 border border-amber-300 rounded-lg text-xs bg-amber-50/70 font-semibold text-slate-800">
              <option value="All" ${resultStatusFilter==='All'?'selected':''}>All Students (${computedAll.length})</option>
              <option value="Pending" ${resultStatusFilter==='Pending'?'selected':''}>Pending / Missing Subjects (${pendingSubCount})</option>
              <option value="Complete" ${resultStatusFilter==='Complete'?'selected':''}>Complete All Subjects (${computedAll.length - pendingSubCount})</option>
              <option value="Pass" ${resultStatusFilter==='Pass'?'selected':''}>Pass Only (${passCount})</option>
              <option value="Fail" ${resultStatusFilter==='Fail'?'selected':''}>Fail / Absent (${failCount})</option>
            </select>
          </div>
          <div class="flex flex-wrap items-center gap-2">
            ${pendingSubCount > 0 ? `
              <button id="stu-pend-excel" class="px-3 py-2 rounded-lg bg-orange-600 hover:bg-orange-700 text-white text-xs font-semibold flex items-center gap-1.5" title="Download only Pending / Incomplete Students to Excel">
                <i data-lucide="file-spreadsheet" class="w-3.5 h-3.5"></i> Pending Excel (${pendingSubCount})
              </button>
              <button id="stu-pend-pdf" class="px-3 py-2 rounded-lg bg-rose-700 hover:bg-rose-800 text-white text-xs font-semibold flex items-center gap-1.5" title="Download only Pending / Incomplete Students to PDF">
                <i data-lucide="file-text" class="w-3.5 h-3.5"></i> Pending PDF (${pendingSubCount})
              </button>
            ` : ''}
            <button id="stu-all-cards-pdf" class="px-3 py-2 rounded-lg bg-indigo-700 hover:bg-indigo-800 text-white text-xs font-semibold flex items-center gap-1.5" title="2 Result Cards per A4 page">
              <i data-lucide="award" class="w-3.5 h-3.5"></i> All Result Cards (2/Page)
            </button>
            <button id="stu-exp-excel" class="px-3 py-2 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-semibold flex items-center gap-1.5">
              <i data-lucide="file-spreadsheet" class="w-3.5 h-3.5"></i> Result Excel
            </button>
            <button id="stu-exp-pdf" class="px-3 py-2 rounded-lg bg-slate-800 hover:bg-slate-900 text-white text-xs font-semibold flex items-center gap-1.5">
              <i data-lucide="file-text" class="w-3.5 h-3.5"></i> Result PDF
            </button>
            <button id="stu-reload-btn" class="px-3 py-2 rounded-lg border border-slate-300 hover:bg-slate-100 text-slate-700 text-xs font-semibold flex items-center gap-1.5" title="Reload students from Live Supabase"><i data-lucide="refresh-cw" class="w-3.5 h-3.5"></i> Reload</button>
            <button id="stu-import-btn" class="px-3 py-2 rounded-lg border border-emerald-600 text-emerald-700 hover:bg-emerald-50 text-xs font-semibold flex items-center gap-1"><i data-lucide="upload" class="w-3.5 h-3.5"></i> Import CSV/Excel</button>
            <button id="stu-tpl-csv" class="px-2.5 py-2 rounded-lg border border-slate-300 hover:bg-slate-50 text-slate-700 text-xs font-semibold">CSV Template</button>
            <button id="stu-tpl-xlsx" class="px-2.5 py-2 rounded-lg border border-slate-300 hover:bg-slate-50 text-slate-700 text-xs font-semibold">Excel Template</button>
            <button id="stu-bulk-marks-btn" class="px-3.5 py-2 rounded-lg bg-amber-600 hover:bg-amber-700 text-white text-xs font-bold flex items-center gap-1" title="Fast spreadsheet-style marks entry for all students in this phase"><i data-lucide="table-2" class="w-3.5 h-3.5"></i> Bulk Marks Entry</button>
            <button id="stu-add-btn" class="px-3.5 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold">+ Add Student / Marks</button>
          </div>
        </div>
        <div class="overflow-x-auto">
          <table class="w-full text-left border-collapse">
            <thead class="bg-slate-50 border-b border-slate-200 text-[11px] font-bold text-slate-600 uppercase">
              <tr>
                <th class="px-3 py-2.5">Sr.</th>
                <th class="px-3 py-2.5">Roll No / B-Form</th>
                <th class="px-3 py-2.5">Student &amp; Father Name</th>
                ${session.role === 'deo' ? '<th class="px-3 py-2.5">School</th>' : ''}
                <th class="px-3 py-2.5">Class / Group</th>
                <th class="px-3 py-2.5">Subject-Wise Marks</th>
                <th class="px-3 py-2.5 text-center">Obtained / %</th>
                <th class="px-3 py-2.5 text-center">Status</th>
                <th class="px-3 py-2.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody>${rowsHtml || `<tr><td colspan="${session.role==='deo'?9:8}" class="p-8 text-center text-xs text-slate-400">No ${studentActiveClass} class Mock ${studentActivePhase} records yet. Tap <strong>+ Add Student / Marks</strong> to start entering results.</td></tr>`}</tbody>
          </table>
        </div>
        <div class="px-4 py-3 border-t border-slate-200 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-600">
          <span>Showing <strong>${computed.length ? startIdx + 1 : 0}–${Math.min(startIdx + STUDENT_PAGE_SIZE, computed.length)}</strong> of <strong>${computed.length}</strong> students</span>
          <div class="flex items-center gap-2">
            <button id="stu-prev-pg" ${studentPage<=1?'disabled':''} class="px-3 py-1 rounded-lg border border-slate-300 disabled:opacity-40 hover:bg-slate-100 font-semibold">Previous</button>
            <span>Page <strong>${studentPage}</strong> of <strong>${totalPages}</strong></span>
            <button id="stu-next-pg" ${studentPage>=totalPages?'disabled':''} class="px-3 py-1 rounded-lg border border-slate-300 disabled:opacity-40 hover:bg-slate-100 font-semibold">Next</button>
          </div>
        </div>
      </div>
    </div>
  `;

  document.querySelectorAll('[data-stu-mode]').forEach(b => b.addEventListener('click', () => {
    const [ph, cl] = b.dataset.stuMode.split('|');
    studentActivePhase = ph; studentActiveClass = cl;
    renderStudents('', schoolFilter, 'All', 1);
  }));
  document.getElementById('stu-sync-phases-btn')?.addEventListener('click', syncAllTenthPhases);
  document.getElementById('stu-import-btn')?.addEventListener('click', openImportStudentsModal);
  document.getElementById('stu-tpl-csv')?.addEventListener('click', () => downloadStudentTemplate('csv'));
  document.getElementById('stu-tpl-xlsx')?.addEventListener('click', () => downloadStudentTemplate('xlsx'));
  document.getElementById('stu-tab-status')?.addEventListener('click', () => { studentDeoTab = 'status'; renderStudents('', 'All', 'All', 1, 'All'); });
  document.getElementById('stu-search').addEventListener('input', e => {
    const val = e.target.value, pos = e.target.selectionStart;
    clearTimeout(studentSearchTimer);
    studentSearchTimer = setTimeout(() => {
      renderStudents(val, document.getElementById('stu-school-filter')?.value || 'All', document.getElementById('stu-section-filter').value, 1, 'All', document.getElementById('stu-result-status-filter')?.value || 'All');
      const inp = document.getElementById('stu-search');
      if (inp) { inp.focus(); inp.setSelectionRange(pos, pos); }
      lucide.createIcons();
    }, 180);
  });
  document.getElementById('stu-school-filter')?.addEventListener('change', e => renderStudents(document.getElementById('stu-search').value, e.target.value, document.getElementById('stu-section-filter').value, 1, 'All', document.getElementById('stu-result-status-filter')?.value || 'All'));
  document.getElementById('stu-section-filter').addEventListener('change', e => renderStudents(document.getElementById('stu-search').value, document.getElementById('stu-school-filter')?.value || 'All', e.target.value, 1, 'All', document.getElementById('stu-result-status-filter')?.value || 'All'));
  document.getElementById('stu-result-status-filter')?.addEventListener('change', e => renderStudents(document.getElementById('stu-search').value, document.getElementById('stu-school-filter')?.value || 'All', document.getElementById('stu-section-filter').value, 1, 'All', e.target.value));
  document.getElementById('stu-prev-pg').addEventListener('click', () => renderStudents(searchQuery, schoolFilter, sectionFilter, studentPage - 1, 'All', resultStatusFilter));
  document.getElementById('stu-next-pg').addEventListener('click', () => renderStudents(searchQuery, schoolFilter, sectionFilter, studentPage + 1, 'All', resultStatusFilter));

  const getPendingOnly = () => computedAll.filter(x => x.res.enteredCount < x.res.subjectCount);
  document.getElementById('stu-pend-excel')?.addEventListener('click', () => {
    const pList = getPendingOnly();
    if (!pList.length) return toast('All students are complete!', 'info');
    const schById = new Map(state.schools.map(s => [s.id, s]));
    const data = pList.map(({ st, res }, i) => {
      const sch = schById.get(st.school_id);
      const row = { 'Sr.': i + 1 };
      if (session.role === 'deo') { row['EMIS Code'] = sch?.emis_code || ''; row['School Name'] = sch?.school_name || ''; }
      row['Roll No'] = st.roll_no;
      row['Student Name'] = st.student_name;
      row['Father Name'] = st.father_name;
      row['Class / Section'] = `${st.class_name || '10th'}${st.section_name ? ' - ' + st.section_name : ''}`;
      row['Study Group'] = st.study_group || st.elective_subject || 'Biology';
      row['Subjects Entered'] = `${res.enteredCount}/${res.subjectCount}`;
      row['Missing Subjects'] = res.missingSubjects.join(', ');
      return row;
    });
    exportToExcel(`${studentActiveClass}_Mock_${studentActivePhase.replace(/\s+/g,'_')}_Pending_Students`, data);
  });
  document.getElementById('stu-pend-pdf')?.addEventListener('click', () => {
    const pList = getPendingOnly();
    if (!pList.length) return toast('All students are complete!', 'info');
    const schById = new Map(state.schools.map(s => [s.id, s]));
    const headers = session.role === 'deo'
      ? ['Sr.', 'EMIS', 'School Name', 'Roll No', 'Student & Father', 'Group', 'Entered', 'Missing Subjects']
      : ['Sr.', 'Roll No', 'Student Name', 'Father Name', 'Section', 'Group', 'Entered', 'Missing Subjects'];
    const body = pList.map(({ st, res }, i) => {
      const sch = schById.get(st.school_id);
      return session.role === 'deo'
        ? [String(i + 1), sch?.emis_code || '', sch?.school_name || '', st.roll_no || '-', `${st.student_name} / ${st.father_name}`, st.study_group || st.elective_subject || 'Biology', `${res.enteredCount}/${res.subjectCount}`, res.missingSubjects.join(', ')]
        : [String(i + 1), st.roll_no || '-', st.student_name, st.father_name, st.section_name || '-', st.study_group || st.elective_subject || 'Biology', `${res.enteredCount}/${res.subjectCount}`, res.missingSubjects.join(', ')];
    });
    exportToPDF(`${studentActiveClass} Class Mock ${studentActivePhase} — Pending Students (${pList.length})`, headers, body, `${studentActiveClass}_Mock_${studentActivePhase.replace(/\s+/g,'_')}_Pending_Students`);
  });

  document.getElementById('stu-reload-btn')?.addEventListener('click', async () => {
    if (!initSupabase()) return toast('Not connected to Supabase', 'error');
    isLiveMode = true;
    await syncFromSupabase();
    renderStudents(searchQuery, schoolFilter, sectionFilter, 1);
    toast(`Loaded ${getVisibleStudents().length} student record(s) from Supabase`);
  });
  document.getElementById('stu-bulk-marks-btn')?.addEventListener('click', () => openBulkMarksEntryModal(schoolFilter, sectionFilter));
  document.getElementById('stu-add-btn').addEventListener('click', () => openStudentModal(null));
  document.getElementById('stu-all-cards-pdf').addEventListener('click', () => {
    if (!list.length) return toast('No students found to generate result cards', 'error');
    exportStudentResultCardsPDF(list);
  });
  document.getElementById('stu-exp-excel').addEventListener('click', () => {
    if (!computed.length) return toast('No student records to export', 'error');
    const rows = computed.map(({ st, res }) => ({
      'School Name': schoolMap.get(st.school_id) || '',
      'Roll No': st.roll_no,
      'Student Name': st.student_name,
      'Father Name': st.father_name,
      'B-Form': st.b_form || '',
      'Class': st.class_name || studentActiveClass,
      'Section': st.section_name || '',
      'Group': st.study_group || st.elective_subject || 'Biology',
      'Subject Marks Detail': res.details.map(d => `${d.label}: ${d.isAbsent ? 'A' : (d.obt ?? '-')}/${d.max}`).join(' | '),
      'Obtained': res.obtained,
      'Total Marks': res.totalMax,
      'Overall %': res.overallPct.toFixed(2) + '%',
      'Failed / Absent Subjects': res.failedSubjects.join(', ') || 'None',
      'Result Status': res.status
    }));
    exportToExcel(`${studentActiveClass}_Mock_${studentActivePhase.replace(/\s+/g,'_')}_Overall_Result`, rows);
  });
  document.getElementById('stu-exp-pdf').addEventListener('click', () => {
    if (!computed.length) return toast('No student records to export', 'error');
    const headers = ['Roll No', 'Student Name', 'Father Name', 'Sec', 'Group', 'Subjects Summary', 'Obt/Max', '%age', 'Status'];
    const body = computed.map(({ st, res }) => [
      st.roll_no, st.student_name, st.father_name, st.section_name || '-',
      st.study_group || st.elective_subject || 'Biology',
      res.details.map(d => `${d.short}:${d.isAbsent ? 'A' : (d.obt ?? '-')}`).join(', '),
      `${res.obtained}/${res.totalMax}`, `${res.overallPct.toFixed(1)}%`, res.status
    ]);
    exportToPDF(`${studentActiveClass} Class Mock ${studentActivePhase} — Overall Result Sheet (2026–2027 Scheme)`, headers, body, `${studentActiveClass}_Mock_${studentActivePhase.replace(/\s+/g,'_')}_Result_Sheet`);
  });

  document.querySelectorAll('[data-stu-card]').forEach(b => b.addEventListener('click', () => {
    const st = state.students.find(x => x.id === b.dataset.stuCard);
    if (st) exportStudentResultCardsPDF([st]);
  }));
  document.querySelectorAll('[data-edit-stu]').forEach(b => b.addEventListener('click', () => openStudentModal(b.dataset.editStu)));
  document.querySelectorAll('[data-del-stu]').forEach(b => b.addEventListener('click', () => {
    confirmAction('Delete Student Record', 'Remove this student and all entered mock exam marks?', () => {
      sbRemove('student_results', b.dataset.delStu);
      state.students = state.students.filter(x => x.id !== b.dataset.delStu);
      saveState();
      renderStudents(searchQuery, schoolFilter, sectionFilter, studentPage);
      toast('Student record deleted');
    });
  }));
  lucide.createIcons();
}

function openStudentModal(editId) {
  const existing = editId ? state.students.find(x => x.id === editId) : null;
  const st = existing ? JSON.parse(JSON.stringify(existing)) : {
    id: makeUUID(),
    school_id: (session.role === 'school' || session.role === 'staff') ? session.school_id : (state.schools[0]?.id || ''),
    student_name: '', father_name: '', roll_no: '', b_form: '',
    class_name: studentActiveClass, exam_phase: studentActivePhase, section_name: '',
    study_group: 'Biology',
    elective_subject: 'Biology',
    humanities_sub1: 'Civics',
    humanities_sub2: 'Education',
    marks: {}
  };
  if (!st.study_group) st.study_group = st.elective_subject || 'Biology';
  if (!st.humanities_sub1) st.humanities_sub1 = 'Civics';
  if (!st.humanities_sub2) st.humanities_sub2 = 'Education';
  if (!st.marks) st.marks = {};

  const humOpts1 = HUMANITIES_ELECTIVES.map(e => `<option value="${escapeHtml(e.name)}" ${st.humanities_sub1===e.name?'selected':''}>${escapeHtml(e.name)} (${e.max})</option>`).join('');
  const humOpts2 = HUMANITIES_ELECTIVES.map(e => `<option value="${escapeHtml(e.name)}" ${st.humanities_sub2===e.name?'selected':''}>${escapeHtml(e.name)} (${e.max})</option>`).join('');

  openModal(existing ? `Edit ${st.class_name || studentActiveClass} (${st.exam_phase || studentActivePhase}) — ${st.student_name}` : `Add ${studentActiveClass} Student — Mock ${studentActivePhase}`, `
    <form id="stu-form" class="space-y-4 text-xs">
      <div class="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-900 text-xs">
        <strong>2026–27 Scheme &amp; Ongoing Exam Friendly:</strong> Enter marks for completed paper(s), tap <strong>Absent (A)</strong> if the student was absent, or leave upcoming papers blank (<em>Pending</em>). Previously saved marks stay preserved. Below <strong>33%</strong> or <strong>Absent</strong> is marked <strong>Fail</strong>.
      </div>
      <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
        ${session.role === 'deo' ? `
          <div class="sm:col-span-2 lg:col-span-3">
            <label class="block font-semibold text-slate-600 mb-1">School *</label>
            <select id="stu-school" class="w-full px-3 py-2.5 border border-slate-300 rounded-lg bg-white text-sm">
              ${state.schools.map(s => `<option value="${s.id}" ${s.id===st.school_id?'selected':''}>${escapeHtml(s.school_name)} (${s.emis_code})</option>`).join('')}
            </select>
          </div>
        ` : ''}
        <div>
          <label class="block font-semibold text-slate-600 mb-1">Student Name *</label>
          <input id="stu-name" required value="${escapeHtml(st.student_name)}" placeholder="Full Student Name" class="w-full px-3 py-2.5 border border-slate-300 rounded-lg text-sm" />
        </div>
        <div>
          <label class="block font-semibold text-slate-600 mb-1">Father Name *</label>
          <input id="stu-father" required value="${escapeHtml(st.father_name)}" placeholder="Father Name" class="w-full px-3 py-2.5 border border-slate-300 rounded-lg text-sm" />
        </div>
        <div>
          <label class="block font-semibold text-slate-600 mb-1">Roll No (Numeric) *</label>
          <input id="stu-roll" required type="tel" inputmode="numeric" pattern="[0-9]*" value="${escapeHtml(st.roll_no)}" placeholder="e.g. 101" class="w-full px-3 py-2.5 border border-slate-300 rounded-lg font-mono text-sm" />
        </div>
        <div>
          <label class="block font-semibold text-slate-600 mb-1">B-Form (Numeric)</label>
          <input id="stu-bform" type="tel" inputmode="numeric" pattern="[0-9]*" value="${escapeHtml(st.b_form || '')}" placeholder="13 digits without dashes" class="w-full px-3 py-2.5 border border-slate-300 rounded-lg font-mono text-sm" />
        </div>
        <div>
          <label class="block font-semibold text-slate-600 mb-1">Class (Locked)</label>
          <input id="stu-class" value="${escapeHtml(st.class_name || studentActiveClass)} (${escapeHtml(st.exam_phase || studentActivePhase)})" readonly class="w-full px-3 py-2.5 border border-slate-200 bg-slate-100 text-slate-600 font-bold rounded-lg text-sm cursor-not-allowed" />
        </div>
        <div>
          <label class="block font-semibold text-slate-600 mb-1">Section Name</label>
          <input id="stu-section" value="${escapeHtml(st.section_name || '')}" placeholder="e.g. A, B, Science, Arts" class="w-full px-3 py-2.5 border border-slate-300 rounded-lg text-sm" />
        </div>
        <div class="sm:col-span-2 lg:col-span-3">
          <label class="block font-semibold text-slate-600 mb-1">Study Group (Default: Science — Biology) *</label>
          <select id="stu-group" class="w-full px-3 py-2.5 border border-emerald-400 rounded-lg bg-white text-sm font-bold text-slate-900">
            ${STUDENT_GROUPS.map(g => `<option value="${escapeHtml(g.id)}" ${st.study_group===g.id?'selected':''}>${escapeHtml(g.label)}</option>`).join('')}
          </select>
        </div>
        <div id="stu-hum-wrap" class="sm:col-span-2 lg:col-span-3 grid grid-cols-1 sm:grid-cols-2 gap-3 ${st.study_group==='Humanities'?'':'hidden'}">
          <div>
            <label class="block font-semibold text-slate-600 mb-1">Humanities Elective Subject 1</label>
            <select id="stu-hum-1" class="w-full px-3 py-2.5 border border-slate-300 rounded-lg bg-white text-xs font-semibold">${humOpts1}</select>
          </div>
          <div>
            <label class="block font-semibold text-slate-600 mb-1">Humanities Elective Subject 2</label>
            <select id="stu-hum-2" class="w-full px-3 py-2.5 border border-slate-300 rounded-lg bg-white text-xs font-semibold">${humOpts2}</select>
          </div>
        </div>
      </div>

      <div>
        <div class="flex items-center justify-between mb-2">
          <span class="font-bold text-slate-800 text-xs uppercase">Subject Marks (Leave Pending Blank or Mark Absent)</span>
          <span id="stu-live-total" class="text-xs font-extrabold text-emerald-800">Obtained: 0 / 555</span>
        </div>
        <div id="stu-subjects-grid" class="grid grid-cols-1 sm:grid-cols-2 gap-3"></div>
      </div>

      <div class="flex justify-end gap-2 pt-3 border-t border-slate-200">
        <button type="button" onclick="closeModal()" class="px-4 py-2.5 rounded-lg border border-slate-300 font-semibold text-slate-700">Cancel</button>
        <button type="submit" class="px-5 py-2.5 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white font-semibold">Save Student Marks</button>
      </div>
    </form>
  `, () => {
    ['stu-roll', 'stu-bform'].forEach(id => {
      document.getElementById(id)?.addEventListener('input', e => {
        e.target.value = e.target.value.replace(/\D/g, '');
      });
    });

    const workingMarks = Object.assign({}, st.marks);

    function captureCurrentInputs() {
      document.querySelectorAll('.stu-mark-inp').forEach(inp => {
        const key = inp.dataset.subKey;
        const absChk = document.getElementById(`stu-abs-${key}`);
        if (absChk && absChk.checked) {
          workingMarks[key] = 'A';
        } else {
          const raw = inp.value.trim();
          workingMarks[key] = raw === '' ? null : raw;
        }
      });
    }

    function updateLiveMarksSummary() {
      let sum = 0, maxTotal = 0, hasErr = false;
      document.querySelectorAll('.stu-mark-inp').forEach(inp => {
        const key = inp.dataset.subKey;
        const max = Number(inp.dataset.subMax);
        maxTotal += max;
        const errEl = document.getElementById(`stu-err-${key}`);
        const absChk = document.getElementById(`stu-abs-${key}`);
        if (absChk && absChk.checked) {
          inp.value = '';
          inp.disabled = true;
          inp.placeholder = 'ABSENT (A)';
          inp.classList.remove('border-rose-500');
          inp.classList.add('bg-rose-50', 'text-rose-700');
          if (errEl) { errEl.textContent = 'Marked Absent (A)'; errEl.classList.remove('hidden'); }
          return;
        }
        inp.disabled = false;
        inp.placeholder = 'Pending';
        inp.classList.remove('bg-rose-50', 'text-rose-700');
        const raw = inp.value.trim();
        if (raw === '') {
          inp.classList.remove('border-rose-500');
          if (errEl) { errEl.classList.add('hidden'); errEl.textContent = ''; }
          return;
        }
        const num = Number(raw);
        if (isNaN(num) || num < 0 || num > max) {
          hasErr = true;
          inp.classList.add('border-rose-500', 'bg-rose-50');
          if (errEl) {
            errEl.textContent = `Invalid! Marks must be between 0 and ${max}.`;
            errEl.classList.remove('hidden');
          }
        } else {
          sum += num;
          inp.classList.remove('border-rose-500');
          if (errEl) {
            const pct = (num / max) * 100;
            if (pct < 33) {
              errEl.textContent = `${pct.toFixed(1)}% — Below 33% (Fail)`;
              errEl.classList.remove('hidden');
            } else {
              errEl.classList.add('hidden');
              errEl.textContent = '';
            }
          }
        }
      });
      const totEl = document.getElementById('stu-live-total');
      if (totEl) totEl.textContent = `Obtained: ${sum} / ${maxTotal} (${maxTotal ? ((sum / maxTotal) * 100).toFixed(1) : '0.0'}%)`;
      return !hasErr;
    }

    function renderSubjectInputs() {
      const curGroup = document.getElementById('stu-group').value;
      const hum1 = document.getElementById('stu-hum-1').value;
      const hum2 = document.getElementById('stu-hum-2').value;
      document.getElementById('stu-hum-wrap').classList.toggle('hidden', curGroup !== 'Humanities');

      const subjects = getSubjectsForStudent({ study_group: curGroup, humanities_sub1: hum1, humanities_sub2: hum2 });
      const grid = document.getElementById('stu-subjects-grid');
      grid.innerHTML = subjects.map(sub => {
        const val = workingMarks[sub.key];
        const isAbs = val === 'A' || val === 'Absent';
        const numVal = (!isAbs && val !== null && val !== undefined) ? val : '';
        return `
          <div class="p-3 rounded-xl border border-slate-200 bg-white">
            <div class="flex items-center justify-between gap-2 mb-1.5">
              <label class="text-xs font-bold text-slate-800 leading-tight">${escapeHtml(sub.label)}</label>
              <div class="flex items-center gap-2 shrink-0">
                <span class="text-[11px] font-mono font-semibold text-emerald-700">Max: ${sub.max}</span>
                <label class="inline-flex items-center gap-1 px-2 py-0.5 rounded-md border border-rose-200 bg-rose-50 text-rose-700 font-bold text-[10px] cursor-pointer select-none">
                  <input id="stu-abs-${sub.key}" type="checkbox" ${isAbs ? 'checked' : ''} class="stu-abs-chk accent-rose-600" /> Absent (A)
                </label>
              </div>
            </div>
            <input
              id="stu-m-${sub.key}"
              data-sub-key="${sub.key}"
              data-sub-max="${sub.max}"
              type="number"
              inputmode="numeric"
              pattern="[0-9]*"
              min="0"
              max="${sub.max}"
              step="1"
              value="${escapeHtml(String(numVal))}"
              placeholder="Pending"
              class="stu-mark-inp w-full px-3 py-2.5 text-base font-mono font-bold border border-slate-300 rounded-lg focus:ring-2 focus:ring-emerald-600 outline-none"
            />
            <div id="stu-err-${sub.key}" class="hidden text-[11px] text-rose-600 font-semibold mt-1"></div>
          </div>
        `;
      }).join('');

      document.querySelectorAll('.stu-mark-inp').forEach(inp => inp.addEventListener('input', updateLiveMarksSummary));
      document.querySelectorAll('.stu-abs-chk').forEach(chk => chk.addEventListener('change', updateLiveMarksSummary));
      updateLiveMarksSummary();
    }

    document.getElementById('stu-group').addEventListener('change', () => { captureCurrentInputs(); renderSubjectInputs(); });
    document.getElementById('stu-hum-1').addEventListener('change', () => { captureCurrentInputs(); renderSubjectInputs(); });
    document.getElementById('stu-hum-2').addEventListener('change', () => { captureCurrentInputs(); renderSubjectInputs(); });
    renderSubjectInputs();

    document.getElementById('stu-form').addEventListener('submit', async e => {
      e.preventDefault();
      if (!updateLiveMarksSummary()) {
        return toast('Cannot save: One or more subjects exceed maximum marks!', 'error');
      }
      const curGroup = document.getElementById('stu-group').value;
      const hum1 = document.getElementById('stu-hum-1').value;
      const hum2 = document.getElementById('stu-hum-2').value;
      if (curGroup === 'Humanities' && hum1 === hum2) {
        return toast('Please choose two different Humanities elective subjects.', 'error');
      }

      const schId = session.role === 'deo' ? document.getElementById('stu-school').value : session.school_id;
      const schObj = getSchoolById(schId);
      const rollVal = document.getElementById('stu-roll').value.trim();
      const targetCls = st.class_name || studentActiveClass;
      const targetPhase = st.exam_phase || studentActivePhase;
      const dup = state.students.find(x =>
        x.school_id === schId &&
        String(x.class_name || '10th').trim() === String(targetCls).trim() &&
        String(x.exam_phase || 'Phase I').trim() === String(targetPhase).trim() &&
        String(x.roll_no || '').trim() === String(rollVal).trim() &&
        x.id !== st.id
      );
      if (dup) return toast(`Roll No ${rollVal} already exists in ${targetCls} Class (${targetPhase}) of this school. Edit that student instead.`, 'error');

      const subjects = getSubjectsForStudent({ class_name: targetCls, study_group: curGroup, humanities_sub1: hum1, humanities_sub2: hum2 });
      const marksObj = {};
      subjects.forEach(sub => {
        const absChk = document.getElementById(`stu-abs-${sub.key}`);
        if (absChk && absChk.checked) {
          marksObj[sub.key] = 'A';
        } else {
          const raw = document.getElementById(`stu-m-${sub.key}`).value.trim();
          marksObj[sub.key] = raw === '' ? null : Math.round(Number(raw));
        }
      });

      const rec = {
        id: st.id,
        school_id: schId,
        emis_code: schObj?.emis_code || '',
        student_name: document.getElementById('stu-name').value.trim(),
        father_name: document.getElementById('stu-father').value.trim(),
        roll_no: rollVal,
        b_form: document.getElementById('stu-bform').value.trim(),
        class_name: st.class_name || studentActiveClass,
        exam_phase: st.exam_phase || studentActivePhase,
        section_name: document.getElementById('stu-section').value.trim(),
        study_group: curGroup,
        elective_subject: curGroup === 'Computer Science' ? 'Computer Science' : 'Biology',
        humanities_sub1: curGroup === 'Humanities' ? hum1 : '',
        humanities_sub2: curGroup === 'Humanities' ? hum2 : '',
        marks: marksObj
      };

      if (!isValidUUID(rec.id)) rec.id = makeUUID();
      const curIdx = state.students.findIndex(x => x.id === rec.id || (x.school_id === rec.school_id && String(x.class_name || '10th') === rec.class_name && (x.exam_phase || 'Phase I') === rec.exam_phase && String(x.roll_no) === String(rec.roll_no)));
      if (curIdx >= 0) state.students[curIdx] = rec;
      else state.students.push(rec);

      const savedToCloud = await saveStudentRecordToCloud(rec);
      if (rec.class_name === '10th') {
        await autoSyncTenthSibling(rec);
      }

      saveState();
      closeModal();
      if (session.role === 'deo') studentDeoTab = 'students';
      renderStudents('', session.role === 'deo' ? rec.school_id : 'All', 'All', 1);
      toast(savedToCloud ? `Saved!${rec.class_name === '10th' ? ' (Auto-synced 10th Phase I ↔ II)' : ''}` : 'Student marks saved locally');
    });
  });
}

function drawSingleResultCard(doc, st, yTop) {
  const sch = getSchoolById(st.school_id);
  const res = calcStudentResult(st);
  const pageW = doc.internal.pageSize.getWidth();
  const margin = 28;
  const cardW = pageW - margin * 2;
  const cardH = 388;

  doc.setDrawColor(6, 78, 59);
  doc.setLineWidth(1.2);
  doc.roundedRect(margin, yTop, cardW, cardH, 6, 6, 'S');

  doc.setFillColor(6, 78, 59);
  doc.roundedRect(margin, yTop, cardW, 46, 6, 6, 'F');
  doc.rect(margin, yTop + 36, cardW, 10, 'F');
  if (cachedLogoDataUrl) {
    try { doc.addImage(cachedLogoDataUrl, 'JPEG', margin + 10, yTop + 5, 36, 36); } catch (e) {}
  }
  const textX = cachedLogoDataUrl ? margin + 54 : margin + 12;
  doc.setTextColor(255, 255, 255);
  doc.setFontSize(10.5);
  doc.setFont(undefined, 'bold');
  doc.text('DISTRICT EDUCATION AUTHORITY (SECONDARY) MUZAFFARGARH', textX, yTop + 16);
  doc.setFontSize(8.5);
  doc.setFont(undefined, 'normal');
  doc.text(sch ? `${sch.school_name} (EMIS: ${sch.emis_code})` : 'Government Secondary School', textX, yTop + 29);
  doc.setFontSize(8);
  doc.setFont(undefined, 'bold');
  doc.text(`${(st.class_name || '10th').toUpperCase()} CLASS MOCK ${(st.exam_phase || 'Phase I').toUpperCase()} — OFFICIAL RESULT CARD`, textX, yTop + 41);

  const infoY = yTop + 51;
  doc.setFillColor(240, 253, 244);
  doc.setDrawColor(187, 247, 208);
  doc.setLineWidth(0.6);
  doc.roundedRect(margin + 8, infoY, cardW - 16, 32, 4, 4, 'FD');
  doc.setTextColor(15, 23, 42);
  doc.setFontSize(7.8);
  doc.setFont(undefined, 'bold');
  doc.text(`Student: ${st.student_name}`, margin + 14, infoY + 11);
  doc.text(`Father: ${st.father_name}`, margin + 215, infoY + 11);
  doc.text(`Roll No: ${st.roll_no}`, margin + 415, infoY + 11);
  doc.setFont(undefined, 'normal');
  doc.text(`Class: ${st.class_name || '10th'} (${st.exam_phase || 'Phase I'})${st.section_name ? ' • Sec: ' + st.section_name : ''}`, margin + 14, infoY + 24);
  doc.text(`B-Form: ${st.b_form || 'N/A'}`, margin + 215, infoY + 24);
  doc.text(`Group: ${st.study_group || st.elective_subject || 'Biology'}`, margin + 415, infoY + 24);

  const tableBody = res.details.map((d, idx) => [
    String(idx + 1),
    d.label,
    String(d.max),
    d.isAbsent ? 'A' : (d.obt !== null ? String(d.obt) : 'Pending'),
    d.isAbsent ? '0.0%' : (d.pct !== null ? `${d.pct.toFixed(1)}%` : '-'),
    d.isAbsent ? 'ABSENT' : d.status.toUpperCase()
  ]);
  tableBody.push([
    '',
    'GRAND TOTAL / OVERALL RESULT',
    String(res.totalMax),
    String(res.obtained),
    `${res.overallPct.toFixed(2)}%`,
    `${res.status.toUpperCase()} (${res.grade})`
  ]);

  const compactPad = res.details.length > 8 ? 2.1 : 2.6;
  doc.autoTable({
    startY: infoY + 37,
    head: [['Sr.', 'Subject Name', 'Max', 'Obtained', 'Subject %', 'Status (<33% Fail)']],
    body: tableBody,
    theme: 'grid',
    margin: { left: margin + 8, right: margin + 8 },
    headStyles: { fillColor: [15, 23, 42], textColor: 255, fontSize: 7.2, fontStyle: 'bold', cellPadding: 2.5 },
    styles: { fontSize: 7.2, cellPadding: compactPad, textColor: [30, 41, 59], lineColor: [203, 213, 225] },
    columnStyles: {
      0: { cellWidth: 22, halign: 'center' },
      1: { cellWidth: 205 },
      2: { cellWidth: 42, halign: 'center' },
      3: { cellWidth: 55, halign: 'center', fontStyle: 'bold' },
      4: { cellWidth: 62, halign: 'center' },
      5: { halign: 'center', fontStyle: 'bold' }
    },
    didParseCell: data => {
      if (data.section === 'body') {
        const isTotalRow = data.row.index === tableBody.length - 1;
        if (isTotalRow) {
          data.cell.styles.fillColor = [236, 253, 245];
          data.cell.styles.fontStyle = 'bold';
          data.cell.styles.textColor = [6, 78, 59];
        }
        if (data.column.index === 5 || data.column.index === 3) {
          const txt = String(data.cell.raw || '');
          if (txt === 'A' || txt.startsWith('FAIL') || txt.startsWith('ABSENT')) data.cell.styles.textColor = [185, 28, 28];
          else if (txt.startsWith('PASS')) data.cell.styles.textColor = [4, 120, 87];
        }
      }
    }
  });

  const footY = yTop + cardH - 14;
  doc.setFontSize(7.3);
  doc.setTextColor(71, 85, 105);
  doc.setFont(undefined, 'normal');
  doc.text('Class Teacher Sign: ___________________', margin + 12, footY);
  doc.text(`Date: ${formatDateDMY(new Date().toISOString().slice(0, 10))}`, pageW / 2, footY, { align: 'center' });
  doc.text('Head of Institution Sign & Stamp: ___________________', pageW - margin - 12, footY, { align: 'right' });
}

function exportStudentResultCardsPDF(studentList) {
  const { jsPDF } = window.jspdf;
  const doc = new jsPDF('p', 'pt', 'a4');
  const pageW = doc.internal.pageSize.getWidth();

  studentList.forEach((st, idx) => {
    const slot = idx % 2;
    if (idx > 0 && slot === 0) doc.addPage();
    const yTop = slot === 0 ? 18 : 434;
    drawSingleResultCard(doc, st, yTop);
    if (slot === 0 && idx + 1 < studentList.length) {
      doc.setDrawColor(148, 163, 184);
      doc.setLineDash([4, 4], 0);
      doc.line(20, 420, pageW - 20, 420);
      doc.setLineDash([], 0);
    }
  });

  const fname = studentList.length === 1
    ? `Result_Card_${(studentList[0].student_name || 'Student').replace(/[^a-z0-9]/gi, '_')}_Roll_${studentList[0].roll_no}.pdf`
    : `${studentActiveClass}_Mock_${studentActivePhase.replace(/\s+/g,'_')}_Result_Cards_${studentList.length}_Students_2PerPage.pdf`;
  doc.save(fname);
  toast(`Downloaded Result Card PDF (${studentList.length} student${studentList.length > 1 ? 's' : ''})`);
}



// ============================================================================
// FAST BULK MARKS ENTRY GRID (ALL PHASES — 9th & 10th, PHASE I & PHASE II)
// ============================================================================
function openBulkMarksEntryModal(initialSchoolFilter = 'All', initialSectionFilter = 'All') {
  const allVis = getVisibleStudents().filter(s =>
    String(s.class_name || '10th') === studentActiveClass &&
    String(s.exam_phase || 'Phase I') === studentActivePhase &&
    (initialSchoolFilter === 'All' || s.school_id === initialSchoolFilter)
  );
  if (allVis.length === 0) {
    return toast(`No students enrolled in ${studentActiveClass} (${studentActivePhase}) yet. Import CSV/Excel or add students first.`, 'error');
  }

  const sections = [...new Set(allVis.map(s => (s.section_name || '').trim()).filter(Boolean))].sort();
  const groups = [...new Set(allVis.map(s => s.study_group || s.elective_subject || 'Biology'))];
  let selSec = initialSectionFilter && initialSectionFilter !== 'All' ? initialSectionFilter : 'All';
  let selGrp = groups[0] || 'Biology';
  const dirtyIds = new Set();
  // Working copy of marks keyed by student id
  const workingMarks = new Map();
  allVis.forEach(s => workingMarks.set(s.id, { ...(s.marks || {}) }));

  function drawBulkGrid() {
    const rows = allVis.filter(s => {
      if (selSec !== 'All' && (s.section_name || '').trim() !== selSec) return false;
      if ((s.study_group || s.elective_subject || 'Biology') !== selGrp) return false;
      return true;
    }).sort((a, b) => String(a.roll_no).localeCompare(String(b.roll_no), undefined, { numeric: true }));

    const sampleStu = rows[0] || { class_name: studentActiveClass, study_group: selGrp, humanities_sub1: '', humanities_sub2: '' };
    const subjects = getSubjectsForStudent({
      class_name: studentActiveClass,
      study_group: selGrp,
      humanities_sub1: sampleStu.humanities_sub1 || 'Education',
      humanities_sub2: sampleStu.humanities_sub2 || 'Civics'
    });

    const headCols = subjects.map(sub =>
      `<th class="px-2 py-2 text-center whitespace-nowrap">${escapeHtml(sub.short)}<div class="text-[9px] text-slate-400 font-normal">/${sub.max}</div></th>`
    ).join('');

    const bodyHtml = rows.map((st, idx) => {
      const m = workingMarks.get(st.id) || {};
      const stSubs = getSubjectsForStudent(st);
      const res = calcStudentResult({ ...st, marks: m });
      const inputsHtml = stSubs.map(sub => {
        const val = m[sub.key];
        const disp = (val === 'A' || val === 'a') ? 'A' : (val === null || val === undefined || val === '' ? '' : String(val));
        return `<td class="px-1 py-1 text-center">
          <input data-bm-stu="${st.id}" data-bm-key="${sub.key}" data-bm-max="${sub.max}"
            value="${escapeHtml(disp)}" placeholder="-"
            class="w-12 px-1 py-1 text-center border border-slate-300 rounded text-xs font-mono focus:ring-2 focus:ring-emerald-600 focus:border-emerald-600 outline-none ${disp==='A'?'bg-rose-50 text-rose-700 font-bold':''}" />
        </td>`;
      }).join('');
      return `
        <tr class="border-b border-slate-100 hover:bg-slate-50/80 text-xs" data-bm-row="${st.id}">
          <td class="px-2 py-1.5 font-mono text-slate-400">${idx + 1}</td>
          <td class="px-2 py-1.5 font-mono font-bold text-slate-800 whitespace-nowrap">${escapeHtml(st.roll_no)}</td>
          <td class="px-2 py-1.5 font-semibold text-slate-900 whitespace-nowrap">${escapeHtml(st.student_name)}<div class="text-[10px] text-slate-400 font-normal">${escapeHtml(st.section_name || '')}</div></td>
          ${inputsHtml}
          <td class="px-2 py-1.5 text-center font-bold whitespace-nowrap" id="bm-tot-${st.id}">${res.obtained}/${res.totalMax}</td>
          <td class="px-2 py-1.5 text-center font-semibold whitespace-nowrap" id="bm-st-${st.id}">
            <span class="px-1.5 py-0.5 rounded-full text-[10px] font-bold ${res.status==='Pass'?'bg-emerald-100 text-emerald-800':res.status==='Fail'?'bg-rose-100 text-rose-800':'bg-amber-100 text-amber-800'}">${res.status}</span>
          </td>
        </tr>`;
    }).join('');

    openModal(`Bulk Marks Entry — ${studentActiveClass} Class (${studentActivePhase})`, `
      <div class="space-y-3 text-xs">
        <div class="p-3 rounded-xl bg-amber-50 border border-amber-200 text-amber-900 flex flex-wrap items-center justify-between gap-2">
          <div>
            <strong>Fast Grid Mode:</strong> Enter numeric marks (<strong>0–Max</strong>) or type <strong>A</strong> for Absent. Press <strong>Tab</strong> or <strong>Enter</strong> to jump across cells.
          </div>
          <span id="bm-dirty-badge" class="px-2.5 py-1 rounded-full bg-white border border-amber-300 font-bold text-amber-800">${dirtyIds.size} Student(s) Modified</span>
        </div>

        <div class="flex flex-wrap items-center justify-between gap-2">
          <div class="flex flex-wrap items-center gap-2">
            <select id="bm-grp-sel" class="px-3 py-1.5 border border-slate-300 rounded-lg text-xs font-semibold bg-white">
              ${groups.map(g => `<option value="${escapeHtml(g)}" ${selGrp===g?'selected':''}>Group: ${escapeHtml(g)}</option>`).join('')}
            </select>
            <select id="bm-sec-sel" class="px-3 py-1.5 border border-slate-300 rounded-lg text-xs bg-white">
              <option value="All" ${selSec==='All'?'selected':''}>All Sections</option>
              ${sections.map(s => `<option value="${escapeHtml(s)}" ${selSec===s?'selected':''}>Section ${escapeHtml(s)}</option>`).join('')}
            </select>
            <span class="text-slate-500">Showing <strong>${rows.length}</strong> students</span>
          </div>
          <button id="bm-save-all" class="px-4 py-2 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white font-bold shadow-sm">Save All Changed Marks</button>
        </div>

        <div class="overflow-x-auto max-h-[58vh] border border-slate-200 rounded-xl">
          <table class="w-full text-left border-collapse">
            <thead class="bg-slate-100 border-b border-slate-200 text-[10px] font-bold text-slate-600 uppercase sticky top-0 z-10">
              <tr>
                <th class="px-2 py-2">#</th>
                <th class="px-2 py-2">Roll</th>
                <th class="px-2 py-2">Student Name</th>
                ${headCols}
                <th class="px-2 py-2 text-center">Obt/Max</th>
                <th class="px-2 py-2 text-center">Status</th>
              </tr>
            </thead>
            <tbody>${bodyHtml || '<tr><td colspan="15" class="p-6 text-center text-slate-400">No students match this Group &amp; Section filter.</td></tr>'}</tbody>
          </table>
        </div>

        <div class="flex justify-end gap-2 pt-2 border-t border-slate-200">
          <button type="button" onclick="closeModal()" class="px-4 py-2 rounded-lg border border-slate-300 font-semibold">Close</button>
          <button type="button" id="bm-save-all-bottom" class="px-5 py-2 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white font-bold">Save All Changed Marks</button>
        </div>
      </div>
    `, 'max-w-6xl');

    document.getElementById('bm-grp-sel').addEventListener('change', e => { selGrp = e.target.value; drawBulkGrid(); });
    document.getElementById('bm-sec-sel').addEventListener('change', e => { selSec = e.target.value; drawBulkGrid(); });

    const allInputs = Array.from(document.querySelectorAll('[data-bm-stu]'));
    allInputs.forEach((inp, idx) => {
      inp.addEventListener('input', e => {
        const sid = inp.dataset.bmStu;
        const key = inp.dataset.bmKey;
        const max = Number(inp.dataset.bmMax || 100);
        const raw = e.target.value.trim().toUpperCase();
        const m = workingMarks.get(sid) || {};
        if (raw === '') {
          m[key] = null;
          inp.classList.remove('bg-rose-50', 'text-rose-700', 'font-bold');
        } else if (raw === 'A' || raw === 'AB' || raw === 'ABSENT') {
          m[key] = 'A';
          inp.value = 'A';
          inp.classList.add('bg-rose-50', 'text-rose-700', 'font-bold');
        } else {
          const num = Number(raw);
          if (isNaN(num) || num < 0) return;
          const clamped = num > max ? max : Math.round(num);
          if (num > max) inp.value = String(clamped);
          m[key] = clamped;
          inp.classList.remove('bg-rose-50', 'text-rose-700', 'font-bold');
        }
        workingMarks.set(sid, m);
        dirtyIds.add(sid);
        const badge = document.getElementById('bm-dirty-badge');
        if (badge) badge.textContent = `${dirtyIds.size} Student(s) Modified`;

        const orig = allVis.find(x => x.id === sid);
        if (orig) {
          const res = calcStudentResult({ ...orig, marks: m });
          const totEl = document.getElementById(`bm-tot-${sid}`);
          const stEl = document.getElementById(`bm-st-${sid}`);
          if (totEl) totEl.textContent = `${res.obtained}/${res.totalMax}`;
          if (stEl) stEl.innerHTML = `<span class="px-1.5 py-0.5 rounded-full text-[10px] font-bold ${res.status==='Pass'?'bg-emerald-100 text-emerald-800':res.status==='Fail'?'bg-rose-100 text-rose-800':'bg-amber-100 text-amber-800'}">${res.status}</span>`;
        }
      });
      inp.addEventListener('keydown', e => {
        if (e.key === 'Enter') {
          e.preventDefault();
          const next = allInputs[idx + 1];
          if (next) { next.focus(); next.select(); }
        }
      });
    });

    async function doBulkSave() {
      if (dirtyIds.size === 0) return toast('No marks were modified.', 'info');
      const b1 = document.getElementById('bm-save-all');
      const b2 = document.getElementById('bm-save-all-bottom');
      [b1, b2].forEach(b => { if (b) { b.disabled = true; b.textContent = 'Saving...'; } });

      const batchPayloads = [];
      for (const sid of dirtyIds) {
        const st = state.students.find(x => x.id === sid);
        if (!st) continue;
        st.marks = { ...(workingMarks.get(sid) || {}) };
        batchPayloads.push(buildStudentPayload(st));
      }

      let ok = true;
      if (isLiveMode && sbClient && batchPayloads.length > 0) {
        updateCloudSyncPill('saving');
        const { error } = await sbClient.from('student_results').upsert(batchPayloads, { onConflict: 'school_id,class_name,exam_phase,roll_no' });
        if (error) {
          ok = false;
          toast('Bulk save Supabase error: ' + error.message, 'error');
        }
        updateCloudSyncPill();
      }
      saveState();
      if (ok) {
        closeModal();
        renderStudents('', initialSchoolFilter, selSec, 1);
        toast(`Saved marks for ${batchPayloads.length} student(s) ✓`);
      } else {
        [b1, b2].forEach(b => { if (b) { b.disabled = false; b.textContent = 'Save All Changed Marks'; } });
      }
    }

    document.getElementById('bm-save-all').addEventListener('click', doBulkSave);
    document.getElementById('bm-save-all-bottom').addEventListener('click', doBulkSave);
  }

  drawBulkGrid();
}
