// ============================================================================
// DATA HEALTH & COMPLETENESS CENTER + SCHOOL 360° PROFILE SHEET (v2.5)
// (100% READ-ONLY OVER EXISTING TABLES — ZERO EXTRA SQL REQUIRED)
// ============================================================================

let healthActiveTab = 'scorecard'; // 'scorecard' | 'anomalies'
let healthFilterMode = 'All';      // 'All' | 'Critical' | 'Partial' | 'Healthy' | 'NoSIS' | 'StaffGaps'
let healthSearchTimer = null;

function computeSchoolHealthReport(sch) {
  const schStaff = state.staff.filter(s => s.school_id === sch.id);
  const schVacs = state.vacancies.filter(v => v.school_id === sch.id);
  const schAccs = state.accounts.filter(a => a.school_id === sch.id);
  const schReg = (state.studentRegistry || []).filter(r => r.school_id === sch.id);
  const schMock = (state.students || []).filter(s => s.school_id === sch.id);

  // 1. School Profile & Infrastructure (20 pts)
  const profileMissing = [];
  if (!String(sch.head_name || '').trim()) profileMissing.push('Head Name');
  if (!String(sch.head_phone_whatsapp || '').trim()) profileMissing.push('Head WhatsApp');
  if (!String(sch.ddo_code || '').trim()) profileMissing.push('DDO Code');
  if (Number(sch.total_rooms || 0) <= 0) profileMissing.push('Total Rooms');
  if (Number(sch.total_toilets || 0) <= 0) profileMissing.push('Total Toilets');
  const profileScore = Math.round(((5 - profileMissing.length) / 5) * 20);

  // 2. Staff Completeness (25 pts)
  const staffMissingCnic = schStaff.filter(s => String(s.cnic || '').replace(/\D/g, '').length !== 13);
  const staffMissingIban = schStaff.filter(s => String(s.iban || '').replace(/\s+/g, '').length !== 24);
  const staffMissingCell = schStaff.filter(s => String(s.cell_no || '').replace(/\D/g, '').length < 10);
  const staffMissingDob = schStaff.filter(s => !s.dob);
  const stiMissingContract = schStaff.filter(s => s.group === 'STI' && !s.contract_end);
  let staffScore = 0;
  if (schStaff.length > 0) {
    const totalChecks = schStaff.length * 4;
    const totalFilled = totalChecks - (staffMissingCnic.length + staffMissingIban.length + staffMissingCell.length + staffMissingDob.length);
    staffScore = Math.max(0, Math.round((totalFilled / totalChecks) * 25));
  }

  // 3. Vacancy Position & Staff Match (15 pts)
  const totalSanc = schVacs.reduce((a, v) => a + Number(v.sanctioned || 0), 0);
  const totalWork = schVacs.reduce((a, v) => a + Number(v.working || 0), 0);
  const nonStiCount = schStaff.filter(s => s.group !== 'STI').length;
  const vacDiff = schVacs.length > 0 ? Math.abs(totalWork - nonStiCount) : 0;
  let vacScore = 0;
  if (schVacs.length > 0) {
    vacScore = vacDiff >= 3 ? 10 : 15;
  }

  // 4. Accounts (NSB / FTF) (10 pts)
  const accScore = schAccs.length > 0 ? 10 : 0;

  // 5. Student Registry (SIS PDF Imported + Form-B/Phone) (20 pts)
  const regMissingFormB = schReg.filter(r => !String(r.form_b || '').trim());
  const regMissingPhone = schReg.filter(r => !String(r.parent_phone || '').trim());
  let regScore = 0;
  if (schReg.length > 0) {
    const formBRatio = (schReg.length - regMissingFormB.length) / schReg.length;
    const phoneRatio = (schReg.length - regMissingPhone.length) / schReg.length;
    regScore = Math.round(12 + (formBRatio * 4) + (phoneRatio * 4));
  }

  // 6. Pending Data Collections (10 pts)
  const applicableDC = (state.customModules || []).filter(cm => {
    const targets = Array.isArray(cm.target_schools) ? cm.target_schools : [];
    return targets.length === 0 || targets.includes(sch.id) || targets.includes(sch.emis_code);
  });
  const pendingDC = applicableDC.filter(cm =>
    !(state.customSubmissions || []).some(sub => sub.module_id === cm.id && sub.school_id === sch.id)
  );
  const dcScore = applicableDC.length === 0
    ? 10
    : Math.round(((applicableDC.length - pendingDC.length) / applicableDC.length) * 10);

  const score = Math.min(100, profileScore + staffScore + vacScore + accScore + regScore + dcScore);
  const tier = score >= 85 ? 'Healthy' : score >= 50 ? 'Partial' : 'Critical';

  // Human-readable concise gap summary
  const gaps = [];
  if (profileMissing.length) gaps.push(`Profile (${profileMissing.join(', ')})`);
  if (schStaff.length === 0) gaps.push('0 Staff');
  else {
    if (staffMissingCnic.length) gaps.push(`${staffMissingCnic.length} Staff CNIC`);
    if (staffMissingIban.length) gaps.push(`${staffMissingIban.length} Staff IBAN`);
    if (staffMissingCell.length) gaps.push(`${staffMissingCell.length} Staff Cell`);
    if (stiMissingContract.length) gaps.push(`${stiMissingContract.length} STI Contract End`);
  }
  if (schVacs.length === 0) gaps.push('No Vacancy Data');
  else if (vacDiff >= 3) gaps.push(`Vacancy-Staff Diff (${vacDiff})`);
  if (schAccs.length === 0) gaps.push('No Accounts');
  if (schReg.length === 0) gaps.push('SIS PDF Not Imported');
  else if (regMissingFormB.length) gaps.push(`${regMissingFormB.length} Missing Form-B`);
  if (pendingDC.length) gaps.push(`${pendingDC.length} Pending Data Coll.`);

  return {
    sch, score, tier, gaps,
    counts: {
      staff: schStaff.length,
      vacancies: schVacs.length,
      totalSanc, totalWork, vacDiff,
      accounts: schAccs.length,
      regStudents: schReg.length,
      mockStudents: schMock.length,
      pendingDC: pendingDC.length
    },
    details: {
      profileMissing,
      staffMissingCnic, staffMissingIban, staffMissingCell, staffMissingDob, stiMissingContract,
      regMissingFormB, regMissingPhone, pendingDC
    }
  };
}

