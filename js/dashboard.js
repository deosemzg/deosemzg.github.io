// ============================================================================
// 1. DASHBOARD, SMART ALERTS & NOTICE BOARD
// ============================================================================
function computeDashboardSmartAlerts(schools, staff, vacs) {
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  // 1. Auto Retirement Alerts (next 12 months) — STRICTLY EXCLUDING STIs
  const retirementAlerts = [];
  staff.forEach(r => {
    if (r.group === 'STI') return; // User requirement: NO retirement alert for STIs
    if (!r.dob) return;
    const d = new Date(r.dob);
    if (isNaN(d.getTime())) return;
    const retDate = new Date(d.getFullYear() + 60, d.getMonth(), d.getDate() - 1);
    const diffDays = Math.ceil((retDate - today) / 86400000);
    if (diffDays >= -30 && diffDays <= 365) {
      retirementAlerts.push({
        staff: r,
        school: getSchoolById(r.school_id),
        retDateISO: retDate.toISOString().split('T')[0],
        diffDays
      });
    }
  });
  retirementAlerts.sort((a, b) => a.diffDays - b.diffDays);

  // 2. STI Contract Expiry Alerts (expiring within 30 days or expired)
  const stiExpiryAlerts = [];
  staff.forEach(r => {
    if (r.group !== 'STI') return;
    if (!r.contract_end) return;
    const endD = new Date(r.contract_end);
    if (isNaN(endD.getTime())) return;
    const diffDays = Math.ceil((endD - today) / 86400000);
    if (diffDays <= 30) {
      stiExpiryAlerts.push({
        staff: r,
        school: getSchoolById(r.school_id),
        endDateISO: r.contract_end,
        diffDays
      });
    }
  });
  stiExpiryAlerts.sort((a, b) => a.diffDays - b.diffDays);

  // 3. Smart Duplicate / Mismatch Alerts
  const cnicMap = new Map();
  const pnoMap = new Map();
  staff.forEach(r => {
    const c = normalizeCnic(r.cnic || '');
    if (c.length === 13) {
      if (!cnicMap.has(c)) cnicMap.set(c, []);
      cnicMap.get(c).push(r);
    }
    const p = String(r.personal_no || '').trim();
    if (p && p.length >= 4 && !/^0+$/.test(p)) {
      if (!pnoMap.has(p)) pnoMap.set(p, []);
      pnoMap.get(p).push(r);
    }
  });
  const dupCnics = Array.from(cnicMap.entries()).filter(([, arr]) => arr.length > 1);
  const dupPnos = Array.from(pnoMap.entries()).filter(([, arr]) => arr.length > 1);

  const vacMismatches = [];
  schools.forEach(s => {
    const schVacs = vacs.filter(v => v.school_id === s.id);
    const workingSum = schVacs.reduce((a, v) => a + Number(v.working || 0), 0);
    const nonStiStaffCount = staff.filter(st => st.school_id === s.id && st.group !== 'STI').length;
    if (schVacs.length > 0 && Math.abs(workingSum - nonStiStaffCount) >= 3) {
      vacMismatches.push({ school: s, workingSum, staffCount: nonStiStaffCount, diff: workingSum - nonStiStaffCount });
    }
  });

  return { retirementAlerts, stiExpiryAlerts, dupCnics, dupPnos, vacMismatches };
}