function renderDataHealth(searchQuery = '') {
  const isDeo = session?.role === 'deo';
  const visSchools = getVisibleSchools();
  const reports = visSchools.map(computeSchoolHealthReport);

  // SCHOOL HEAD VIEW: Personal "Fix My Missing Data" Checklist
  if (!isDeo && reports.length === 1) {
    const rep = reports[0];
    const barColor = rep.score >= 85 ? 'bg-emerald-600' : rep.score >= 50 ? 'bg-amber-500' : 'bg-rose-600';
    const badgeColor = rep.score >= 85 ? 'bg-emerald-100 text-emerald-800' : rep.score >= 50 ? 'bg-amber-100 text-amber-800' : 'bg-rose-100 text-rose-800';

    const actionItems = [];
    if (rep.details.profileMissing.length) {
      actionItems.push({
        sev: 'high', title: 'Incomplete School Profile',
        desc: `Missing: ${rep.details.profileMissing.join(', ')}`,
        btnText: 'Fix School Profile', action: `openSchoolModal('${rep.sch.id}')`
      });
    }
    if (rep.counts.staff === 0) {
      actionItems.push({
        sev: 'high', title: 'No Staff Entered Yet',
        desc: 'Add or import your Teaching, Non-Teaching & STI staff records.',
        btnText: 'Open Staff Directory', action: `navigateTo('staff')`
      });
    } else {
      if (rep.details.staffMissingCnic.length) {
        actionItems.push({
          sev: 'high', title: `${rep.details.staffMissingCnic.length} Staff Missing Valid 13-Digit CNIC`,
          desc: rep.details.staffMissingCnic.slice(0, 5).map(s => s.name).join(', ') + (rep.details.staffMissingCnic.length > 5 ? '...' : ''),
          btnText: 'Fix First Record', action: `openStaffModal('${rep.details.staffMissingCnic[0].id}')`
        });
      }
      if (rep.details.staffMissingIban.length) {
        actionItems.push({
          sev: 'med', title: `${rep.details.staffMissingIban.length} Staff Missing 24-Char IBAN`,
          desc: rep.details.staffMissingIban.slice(0, 5).map(s => s.name).join(', ') + (rep.details.staffMissingIban.length > 5 ? '...' : ''),
          btnText: 'Fix First Record', action: `openStaffModal('${rep.details.staffMissingIban[0].id}')`
        });
      }
      if (rep.details.staffMissingCell.length) {
        actionItems.push({
          sev: 'med', title: `${rep.details.staffMissingCell.length} Staff Missing Cell Number`,
          desc: rep.details.staffMissingCell.slice(0, 5).map(s => s.name).join(', ') + (rep.details.staffMissingCell.length > 5 ? '...' : ''),
          btnText: 'Fix First Record', action: `openStaffModal('${rep.details.staffMissingCell[0].id}')`
        });
      }
      if (rep.details.stiMissingContract.length) {
        actionItems.push({
          sev: 'med', title: `${rep.details.stiMissingContract.length} STI Missing Contract End Date`,
          desc: rep.details.stiMissingContract.map(s => s.name).join(', '),
          btnText: 'Fix First STI', action: `openStaffModal('${rep.details.stiMissingContract[0].id}')`
        });
      }
    }
    if (rep.counts.vacancies === 0) {
      actionItems.push({
        sev: 'high', title: 'Vacancy Position Not Entered',
        desc: 'Add your sanctioned and working posts (Teaching & Non-Teaching).',
        btnText: 'Open Vacancy Position', action: `navigateTo('vacancy')`
      });
    } else if (rep.counts.vacDiff >= 3) {
      actionItems.push({
        sev: 'med', title: `Vacancy Working (${rep.counts.totalWork}) vs Regular Staff (${rep.counts.staff}) Mismatch`,
        desc: `Difference of ${rep.counts.vacDiff} posts detected. Please reconcile Vacancy Position or Staff Directory.`,
        btnText: 'Check Vacancies', action: `navigateTo('vacancy')`
      });
    }
    if (rep.counts.accounts === 0) {
      actionItems.push({
        sev: 'med', title: 'No NSB / FTF Accounts Added',
        desc: 'Register your school NSB and FTF bank accounts.',
        btnText: 'Open Accounts', action: `navigateTo('accounts')`
      });
    }
    if (rep.counts.regStudents === 0) {
      actionItems.push({
        sev: 'high', title: 'SIS Student List PDF Not Imported Yet',
        desc: 'Upload your Punjab SIS App Student List PDF to import all students in seconds.',
        btnText: 'Import SIS PDF', action: `navigateTo('registry')`
      });
    } else {
      if (rep.details.regMissingFormB.length) {
        actionItems.push({
          sev: 'med', title: `${rep.details.regMissingFormB.length} Student(s) Missing Form-B`,
          desc: 'Update missing Form-B numbers in Student Registry (SIS).',
          btnText: 'Open Student Registry', action: `navigateTo('registry')`
        });
      }
      if (rep.details.regMissingPhone.length) {
        actionItems.push({
          sev: 'low', title: `${rep.details.regMissingPhone.length} Student(s) Missing Parent Phone`,
          desc: 'Add 11-digit Parent Phone numbers (Class Teachers can help update their assigned classes).',
          btnText: 'Open Student Registry', action: `navigateTo('registry')`
        });
      }
    }
    if (rep.details.pendingDC.length) {
      actionItems.push({
        sev: 'high', title: `${rep.details.pendingDC.length} Pending DEO Data Collection(s)`,
        desc: rep.details.pendingDC.map(m => m.title).join(' • '),
        btnText: 'Submit Now', action: `navigateTo('datacollection')`
      });
    }

    document.getElementById('main-content').innerHTML = `
      <div class="space-y-4">
        <div class="glass-surface rounded-2xl p-5 shadow-sm flex flex-wrap items-center justify-between gap-4">
          <div class="space-y-1.5 flex-1 min-w-[240px]">
            <div class="flex items-center gap-2">
              <h3 class="text-base font-extrabold text-slate-900">${escapeHtml(rep.sch.school_name)}</h3>
              <span class="px-2.5 py-0.5 rounded-full text-xs font-extrabold ${badgeColor}">${rep.score}% — ${rep.tier}</span>
            </div>
            <p class="text-xs text-slate-500">Complete the checklist below to reach <strong>100% Data Health</strong> for DEO (SE) verification.</p>
            <div class="w-full max-w-md h-3 rounded-full bg-slate-200 overflow-hidden mt-2">
              <div class="h-full ${barColor} transition-all duration-700" style="width:${rep.score}%"></div>
            </div>
          </div>
          <button onclick="openSchool360Modal('${rep.sch.id}')" class="px-4 py-2.5 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold shadow-sm inline-flex items-center gap-1.5">
            <i data-lucide="file-badge" class="w-4 h-4"></i> Open School 360° Profile Sheet
          </button>
        </div>

        <div class="glass-surface rounded-xl p-4 shadow-sm space-y-3">
          <h4 class="text-sm font-bold text-slate-800">Fix My Missing Data Checklist (${actionItems.length} Item${actionItems.length === 1 ? '' : 's'})</h4>
          ${actionItems.length === 0
            ? '<div class="p-6 text-center rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 font-bold text-sm">Alhamdulillah! Your school data is 100% healthy and complete ✓</div>'
            : `<div class="space-y-2.5">${actionItems.map(it => `
                <div class="p-3.5 rounded-xl border ${it.sev==='high'?'bg-rose-50/70 border-rose-200':it.sev==='med'?'bg-amber-50/70 border-amber-200':'bg-slate-50 border-slate-200'} flex flex-wrap items-center justify-between gap-3">
                  <div class="min-w-0 flex-1">
                    <div class="text-xs font-bold text-slate-900">${escapeHtml(it.title)}</div>
                    <div class="text-[11px] text-slate-600 mt-0.5 truncate">${escapeHtml(it.desc)}</div>
                  </div>
                  <button onclick="${it.action}" class="px-3.5 py-1.5 rounded-lg bg-slate-900 hover:bg-emerald-700 text-white text-xs font-bold shrink-0">${escapeHtml(it.btnText)} →</button>
                </div>
              `).join('')}</div>`
          }
        </div>
      </div>
    `;
    lucide.createIcons();
    return;
  }

  // DEO ADMIN VIEW: 124-School Scorecard + Anomalies Tab
  reports.sort((a, b) => a.score - b.score);
  const avgScore = reports.length ? Math.round(reports.reduce((s, r) => s + r.score, 0) / reports.length) : 0;
  const critCount = reports.filter(r => r.tier === 'Critical').length;
  const partCount = reports.filter(r => r.tier === 'Partial').length;
  const hlthCount = reports.filter(r => r.tier === 'Healthy').length;
  const noSisCount = reports.filter(r => r.counts.regStudents === 0).length;

  const q = (searchQuery || '').toLowerCase();
  const filtered = reports.filter(r => {
    if (healthFilterMode === 'Critical' && r.tier !== 'Critical') return false;
    if (healthFilterMode === 'Partial' && r.tier !== 'Partial') return false;
    if (healthFilterMode === 'Healthy' && r.tier !== 'Healthy') return false;
    if (healthFilterMode === 'NoSIS' && r.counts.regStudents > 0) return false;
    if (healthFilterMode === 'StaffGaps' && !(r.details.staffMissingCnic.length || r.details.staffMissingIban.length)) return false;
    if (!q) return true;
    return (r.sch.school_name || '').toLowerCase().includes(q) || (r.sch.emis_code || '').includes(q) || (r.sch.head_name || '').toLowerCase().includes(q);
  });

  // Compute District Anomalies for Tab 2
  const alerts = computeDashboardSmartAlerts(state.schools, state.staff, state.vacancies);
  const badIbans = state.staff.filter(s => s.iban && String(s.iban).replace(/\s+/g, '').length !== 24);
  const dupBforms = (state.studentRegistry || []).filter(r => r.sis_dup_bform);
  const totalAnomalies = alerts.dupCnics.length + alerts.dupPnos.length + alerts.vacMismatches.length + badIbans.length;

  const rowsHtml = filtered.map((r, i) => {
    const badge = r.tier === 'Healthy' ? 'bg-emerald-100 text-emerald-800' : r.tier === 'Partial' ? 'bg-amber-100 text-amber-800' : 'bg-rose-100 text-rose-800';
    const bar = r.tier === 'Healthy' ? 'bg-emerald-600' : r.tier === 'Partial' ? 'bg-amber-500' : 'bg-rose-600';
    return `
      <tr class="hover:bg-slate-50 border-b border-slate-100 text-xs">
        <td class="px-3 py-2.5 font-mono text-slate-400">${i + 1}</td>
        <td class="px-3 py-2.5 font-mono font-bold text-emerald-800">${escapeHtml(r.sch.emis_code)}</td>
        <td class="px-3 py-2.5 font-semibold text-slate-900">
          ${escapeHtml(r.sch.school_name)}
          <div class="text-[10px] text-slate-500 flex items-center flex-wrap">${escapeHtml(r.sch.head_name || 'No Head')} ${r.sch.head_phone_whatsapp ? '• ' + escapeHtml(r.sch.head_phone_whatsapp) : ''}${renderWaIconBtn(r.sch.head_phone_whatsapp, `Assalam-o-Alaikum ${r.sch.head_name || 'Head'} Sb, ${r.sch.school_name} (${r.sch.emis_code}) portal Data Health is ${r.score}%${r.gaps.length ? ' (Missing: ' + r.gaps.slice(0, 3).join(', ') + ')' : ''}. Kindly update on deosemzg.github.io. — Office of DEO (SE) Muzaffargarh`, 'Send WhatsApp Reminder to Head')}</div>
        </td>
        <td class="px-3 py-2.5 w-32">
          <div class="flex items-center justify-between text-[11px] font-extrabold mb-1">
            <span class="px-1.5 py-0.5 rounded ${badge}">${r.score}%</span>
            <span class="text-[10px] text-slate-400">${r.tier}</span>
          </div>
          <div class="w-full h-1.5 rounded-full bg-slate-200 overflow-hidden"><div class="h-full ${bar}" style="width:${r.score}%"></div></div>
        </td>
        <td class="px-3 py-2.5 text-center font-mono">${r.counts.staff}</td>
        <td class="px-3 py-2.5 text-center font-mono ${r.counts.regStudents===0?'text-rose-600 font-bold':''}">${r.counts.regStudents}</td>
        <td class="px-3 py-2.5 text-[11px] text-slate-600 max-w-xs">
          ${r.gaps.length ? r.gaps.map(g => `<span class="inline-block px-1.5 py-0.5 rounded bg-rose-50 text-rose-700 border border-rose-200 text-[10px] mr-1 mb-1">${escapeHtml(g)}</span>`).join('') : '<span class="text-emerald-700 font-bold">All Complete ✓</span>'}
        </td>
        <td class="px-3 py-2.5 text-right whitespace-nowrap">
          <button onclick="openSchool360Modal('${r.sch.id}')" class="px-2.5 py-1 rounded bg-emerald-50 hover:bg-emerald-100 text-emerald-800 font-bold">360° Sheet</button>
        </td>
      </tr>
    `;
  }).join('');

  document.getElementById('main-content').innerHTML = `
    <div class="space-y-4">
      <div class="grid grid-cols-2 sm:grid-cols-5 gap-3">
        <div class="glass-surface rounded-xl p-3.5 shadow-sm">
          <div class="text-[10px] font-bold text-slate-500 uppercase">District Avg Health</div>
          <div class="text-2xl font-extrabold text-slate-900 mt-1">${avgScore}%</div>
          <div class="text-[10px] text-slate-500">Across ${reports.length} schools</div>
        </div>
        <div class="glass-surface rounded-xl p-3.5 shadow-sm">
          <div class="text-[10px] font-bold text-emerald-700 uppercase">Healthy (≥85%)</div>
          <div class="text-2xl font-extrabold text-emerald-700 mt-1">${hlthCount}</div>
        </div>
        <div class="glass-surface rounded-xl p-3.5 shadow-sm">
          <div class="text-[10px] font-bold text-amber-700 uppercase">Partial (50–84%)</div>
          <div class="text-2xl font-extrabold text-amber-700 mt-1">${partCount}</div>
        </div>
        <div class="glass-surface rounded-xl p-3.5 shadow-sm">
          <div class="text-[10px] font-bold text-rose-700 uppercase">Critical (&lt;50%)</div>
          <div class="text-2xl font-extrabold text-rose-700 mt-1">${critCount}</div>
        </div>
        <div class="glass-surface rounded-xl p-3.5 shadow-sm">
          <div class="text-[10px] font-bold text-indigo-700 uppercase">SIS PDF Pending</div>
          <div class="text-2xl font-extrabold text-indigo-700 mt-1">${noSisCount}</div>
        </div>
      </div>

      <div class="flex flex-wrap items-center gap-2">
        <button id="hlth-tab-score" class="px-4 py-2 rounded-xl text-xs font-bold ${healthActiveTab==='scorecard'?'bg-emerald-700 text-white shadow-sm':'bg-white text-slate-700 border border-slate-200 hover:bg-slate-50'}">124-School Health Scorecard (${reports.length})</button>
        <button id="hlth-tab-anom" class="px-4 py-2 rounded-xl text-xs font-bold ${healthActiveTab==='anomalies'?'bg-rose-700 text-white shadow-sm':'bg-white text-slate-700 border border-slate-200 hover:bg-slate-50'}">Duplicates &amp; Anomalies (${totalAnomalies})</button>
      </div>

      ${healthActiveTab === 'anomalies' ? `
        <div class="grid grid-cols-1 lg:grid-cols-2 gap-4 text-xs">
          <div class="glass-surface rounded-xl p-4 shadow-sm space-y-2">
            <h4 class="font-bold text-rose-800">Duplicate CNICs in Staff (${alerts.dupCnics.length})</h4>
            ${alerts.dupCnics.length === 0 ? '<p class="text-emerald-700">No duplicate CNICs found ✓</p>' : alerts.dupCnics.map(([cnic, arr]) => `
              <div class="p-2.5 rounded-lg bg-rose-50 border border-rose-200 flex items-center justify-between gap-2">
                <div><strong class="font-mono">${escapeHtml(cnic)}</strong> — ${arr.map(x => escapeHtml(x.name)).join(' &amp; ')}</div>
                <button onclick="openStaffModal('${arr[0].id}')" class="px-2 py-1 rounded bg-white border border-rose-300 text-rose-800 font-bold">Edit</button>
              </div>
            `).join('')}
          </div>
          <div class="glass-surface rounded-xl p-4 shadow-sm space-y-2">
            <h4 class="font-bold text-amber-800">Vacancy Working vs Staff Mismatch ≥3 (${alerts.vacMismatches.length})</h4>
            ${alerts.vacMismatches.length === 0 ? '<p class="text-emerald-700">No major vacancy mismatches ✓</p>' : alerts.vacMismatches.map(m => `
              <div class="p-2.5 rounded-lg bg-amber-50 border border-amber-200 flex items-center justify-between gap-2">
                <div><strong>${escapeHtml(m.school.school_name)}</strong> (${m.school.emis_code}) — Working: ${m.workingSum} vs Regular Staff: ${m.staffCount}</div>
                <button onclick="openSchool360Modal('${m.school.id}')" class="px-2 py-1 rounded bg-white border border-amber-300 text-amber-800 font-bold">Inspect</button>
              </div>
            `).join('')}
          </div>
          <div class="glass-surface rounded-xl p-4 shadow-sm space-y-2">
            <h4 class="font-bold text-purple-800">Invalid / Short IBANs (${badIbans.length})</h4>
            ${badIbans.length === 0 ? '<p class="text-emerald-700">All entered IBANs are valid 24 characters ✓</p>' : badIbans.slice(0, 20).map(s => `
              <div class="p-2.5 rounded-lg bg-purple-50 border border-purple-200 flex items-center justify-between gap-2">
                <div><strong>${escapeHtml(s.name)}</strong> (${escapeHtml(getSchoolById(s.school_id)?.school_name || '')}) — <span class="font-mono">${escapeHtml(s.iban)}</span></div>
                <button onclick="openStaffModal('${s.id}')" class="px-2 py-1 rounded bg-white border border-purple-300 text-purple-800 font-bold">Fix</button>
              </div>
            `).join('')}
          </div>
          <div class="glass-surface rounded-xl p-4 shadow-sm space-y-2">
            <h4 class="font-bold text-indigo-800">SIS Duplicate B-Form Flagged Students (${dupBforms.length})</h4>
            ${dupBforms.length === 0 ? '<p class="text-emerald-700">No SIS duplicate B-Form flags ✓</p>' : `<p class="text-slate-600">${dupBforms.length} student record(s) flagged from SIS PDF import.</p><button onclick="navigateTo('registry')" class="px-3 py-1.5 rounded-lg bg-indigo-700 text-white font-bold">Open Student Registry →</button>`}
          </div>
        </div>
      ` : `
        <div class="glass-surface rounded-xl shadow-sm overflow-hidden">
          <div class="p-4 border-b border-slate-200 flex flex-wrap items-center justify-between gap-3">
            <div class="flex flex-wrap items-center gap-2 flex-1">
              <input id="hlth-search" value="${escapeHtml(searchQuery)}" placeholder="Search School Name, EMIS, Head..." class="w-full sm:max-w-xs px-3 py-2 border border-slate-300 rounded-lg text-xs outline-none focus:ring-2 focus:ring-emerald-600" />
              <select id="hlth-filter" class="px-3 py-2 border border-slate-300 rounded-lg text-xs bg-white font-semibold">
                <option value="All" ${healthFilterMode==='All'?'selected':''}>All Schools (${reports.length})</option>
                <option value="Critical" ${healthFilterMode==='Critical'?'selected':''}>Critical &lt;50% (${critCount})</option>
                <option value="Partial" ${healthFilterMode==='Partial'?'selected':''}>Partial 50–84% (${partCount})</option>
                <option value="Healthy" ${healthFilterMode==='Healthy'?'selected':''}>Healthy ≥85% (${hlthCount})</option>
                <option value="NoSIS" ${healthFilterMode==='NoSIS'?'selected':''}>SIS PDF Not Uploaded (${noSisCount})</option>
                <option value="StaffGaps" ${healthFilterMode==='StaffGaps'?'selected':''}>Staff Missing CNIC / IBAN</option>
              </select>
            </div>
            <div class="flex flex-wrap items-center gap-2">
              <button id="hlth-wa-btn" class="px-3 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold">Copy WhatsApp List</button>
              <button id="hlth-xlsx-btn" class="px-3 py-2 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-semibold">Excel</button>
              <button id="hlth-pdf-btn" class="px-3 py-2 rounded-lg bg-slate-800 hover:bg-slate-900 text-white text-xs font-semibold">PDF</button>
            </div>
          </div>
          <div class="overflow-x-auto">
            <table class="w-full text-left border-collapse">
              <thead class="bg-slate-50 border-b border-slate-200 text-[11px] font-bold text-slate-600 uppercase">
                <tr>
                  <th class="px-3 py-2.5">#</th>
                  <th class="px-3 py-2.5">EMIS</th>
                  <th class="px-3 py-2.5">School &amp; Head</th>
                  <th class="px-3 py-2.5">Health Score</th>
                  <th class="px-3 py-2.5 text-center">Staff</th>
                  <th class="px-3 py-2.5 text-center">SIS Students</th>
                  <th class="px-3 py-2.5">Missing Items / Gaps</th>
                  <th class="px-3 py-2.5 text-right">Action</th>
                </tr>
              </thead>
              <tbody>${rowsHtml || '<tr><td colspan="8" class="p-8 text-center text-xs text-slate-400">No schools match this filter.</td></tr>'}</tbody>
            </table>
          </div>
        </div>
      `}
    </div>
  `;

  document.getElementById('hlth-tab-score').addEventListener('click', () => { healthActiveTab = 'scorecard'; renderDataHealth(searchQuery); });
  document.getElementById('hlth-tab-anom').addEventListener('click', () => { healthActiveTab = 'anomalies'; renderDataHealth(searchQuery); });
  document.getElementById('hlth-search')?.addEventListener('input', e => {
    const val = e.target.value, pos = e.target.selectionStart;
    clearTimeout(healthSearchTimer);
    healthSearchTimer = setTimeout(() => {
      renderDataHealth(val);
      const inp = document.getElementById('hlth-search');
      if (inp) { inp.focus(); inp.setSelectionRange(pos, pos); }
    }, 180);
  });
  document.getElementById('hlth-filter')?.addEventListener('change', e => {
    healthFilterMode = e.target.value;
    renderDataHealth(document.getElementById('hlth-search')?.value || '');
  });
  document.getElementById('hlth-wa-btn')?.addEventListener('click', () => {
    if (!filtered.length) return toast('No schools in current list.', 'info');
    const lines = [
      `*OFFICE OF THE DEO (SE) MUZAFFARGARH*`,
      `*PORTAL DATA HEALTH & COMPLETENESS REPORT (${healthFilterMode})*`,
      `Total Listed Schools: *${filtered.length}*`,
      ``,
      ...filtered.map((r, i) => `${i + 1}. *${r.sch.school_name}* (${r.sch.emis_code}) — *${r.score}%*${r.gaps.length ? ' | Pending: ' + r.gaps.slice(0, 3).join(', ') : ' | Complete ✓'}`),
      ``,
      `Kindly complete all remaining portal data immediately at ${PORTAL_URL}`
    ];
    navigator.clipboard.writeText(lines.join('\n')).then(() => toast(`Copied ${filtered.length} school(s) for WhatsApp ✓`)).catch(() => toast('Could not copy to clipboard', 'error'));
  });
  document.getElementById('hlth-xlsx-btn')?.addEventListener('click', () => {
    exportToExcel(`Data_Health_${healthFilterMode}_DEA_MZG`, filtered.map((r, i) => ({
      'Sr.': i + 1, 'EMIS': r.sch.emis_code, 'School Name': r.sch.school_name, 'Head Name': r.sch.head_name || '',
      'Head Phone': r.sch.head_phone_whatsapp || '', 'Health Score (%)': r.score, 'Status': r.tier,
      'Staff': r.counts.staff, 'SIS Students': r.counts.regStudents, 'Missing Items': r.gaps.join('; ') || 'Complete'
    })));
  });
  document.getElementById('hlth-pdf-btn')?.addEventListener('click', () => {
    exportToPDF(`District Data Health & Completeness (${healthFilterMode})`,
      ['Sr.', 'EMIS', 'School Name', 'Score', 'Staff', 'SIS', 'Missing Items'],
      filtered.map((r, i) => [String(i + 1), r.sch.emis_code, r.sch.school_name, `${r.score}%`, String(r.counts.staff), String(r.counts.regStudents), r.gaps.join(', ') || 'Complete']),
      `Data_Health_${healthFilterMode}_DEA_MZG`
    );
  });
  lucide.createIcons();
}

// ============================================================================
// SCHOOL 360° PROFILE SHEET (SINGLE-PAGE DOSSIER + EXECUTIVE A4 PDF)
// ============================================================================
function openSchool360Modal(schoolId) {
  const s = getSchoolById(schoolId);
  if (!s) return toast('School record not found.', 'error');

  const rep = computeSchoolHealthReport(s);
  const schStaff = state.staff.filter(x => x.school_id === s.id);
  const teachCnt = schStaff.filter(x => x.group === 'Teaching').length;
  const nonTeachCnt = schStaff.filter(x => x.group === 'Non-Teaching').length;
  const stiCnt = schStaff.filter(x => x.group === 'STI').length;

  const schVacs = state.vacancies.filter(v => v.school_id === s.id);
  const sanc = schVacs.reduce((a, v) => a + Number(v.sanctioned || 0), 0);
  const work = schVacs.reduce((a, v) => a + Number(v.working || 0), 0);
  const vacant = sanc - work;

  const schAccs = state.accounts.filter(a => a.school_id === s.id);
  const closingBal = schAccs.reduce((sum, a) => sum + getAccountBalance(a).closing, 0);

  const schReg = (state.studentRegistry || []).filter(r => r.school_id === s.id);
  const regBoys = schReg.filter(r => r.gender === 'Male').length;
  const regGirls = schReg.filter(r => r.gender === 'Female').length;

  const schMock = (state.students || []).filter(st => st.school_id === s.id);
  let mockPass = 0, mockFail = 0;
  schMock.forEach(st => {
    const res = typeof calcStudentResult === 'function' ? calcStudentResult(st) : null;
    if (res?.status === 'Pass') mockPass++;
    else if (res?.status === 'Fail') mockFail++;
  });
  const mockPassPct = (mockPass + mockFail) > 0 ? ((mockPass / (mockPass + mockFail)) * 100).toFixed(1) + '%' : 'N/A';
  const totalMarlas = (Number(s.total_kanal || 0) * 20) + Number(s.total_marla || 0);
  const uncovered = Math.max(0, totalMarlas - Number(s.covered_area || 0));

  openModal(`School 360° Profile Sheet — ${s.school_name}`, `
    <div class="space-y-4 text-xs">
      <div class="p-4 rounded-2xl bg-gradient-to-r from-emerald-900 to-emerald-700 text-white flex flex-wrap items-center justify-between gap-3">
        <div>
          <div class="text-[10px] uppercase tracking-wider text-emerald-200 font-bold">EMIS: ${escapeHtml(s.emis_code)} • ${escapeHtml(s.school_gender || '')} • ${escapeHtml(s.na_no || '')} / ${escapeHtml(s.pp_no || '')}</div>
          <h4 class="text-base font-extrabold mt-0.5">${escapeHtml(s.school_name)}</h4>
          <div class="text-xs text-emerald-100 mt-1">Head: <strong>${escapeHtml(s.head_name || '-')}</strong> (${escapeHtml(s.school_post || '')}, BPS-${s.school_post_scale || '-'}) • ${escapeHtml(s.head_phone_whatsapp || 'No Phone')}</div>
          ${session?.role === 'deo' ? `<div class="text-[11px] text-emerald-200 mt-1 flex flex-wrap items-center gap-2"><span>Last Login: <strong>${escapeHtml(typeof formatPktDateTime === 'function' ? formatPktDateTime(s.last_login_at) : (s.last_login_at || 'Never'))}</strong>${s.last_login_device ? ' • ' + escapeHtml(s.last_login_device) : ''}${s.login_count ? ' • ' + s.login_count + ' login(s)' : ''}</span><button type="button" onclick="startDeoPreviewAsSchool('${s.id}')" class="px-2.5 py-0.5 rounded-lg bg-amber-400 hover:bg-amber-300 text-slate-950 font-extrabold text-[11px]">Preview as Head</button></div>` : ''}
        </div>
        <div class="text-right">
          <div class="text-[10px] uppercase text-emerald-200 font-semibold">Data Health Score</div>
          <div class="text-2xl font-extrabold">${rep.score}%</div>
          <div class="text-[10px] font-bold px-2 py-0.5 rounded-full bg-white/20 inline-block">${rep.tier}</div>
        </div>
      </div>

      <div class="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div class="p-3 rounded-xl bg-slate-50 border border-slate-200">
          <div class="text-[10px] font-bold text-slate-500 uppercase">Total Staff</div>
          <div class="text-lg font-extrabold text-slate-900 mt-0.5">${schStaff.length}</div>
          <div class="text-[10px] text-slate-500">T: ${teachCnt} | NT: ${nonTeachCnt} | STI: ${stiCnt}</div>
        </div>
        <div class="p-3 rounded-xl bg-slate-50 border border-slate-200">
          <div class="text-[10px] font-bold text-amber-700 uppercase">Vacancy Position</div>
          <div class="text-lg font-extrabold text-amber-700 mt-0.5">${vacant} Vacant</div>
          <div class="text-[10px] text-slate-500">Sanc: ${sanc} | Work: ${work}</div>
        </div>
        <div class="p-3 rounded-xl bg-slate-50 border border-slate-200">
          <div class="text-[10px] font-bold text-emerald-700 uppercase">SIS Enrollment</div>
          <div class="text-lg font-extrabold text-emerald-800 mt-0.5">${schReg.length}</div>
          <div class="text-[10px] text-slate-500">Boys: ${regBoys} | Girls: ${regGirls}</div>
        </div>
        <div class="p-3 rounded-xl bg-slate-50 border border-slate-200">
          <div class="text-[10px] font-bold text-indigo-700 uppercase">NSB / FTF Closing</div>
          <div class="text-base font-extrabold text-indigo-900 mt-0.5">${formatPKR(closingBal)}</div>
          <div class="text-[10px] text-slate-500">${schAccs.length} Active Account(s)</div>
        </div>
      </div>

      <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div class="p-3.5 rounded-xl border border-slate-200 bg-white space-y-1.5">
          <div class="font-bold text-slate-800 border-b pb-1">School Details &amp; Infrastructure</div>
          <div class="flex justify-between"><span class="text-slate-500">DDO Code(s):</span><strong class="font-mono">${escapeHtml(s.ddo_code || '-')}${s.ddo_code_2 ? ' / ' + escapeHtml(s.ddo_code_2) : ''}</strong></div>
          <div class="flex justify-between"><span class="text-slate-500">Email:</span><span>${escapeHtml(s.email_id || '-')}</span></div>
          <div class="flex justify-between"><span class="text-slate-500">Land Area:</span><strong>${s.total_kanal || 0}K-${s.total_marla || 0}M (Covered: ${s.covered_area || 0}M, Uncov: ${uncovered}M)</strong></div>
          <div class="flex justify-between"><span class="text-slate-500">Land Mutated:</span><strong>${s.land_mutated ? 'Yes' : 'No'}</strong></div>
          <div class="flex justify-between"><span class="text-slate-500">Classrooms:</span><strong>${s.functional_classrooms || 0} Func / ${s.non_functional_classrooms || 0} Non-Func (Total Rooms: ${s.total_rooms || 0})</strong></div>
          <div class="flex justify-between"><span class="text-slate-500">Toilets:</span><strong>${s.functional_toilets || 0} Func / ${s.non_functional_toilets || 0} Non-Func</strong></div>
          <div class="flex justify-between"><span class="text-slate-500">Water / Boundary Wall:</span><strong>Water: ${s.drinking_water ? 'Yes' : 'No'} | Wall: ${s.boundary_wall ? 'Yes' : 'No'}</strong></div>
        </div>
        <div class="p-3.5 rounded-xl border border-slate-200 bg-white space-y-1.5">
          <div class="font-bold text-slate-800 border-b pb-1">Academics &amp; Compliance Summary</div>
          <div class="flex justify-between"><span class="text-slate-500">Mock Exam Entries:</span><strong>${schMock.length}</strong></div>
          <div class="flex justify-between"><span class="text-slate-500">Mock Pass / Fail:</span><strong>Pass: ${mockPass} | Fail: ${mockFail} (${mockPassPct})</strong></div>
          <div class="flex justify-between"><span class="text-slate-500">Missing Student Form-B:</span><strong class="${rep.details.regMissingFormB.length?'text-rose-700':'text-emerald-700'}">${rep.details.regMissingFormB.length}</strong></div>
          <div class="flex justify-between"><span class="text-slate-500">Missing Parent Phone:</span><strong class="${rep.details.regMissingPhone.length?'text-amber-700':'text-emerald-700'}">${rep.details.regMissingPhone.length}</strong></div>
          <div class="flex justify-between"><span class="text-slate-500">Pending Data Collections:</span><strong class="${rep.counts.pendingDC?'text-rose-700':'text-emerald-700'}">${rep.counts.pendingDC}</strong></div>
          <div class="pt-1 text-[11px]">
            <span class="text-slate-500 block mb-1">Data Health Gaps:</span>
            ${rep.gaps.length ? `<span class="text-rose-700 font-semibold">${escapeHtml(rep.gaps.join(' • '))}</span>` : '<span class="text-emerald-700 font-bold">All records healthy &amp; complete ✓</span>'}
          </div>
        </div>
      </div>

      <div class="flex flex-wrap justify-between items-center gap-2 pt-3 border-t border-slate-200">
        <button type="button" onclick="closeModal(); openSchoolModal('${s.id}');" class="px-3.5 py-2 rounded-lg border border-slate-300 hover:bg-slate-100 font-semibold">Edit School Profile</button>
        <div class="flex gap-2">
          <button type="button" onclick="closeModal()" class="px-4 py-2 rounded-lg border border-slate-300 font-semibold">Close</button>
          <button type="button" id="sch360-pdf-btn" class="px-5 py-2 rounded-lg bg-slate-900 hover:bg-emerald-700 text-white font-bold inline-flex items-center gap-1.5">
            <i data-lucide="printer" class="w-4 h-4"></i> Download School 360° PDF (A4)
          </button>
        </div>
      </div>
    </div>
  `, 'max-w-4xl');

  document.getElementById('sch360-pdf-btn').addEventListener('click', () => {
    const rows = [
      ['School Name & EMIS', `${s.school_name} (${s.emis_code})`],
      ['Head Name & Contact', `${s.head_name || '-'} (${s.school_post || ''}, BPS-${s.school_post_scale || '-'}) | ${s.head_phone_whatsapp || '-'}`],
      ['DDO Code(s) & Constituency', `${s.ddo_code || '-'}${s.ddo_code_2 ? ' / ' + s.ddo_code_2 : ''} | ${s.na_no || '-'} / ${s.pp_no || '-'}`],
      ['Land & Mutation', `${s.total_kanal || 0} Kanal - ${s.total_marla || 0} Marla (Covered: ${s.covered_area || 0}M, Uncovered: ${uncovered}M) | Mutated: ${s.land_mutated ? 'Yes' : 'No'}`],
      ['Classrooms & Toilets', `Classrooms: ${s.functional_classrooms || 0} Func / ${s.non_functional_classrooms || 0} Non-Func | Toilets: ${s.functional_toilets || 0} Func / ${s.non_functional_toilets || 0} Non-Func`],
      ['Basic Facilities', `Drinking Water: ${s.drinking_water ? 'Yes' : 'No'} | Boundary Wall: ${s.boundary_wall ? 'Yes' : 'No'}`],
      ['Staff Strength', `Total: ${schStaff.length} (Teaching: ${teachCnt}, Non-Teaching: ${nonTeachCnt}, STI: ${stiCnt})`],
      ['Vacancy Position', `Sanctioned: ${sanc} | Working: ${work} | Vacant: ${vacant}`],
      ['NSB / FTF Accounts', `${schAccs.length} Account(s) | Total Closing Balance: ${formatPKR(closingBal)}`],
      ['Student Registry (SIS)', `Total: ${schReg.length} (Boys: ${regBoys}, Girls: ${regGirls}) | Missing Form-B: ${rep.details.regMissingFormB.length}`],
      ['Mock Exams Summary', `Total Entries: ${schMock.length} | Pass: ${mockPass} | Fail/Absent: ${mockFail} (Pass Rate: ${mockPassPct})`],
      ['Portal Data Health Score', `${rep.score}% (${rep.tier})${rep.gaps.length ? ' — Pending: ' + rep.gaps.join(', ') : ' — Complete'}`]
    ];
    exportToPDF(`School 360° Profile Sheet — ${s.school_name} (${s.emis_code})`, ['Section / Indicator', 'Verified School Details'], rows, `School_360_Profile_${s.emis_code}`);
  });
  lucide.createIcons();
}