function renderDashboard() {
  const schools = getVisibleSchools();
  const staff = getVisibleStaff();
  const vacs = getVisibleVacancies();
  const accs = getVisibleAccounts();
  const regStudents = getVisibleRegistryStudents();
  const mockStudents = getVisibleStudents();
  const regBoys = regStudents.filter(s => s.gender === 'Male').length;
  const regGirls = regStudents.filter(s => s.gender === 'Female').length;
  const alerts = computeDashboardSmartAlerts(schools, staff, vacs);

  const totalSanctioned = vacs.reduce((s, v) => s + Number(v.sanctioned), 0);
  const totalWorking = vacs.reduce((s, v) => s + Number(v.working), 0);
  const totalVacant = totalSanctioned - totalWorking;
  const totalBalance = accs.reduce((s, a) => s + getAccountBalance(a).closing, 0);

  const visibleNotices = session.role === 'deo'
    ? state.notices
    : state.notices.filter(n => !(typeof isDateExpired === 'function' && n.expires_at && isDateExpired(n.expires_at)));
  const noticesHtml = visibleNotices.map(n => {
    const isExp = typeof isDateExpired === 'function' && n.expires_at && isDateExpired(n.expires_at);
    return `
    <div class="p-3.5 rounded-xl border ${n.priority === 'Urgent' ? 'bg-rose-50/70 border-rose-200' : 'bg-slate-50 border-slate-200'}">
      <div class="flex items-start justify-between gap-2">
        <div class="flex items-center gap-2">
          <span class="px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${n.priority === 'Urgent' ? 'bg-rose-600 text-white' : 'bg-emerald-700 text-white'}">${escapeHtml(n.priority)}</span>
          <h4 class="text-sm font-bold text-slate-900">${escapeHtml(n.title)}</h4>
        </div>
        ${session.role === 'deo' ? `<div class="flex items-center gap-1 shrink-0">${isExp ? `<span class="px-2 py-0.5 rounded-full text-[9px] font-bold bg-slate-200 text-slate-700">Expired</span>` : ''}${n.expires_at ? `<button data-ext-notice="${n.id}" class="px-2 py-0.5 rounded bg-indigo-50 hover:bg-indigo-100 text-indigo-700 text-[10px] font-bold">Extend Date</button>` : ''}<button data-del-notice="${n.id}" class="text-slate-400 hover:text-rose-600 p-1"><i data-lucide="trash-2" class="w-3.5 h-3.5"></i></button></div>` : ''}
      </div>
      <p class="text-xs text-slate-600 mt-1.5 leading-relaxed">${escapeHtml(n.message)}</p>
      <div class="text-[11px] text-slate-400 mt-2 flex items-center justify-between">
        <span>${escapeHtml(n.issued_by)}</span>
        <span>${escapeHtml(n.created_at)}${n.expires_at ? ' • Expires: ' + escapeHtml(formatDateDMY(n.expires_at)) : ''}</span>
      </div>
    </div>
  `; }).join('');

  const pendingStiLeaves = getVisibleStiLeaves().filter(l => l.status === 'Pending').length;
  const totalMismatchCount = alerts.dupCnics.length + alerts.dupPnos.length + alerts.vacMismatches.length;

  document.getElementById('main-content').innerHTML = `
    <div class="space-y-6">
      ${typeof renderHeadMepcoDashboardWidget === 'function' ? renderHeadMepcoDashboardWidget() : ''}
      <!-- KPI CARDS -->
      <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        <div class="glass-surface rounded-xl p-4 shadow-sm">
          <div class="flex items-center justify-between">
            <span class="text-xs font-semibold text-slate-500 uppercase">Registered Schools</span>
            <span class="p-2 rounded-lg bg-emerald-50 text-emerald-700"><i data-lucide="school" class="w-4 h-4"></i></span>
          </div>
          <div class="text-2xl font-extrabold text-slate-900 mt-2"><span data-countup="${schools.length}">0</span> <span class="text-xs font-medium text-slate-400">${session.role === 'deo' ? '/ 124 Target' : 'Active'}</span></div>
        </div>
        <div class="glass-surface rounded-xl p-4 shadow-sm">
          <div class="flex items-center justify-between">
            <span class="text-xs font-semibold text-slate-500 uppercase">Total Staff</span>
            <span class="p-2 rounded-lg bg-blue-50 text-blue-700"><i data-lucide="users" class="w-4 h-4"></i></span>
          </div>
          <div class="text-2xl font-extrabold text-slate-900 mt-2"><span data-countup="${staff.length}">0</span></div>
          <div class="text-[11px] text-slate-500 mt-0.5">Teaching: <strong data-countup="${staff.filter(s=>s.group==='Teaching').length}">0</strong> | Non-Teaching: <strong data-countup="${staff.filter(s=>s.group==='Non-Teaching').length}">0</strong> | STI: <strong data-countup="${staff.filter(s=>s.group==='STI').length}">0</strong></div>
        </div>
        <div id="dash-go-students" class="glass-surface rounded-xl p-4 shadow-sm cursor-pointer hover:ring-2 hover:ring-emerald-500 transition" title="Open Student Registry (SIS)">
          <div class="flex items-center justify-between">
            <span class="text-xs font-semibold text-slate-500 uppercase">Total Students (SIS)</span>
            <span class="p-2 rounded-lg bg-emerald-50 text-emerald-700"><i data-lucide="graduation-cap" class="w-4 h-4"></i></span>
          </div>
          <div class="text-2xl font-extrabold text-slate-900 mt-2"><span data-countup="${regStudents.length}">0</span></div>
          <div class="text-[11px] text-slate-500 mt-0.5">Boys: <strong data-countup="${regBoys}">0</strong> | Girls: <strong data-countup="${regGirls}">0</strong> | Mock: <strong data-countup="${mockStudents.length}">0</strong></div>
        </div>
        <div class="glass-surface rounded-xl p-4 shadow-sm">
          <div class="flex items-center justify-between">
            <span class="text-xs font-semibold text-slate-500 uppercase">Vacant Posts</span>
            <span class="p-2 rounded-lg bg-amber-50 text-amber-700"><i data-lucide="briefcase" class="w-4 h-4"></i></span>
          </div>
          <div class="text-2xl font-extrabold text-slate-900 mt-2"><span data-countup="${totalVacant}">0</span> <span class="text-xs font-medium text-slate-400">/ <span data-countup="${totalSanctioned}">0</span> Sanctioned</span></div>
        </div>
        <div class="glass-surface rounded-xl p-4 shadow-sm">
          <div class="flex items-center justify-between">
            <span class="text-xs font-semibold text-slate-500 uppercase">Accounts Closing</span>
            <span class="p-2 rounded-lg bg-emerald-50 text-emerald-700"><i data-lucide="wallet" class="w-4 h-4"></i></span>
          </div>
          <div class="text-2xl font-extrabold text-emerald-800 mt-2"><span data-countup="${Math.round(totalBalance)}" data-countup-pkr="1">Rs. 0</span></div>
        </div>
        <div class="glass-surface rounded-xl p-4 shadow-sm">
          <div class="flex items-center justify-between">
            <span class="text-xs font-semibold text-slate-500 uppercase">Classrooms Status</span>
            <span class="p-2 rounded-lg bg-teal-50 text-teal-700"><i data-lucide="door-open" class="w-4 h-4"></i></span>
          </div>
          <div class="text-2xl font-extrabold text-slate-900 mt-2"><span data-countup="${schools.reduce((s,x)=>s+Number(x.functional_classrooms),0)}">0</span> <span class="text-xs font-medium text-slate-400">Functional</span></div>
          <div class="text-[11px] text-rose-600 mt-0.5">Dangerous / Non-Func: <strong data-countup="${schools.reduce((s,x)=>s+Number(x.non_functional_classrooms),0)}">0</strong></div>
        </div>
        <div class="glass-surface rounded-xl p-4 shadow-sm">
          <div class="flex items-center justify-between">
            <span class="text-xs font-semibold text-slate-500 uppercase">Toilets Status</span>
            <span class="p-2 rounded-lg bg-cyan-50 text-cyan-700"><i data-lucide="droplets" class="w-4 h-4"></i></span>
          </div>
          <div class="text-2xl font-extrabold text-slate-900 mt-2"><span data-countup="${schools.reduce((s,x)=>s+Number(x.functional_toilets),0)}">0</span> <span class="text-xs font-medium text-slate-400">Functional</span></div>
          <div class="text-[11px] text-rose-600 mt-0.5">Non-Functional: <strong data-countup="${schools.reduce((s,x)=>s+Number(x.non_functional_toilets),0)}">0</strong></div>
        </div>
        <div class="glass-surface rounded-xl p-4 shadow-sm">
          <div class="flex items-center justify-between">
            <span class="text-xs font-semibold text-slate-500 uppercase">Notifications &amp; STI Leaves</span>
            <span class="p-2 rounded-lg bg-indigo-50 text-indigo-700"><i data-lucide="bell-ring" class="w-4 h-4"></i></span>
          </div>
          <div class="text-sm font-bold text-slate-900 mt-2">Circulars: <span data-countup="${(state.notificationsLibrary || []).length}">0</span></div>
          <div class="text-[11px] text-amber-700 mt-0.5">Pending STI C-Leaves: <strong data-countup="${pendingStiLeaves}">0</strong></div>
        </div>
        <div class="glass-surface rounded-xl p-4 shadow-sm">
          <div class="flex items-center justify-between">
            <span class="text-xs font-semibold text-slate-500 uppercase">Custom Collections</span>
            <span class="p-2 rounded-lg bg-purple-50 text-purple-700"><i data-lucide="clipboard-list" class="w-4 h-4"></i></span>
          </div>
          <div class="text-2xl font-extrabold text-slate-900 mt-2"><span data-countup="${state.customModules.length}">0</span> <span class="text-xs font-medium text-slate-400">Active</span></div>
          <div class="text-[11px] text-slate-500 mt-0.5">Total Submissions: <strong data-countup="${state.customSubmissions.length}">0</strong></div>
        </div>
      </div>

      <!-- SMART ALERTS PANEL (AUTO RETIREMENT NON-STI, STI CONTRACT EXPIRY, DUPLICATES/MISMATCHES) -->
      <div class="glass-surface rounded-xl p-4 shadow-sm space-y-3">
        <div class="flex flex-wrap items-center justify-between gap-2">
          <div class="flex items-center gap-2">
            <span class="p-1.5 rounded-lg bg-amber-100 text-amber-800"><i data-lucide="alert-triangle" class="w-4 h-4"></i></span>
            <h3 class="text-sm font-bold text-slate-900">Smart Administrative Alerts</h3>
          </div>
          <div class="flex flex-wrap items-center gap-2">
            <button id="dash-go-health" class="px-3 py-1.5 rounded-lg bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-200 text-xs font-semibold inline-flex items-center gap-1.5"><i data-lucide="activity" class="w-3.5 h-3.5"></i> Data Health</button>
            <button id="dash-go-notifs" class="px-3 py-1.5 rounded-lg bg-indigo-50 hover:bg-indigo-100 text-indigo-800 border border-indigo-200 text-xs font-semibold">Notifications Library</button>
            ${session.role === 'deo' ? `<button id="dash-full-backup" class="px-3 py-1.5 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-semibold inline-flex items-center gap-1.5"><i data-lucide="database-backup" class="w-3.5 h-3.5"></i> 1-Click Full Backup</button>` : ''}
          </div>
        </div>

        <div class="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
          <!-- 1. Auto Retirement Alert (Non-STI ONLY) -->
          <div class="p-3 rounded-xl border ${alerts.retirementAlerts.length > 0 ? 'bg-amber-50/70 border-amber-200' : 'bg-slate-50 border-slate-200'}">
            <div class="flex items-center justify-between mb-1.5">
              <span class="font-bold text-slate-800">Upcoming Retirements (Next 12 Mo)</span>
              <span class="px-2 py-0.5 rounded-full font-bold text-[10px] ${alerts.retirementAlerts.length > 0 ? 'bg-amber-600 text-white' : 'bg-slate-200 text-slate-600'}">${alerts.retirementAlerts.length}</span>
            </div>
            <p class="text-[10px] text-slate-500 mb-2">Regular Teaching &amp; Non-Teaching only (STIs excluded).</p>
            ${alerts.retirementAlerts.length === 0
              ? '<div class="text-[11px] text-emerald-700 font-medium">No upcoming retirements within 12 months.</div>'
              : `<div class="space-y-1 max-h-28 overflow-y-auto pr-1">${alerts.retirementAlerts.slice(0, 6).map(a => `
                  <div class="flex items-center justify-between gap-1 text-[11px] bg-white/80 px-2 py-1 rounded border border-amber-100">
                    <span class="truncate font-semibold text-slate-800">${escapeHtml(a.staff.name)} <span class="text-slate-400 font-normal">(${escapeHtml(a.staff.designation || '')})</span></span>
                    <span class="shrink-0 font-mono font-bold ${a.diffDays <= 180 ? 'text-rose-700' : 'text-amber-700'}">${formatDateDMY(a.retDateISO)}</span>
                  </div>
                `).join('')}</div>
                ${alerts.retirementAlerts.length > 6 ? `<button id="dash-view-ret-all" class="mt-1.5 text-[11px] font-bold text-amber-800 underline">View all ${alerts.retirementAlerts.length} →</button>` : ''}`
            }
          </div>

          <!-- 2. STI Contract Expiry Alert -->
          <div class="p-3 rounded-xl border ${alerts.stiExpiryAlerts.length > 0 ? 'bg-rose-50/70 border-rose-200' : 'bg-slate-50 border-slate-200'}">
            <div class="flex items-center justify-between mb-1.5">
              <span class="font-bold text-slate-800">STI Contract Expiry Alerts (≤30d)</span>
              <span class="px-2 py-0.5 rounded-full font-bold text-[10px] ${alerts.stiExpiryAlerts.length > 0 ? 'bg-rose-600 text-white' : 'bg-slate-200 text-slate-600'}">${alerts.stiExpiryAlerts.length}</span>
            </div>
            <p class="text-[10px] text-slate-500 mb-2">STIs whose contract expires within 30 days or has expired.</p>
            ${alerts.stiExpiryAlerts.length === 0
              ? '<div class="text-[11px] text-emerald-700 font-medium">No STI contracts expiring within 30 days.</div>'
              : `<div class="space-y-1 max-h-28 overflow-y-auto pr-1">${alerts.stiExpiryAlerts.slice(0, 6).map(a => `
                  <div class="flex items-center justify-between gap-1 text-[11px] bg-white/80 px-2 py-1 rounded border border-rose-100">
                    <span class="truncate font-semibold text-slate-800">${escapeHtml(a.staff.name)}</span>
                    <span class="shrink-0 font-mono font-bold text-rose-700">${a.diffDays < 0 ? 'EXPIRED' : a.diffDays + 'd'} (${formatDateDMY(a.endDateISO)})</span>
                  </div>
                `).join('')}</div>`
            }
          </div>

          <!-- 3. Smart Duplicate & Vacancy Mismatch Alerts -->
          <div class="p-3 rounded-xl border ${totalMismatchCount > 0 ? 'bg-purple-50/70 border-purple-200' : 'bg-slate-50 border-slate-200'}">
            <div class="flex items-center justify-between mb-1.5">
              <span class="font-bold text-slate-800">Data Hygiene &amp; Mismatch Alerts</span>
              <span class="px-2 py-0.5 rounded-full font-bold text-[10px] ${totalMismatchCount > 0 ? 'bg-purple-700 text-white' : 'bg-slate-200 text-slate-600'}">${totalMismatchCount}</span>
            </div>
            <div class="space-y-1 text-[11px] text-slate-700">
              <div class="flex justify-between"><span>Duplicate CNICs in Staff:</span><strong class="${alerts.dupCnics.length ? 'text-rose-700' : 'text-emerald-700'}">${alerts.dupCnics.length}</strong></div>
              <div class="flex justify-between"><span>Duplicate Personal Nos:</span><strong class="${alerts.dupPnos.length ? 'text-rose-700' : 'text-emerald-700'}">${alerts.dupPnos.length}</strong></div>
              <div class="flex justify-between"><span>Vacancy vs Staff Mismatch (≥3):</span><strong class="${alerts.vacMismatches.length ? 'text-amber-700' : 'text-emerald-700'}">${alerts.vacMismatches.length} schools</strong></div>
            </div>
            ${totalMismatchCount > 0 ? `<button id="dash-view-audit" class="mt-2 text-[11px] font-bold text-purple-800 underline">Inspect Details →</button>` : '<div class="mt-2 text-[11px] text-emerald-700 font-medium">All records look clean ✓</div>'}
          </div>
        </div>
      </div>

      <!-- CHARTS + NOTICE BOARD -->
      <div class="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div class="lg:col-span-2 glass-surface rounded-xl p-5 shadow-sm space-y-4">
          <h3 class="text-sm font-bold text-slate-900">Staff &amp; Infrastructure Overview</h3>
          <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div class="relative h-64"><canvas id="chart-staff"></canvas></div>
            <div class="relative h-64"><canvas id="chart-infra"></canvas></div>
          </div>
        </div>

        <div class="glass-surface rounded-xl p-5 shadow-sm flex flex-col">
          <div class="flex items-center justify-between mb-3">
            <div class="flex items-center gap-2">
              <i data-lucide="megaphone" class="w-4 h-4 text-emerald-700"></i>
              <h3 class="text-sm font-bold text-slate-900">DEO (SE) Notice Board</h3>
            </div>
            ${session.role === 'deo' ? `<button id="btn-new-notice" class="px-2.5 py-1 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-semibold">+ Issue Notice</button>` : ''}
          </div>
          <div class="space-y-3 overflow-y-auto max-h-80 pr-1 scrollbar-thin">${noticesHtml || '<p class="text-xs text-slate-400">No active notices.</p>'}</div>
        </div>
      </div>
    </div>
  `;

  // Charts
  const ctx1 = document.getElementById('chart-staff').getContext('2d');
  charts.staff = new Chart(ctx1, {
    type: 'doughnut',
    data: {
      labels: ['Teaching', 'Non-Teaching', 'STI (Contract)'],
      datasets: [{
        data: [
          staff.filter(s => s.group === 'Teaching').length,
          staff.filter(s => s.group === 'Non-Teaching').length,
          staff.filter(s => s.group === 'STI').length
        ],
        backgroundColor: ['#059669', '#0284c7', '#f59e0b']
      }]
    },
    options: { responsive: true, maintainAspectRatio: false, plugins: { legend: { position: 'bottom' }, title: { display: true, text: 'Staff Breakdown' } } }
  });

  const funcRooms = schools.reduce((s, x) => s + Number(x.functional_classrooms), 0);
  const nonFuncRooms = schools.reduce((s, x) => s + Number(x.non_functional_classrooms), 0);
  const funcToilets = schools.reduce((s, x) => s + Number(x.functional_toilets), 0);
  const nonFuncToilets = schools.reduce((s, x) => s + Number(x.non_functional_toilets), 0);

  const ctx2 = document.getElementById('chart-infra').getContext('2d');
  charts.infra = new Chart(ctx2, {
    type: 'bar',
    data: {
      labels: ['Classrooms', 'Toilets'],
      datasets: [
        { label: 'Functional', data: [funcRooms, funcToilets], backgroundColor: '#10b981' },
        { label: 'Non-Functional / Dangerous', data: [nonFuncRooms, nonFuncToilets], backgroundColor: '#ef4444' }
      ]
    },
    options: { responsive: true, maintainAspectRatio: false, plugins: { legend: { position: 'bottom' }, title: { display: true, text: 'Facility Status' } } }
  });

  document.getElementById('dash-go-students')?.addEventListener('click', () => navigateTo('registry'));
  document.getElementById('dash-go-notifs')?.addEventListener('click', () => navigateTo('notifications'));
  document.getElementById('dash-full-backup')?.addEventListener('click', exportFullDistrictBackup);

  document.getElementById('dash-view-ret-all')?.addEventListener('click', () => {
    openModal(`Upcoming Retirements — Next 12 Months (${alerts.retirementAlerts.length}, Non-STI Only)`, `
      <div class="overflow-x-auto max-h-96 border rounded-xl">
        <table class="w-full text-xs text-left">
          <thead class="bg-slate-100 text-slate-600 uppercase text-[10px]">
            <tr><th class="px-3 py-2">Name</th><th class="px-3 py-2">Designation</th><th class="px-3 py-2">School</th><th class="px-3 py-2">Retirement Date</th><th class="px-3 py-2">Days Left</th></tr>
          </thead>
          <tbody class="divide-y divide-slate-100">
            ${alerts.retirementAlerts.map(a => `
              <tr>
                <td class="px-3 py-2 font-semibold">${escapeHtml(a.staff.name)}</td>
                <td class="px-3 py-2">${escapeHtml(a.staff.designation || '-')}</td>
                <td class="px-3 py-2">${escapeHtml(a.school?.school_name || '-')}</td>
                <td class="px-3 py-2 font-mono font-bold text-amber-700">${formatDateDMY(a.retDateISO)}</td>
                <td class="px-3 py-2 font-bold ${a.diffDays <= 180 ? 'text-rose-700' : 'text-slate-700'}">${a.diffDays}d</td>
              </tr>
            `).join('')}
          </tbody>
        </table>
      </div>
    `, 'max-w-3xl');
  });

  document.getElementById('dash-view-audit')?.addEventListener('click', () => {
    openModal('Data Hygiene — Duplicates & Vacancy Mismatches', `
      <div class="space-y-4 text-xs max-h-[70vh] overflow-y-auto">
        <div>
          <h4 class="font-bold text-rose-700 mb-1">Duplicate CNICs (${alerts.dupCnics.length})</h4>
          ${alerts.dupCnics.length === 0 ? '<p class="text-slate-400">None.</p>' : alerts.dupCnics.map(([cnic, arr]) => `
            <div class="p-2 rounded-lg bg-rose-50 border border-rose-200 mb-1">
              <strong class="font-mono">${formatCNICDash(cnic)}</strong>: ${arr.map(x => `${escapeHtml(x.name)} (${escapeHtml(getSchoolById(x.school_id)?.school_name || x.emis_code || '')})`).join(' • ')}
            </div>
          `).join('')}
        </div>
        <div>
          <h4 class="font-bold text-rose-700 mb-1">Duplicate Personal Numbers (${alerts.dupPnos.length})</h4>
          ${alerts.dupPnos.length === 0 ? '<p class="text-slate-400">None.</p>' : alerts.dupPnos.map(([pno, arr]) => `
            <div class="p-2 rounded-lg bg-amber-50 border border-amber-200 mb-1">
              <strong class="font-mono">${escapeHtml(pno)}</strong>: ${arr.map(x => `${escapeHtml(x.name)} (${escapeHtml(getSchoolById(x.school_id)?.school_name || x.emis_code || '')})`).join(' • ')}
            </div>
          `).join('')}
        </div>
        <div>
          <h4 class="font-bold text-purple-800 mb-1">Vacancy Working vs. Staff Directory Mismatch (≥3 diff, ${alerts.vacMismatches.length} schools)</h4>
          ${alerts.vacMismatches.length === 0 ? '<p class="text-slate-400">None.</p>' : `<div class="space-y-1">${alerts.vacMismatches.map(m => `
            <div class="p-2 rounded-lg bg-purple-50 border border-purple-200 flex justify-between">
              <span class="font-semibold">${escapeHtml(m.school.school_name)} (${escapeHtml(m.school.emis_code)})</span>
              <span>Vacancy Working: <strong>${m.workingSum}</strong> | Staff Dir (Non-STI): <strong>${m.staffCount}</strong></span>
            </div>
          `).join('')}</div>`}
        </div>
      </div>
    `, 'max-w-3xl');
  });

  document.getElementById('dash-go-health')?.addEventListener('click', () => navigateTo('datahealth'));
  animateDashboardCounters();

  if (session.role === 'deo') {
    document.getElementById('btn-new-notice')?.addEventListener('click', openNoticeModal);
    document.querySelectorAll('[data-ext-notice]').forEach(btn => {
      btn.addEventListener('click', async () => {
        const n = state.notices.find(x => x.id === btn.dataset.extNotice);
        if (!n) return;
        const nextDate = prompt('Enter new Expiry Date (YYYY-MM-DD) or leave blank for No Expiry:', n.expires_at || '');
        if (nextDate === null) return;
        n.expires_at = nextDate.trim();
        saveState();
        await sbUpdate('notices', n.id, { expires_at: n.expires_at });
        renderDashboard(); lucide.createIcons();
        toast('Notice expiry date updated ✓');
      });
    });
    document.querySelectorAll('[data-del-notice]').forEach(btn => {
      btn.addEventListener('click', () => {
        sbRemove('notices', btn.dataset.delNotice);
        state.notices = state.notices.filter(n => n.id !== btn.dataset.delNotice);
        saveState();
        renderDashboard();
        lucide.createIcons();
        toast('Notice removed');
      });
    });
  }
}

function openNoticeModal() {
  openModal('Issue Official Notice to All 124 Schools', `
    <form id="notice-form" class="space-y-4">
      <div>
        <label class="block text-xs font-semibold text-slate-600 mb-1">Notice Title *</label>
        <input id="not-title" required class="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm" placeholder="e.g. Submission of Monthly Attendance" />
      </div>
      <div>
        <label class="block text-xs font-semibold text-slate-600 mb-1">Priority</label>
        <select id="not-priority" class="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm">
          <option value="Normal">Normal</option>
          <option value="Urgent">Urgent</option>
          <option value="Circular">Circular</option>
        </select>
      </div>
      <div>
        <label class="block text-xs font-semibold text-slate-600 mb-1">Auto-Hide Expiry Date (Optional — stays visible to DEO)</label>
        <input id="not-expires" type="date" class="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm" />
      </div>
      <div>
        <label class="block text-xs font-semibold text-slate-600 mb-1">Message *</label>
        <textarea id="not-msg" rows="4" required class="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm" placeholder="Enter official instructions for school heads..."></textarea>
      </div>
      <div class="flex justify-end gap-2">
        <button type="submit" class="px-4 py-2 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-semibold">Publish Notice</button>
      </div>
    </form>
  `, 'max-w-lg');

  document.getElementById('notice-form').addEventListener('submit', e => {
    e.preventDefault();
    const newNotice = {
      id: crypto.randomUUID ? crypto.randomUUID() : ('not-' + Date.now()),
      title: document.getElementById('not-title').value.trim(),
      priority: document.getElementById('not-priority').value,
      message: document.getElementById('not-msg').value.trim(),
      expires_at: document.getElementById('not-expires')?.value || '',
      issued_by: 'Mr. Khalid Khosa, DEO (SE) Muzaffargarh',
      created_at: new Date().toLocaleString()
    };
    state.notices.unshift(newNotice);
    sbWrite('notices', { id: newNotice.id, title: newNotice.title, message: newNotice.message, priority: newNotice.priority, issued_by: newNotice.issued_by, expires_at: newNotice.expires_at });
    saveState();
    closeModal();
    renderDashboard();
    lucide.createIcons();
    toast('Notice published to all schools');
  });
}

function animateDashboardCounters() {
  const els = document.querySelectorAll('#main-content [data-countup]');
  if (!els.length) return;
  const duration = 1800; // Smooth, professional slow-roll count-up
  const startTime = performance.now();
  function frame(now) {
    const progress = Math.min(1, (now - startTime) / duration);
    // Ease-out quartic: rolls steadily and slows smoothly before stopping
    const eased = 1 - Math.pow(1 - progress, 4);
    els.forEach(el => {
      const target = Number(el.dataset.countup || 0);
      const isPkr = el.dataset.countupPkr === '1';
      const current = progress >= 1 ? target : Math.round(target * eased);
      el.textContent = isPkr ? formatPKR(current) : current.toLocaleString();
    });
    if (progress < 1) requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
}
