// ============================================================================
// DEA (SE) MUZAFFARGARH PORTAL — HEAD MONTHLY MEPCO BILL WIDGET (v2.7)
// Lightweight Head-only convenience feature (zero clerical burden on DEO):
//  - Each school saves its 14-digit MEPCO Reference No. once
//  - Displays current month's Bill Amount, Due Date (with near-due highlight)
//  - 1-Click View / Download Full MEPCO Bill directly via PITC official portal
// ============================================================================

function getPitcMepcoBillUrl(refNo) {
  const clean = String(refNo || '').replace(/\D/g, '').slice(0, 14);
  if (clean.length !== 14) return '';
  return `https://bill.pitc.com.pk/mepcobill/general?refno=${encodeURIComponent(clean)}`;
}

function getMepcoDueStatus(dueDateStr) {
  if (!dueDateStr) return { label: 'Not Set', cls: 'bg-slate-100 text-slate-600' };
  const iso = parseDateToISO(dueDateStr);
  if (!iso) return { label: dueDateStr, cls: 'bg-slate-100 text-slate-600' };
  const todayIso = typeof getTodayIsoPKT === 'function' ? getTodayIsoPKT() : new Date().toISOString().split('T')[0];
  const diffDays = Math.round((new Date(iso + 'T00:00:00') - new Date(todayIso + 'T00:00:00')) / 86400000);
  if (diffDays < 0) return { label: `Overdue (${Math.abs(diffDays)}d ago)`, cls: 'bg-rose-100 text-rose-700 border border-rose-200' };
  if (diffDays <= 3) return { label: diffDays === 0 ? 'Due Today!' : `Due in ${diffDays}d`, cls: 'bg-amber-100 text-amber-900 border border-amber-300' };
  return { label: `${diffDays} days left`, cls: 'bg-emerald-100 text-emerald-800 border border-emerald-200' };
}

function renderHeadMepcoDashboardWidget() {
  if (!session || session.role !== 'school') return '';
  const sch = getSchoolById(session.school_id);
  if (!sch) return '';
  const ref = String(sch.mepco_ref_no || '').replace(/\D/g, '');
  const billUrl = getPitcMepcoBillUrl(ref);
  const dueStatus = getMepcoDueStatus(sch.mepco_due_date);

  return `
    <div class="glass-surface rounded-2xl p-4 border-l-4 border-amber-500 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-3">
      <div class="space-y-1">
        <div class="flex items-center gap-2 flex-wrap">
          <span class="inline-flex items-center gap-1.5 text-xs font-extrabold text-slate-900">
            <i data-lucide="zap" class="w-4 h-4 text-amber-500"></i> Monthly MEPCO Electricity Bill
          </span>
          ${sch.mepco_bill_month ? `<span class="px-2 py-0.5 rounded-full text-[10px] font-bold bg-slate-100 text-slate-700">${escapeHtml(sch.mepco_bill_month)}</span>` : ''}
          ${sch.mepco_due_date ? `<span class="px-2 py-0.5 rounded-full text-[10px] font-bold ${dueStatus.cls}">${escapeHtml(dueStatus.label)}</span>` : ''}
        </div>
        ${ref.length === 14 ? `
          <div class="text-xs text-slate-600 flex flex-wrap items-center gap-x-4 gap-y-1">
            <span>Ref #: <strong class="font-mono text-slate-900">${escapeHtml(ref)}</strong></span>
            <span>Amount: <strong class="text-emerald-800">${sch.mepco_bill_amount ? formatPKR(sch.mepco_bill_amount) : '—'}</strong></span>
            <span>Due Date: <strong class="text-slate-900">${sch.mepco_due_date ? escapeHtml(formatDateDMY(sch.mepco_due_date)) : '—'}</strong></span>
          </div>
        ` : `
          <div class="text-xs text-slate-500">Save your school's 14-digit MEPCO Reference No. once for 1-click monthly bill viewing &amp; download.</div>
        `}
      </div>
      <div class="flex flex-wrap items-center gap-2 shrink-0">
        ${billUrl ? `
          <a href="${escapeHtml(billUrl)}" target="_blank" rel="noopener noreferrer" class="px-3.5 py-2 rounded-xl bg-amber-500 hover:bg-amber-600 text-white text-xs font-bold flex items-center gap-1.5 shadow-sm transition">
            <i data-lucide="external-link" class="w-3.5 h-3.5"></i> View / Download MEPCO Bill
          </a>
        ` : ''}
        <button type="button" onclick="navigateTo('mepco')" class="px-3 py-2 rounded-xl border border-slate-300 bg-white/80 hover:bg-white text-slate-700 text-xs font-semibold transition">
          ${ref.length === 14 ? 'Update Bill Info' : 'Setup Reference No.'}
        </button>
      </div>
    </div>
  `;
}

function renderMepcoBillView() {
  const main = document.getElementById('main-content');
  if (!session) return;

  // DEO OVERVIEW: Read-only quick directory of schools with saved MEPCO Ref Nos (no DEO work required)
  if (session.role === 'deo') {
    const schools = getVisibleSchools();
    const withRef = schools.filter(s => String(s.mepco_ref_no || '').replace(/\D/g, '').length === 14);
    main.innerHTML = `
      <div class="space-y-4">
        <div class="glass-surface rounded-2xl p-4 border-l-4 border-amber-500 flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 class="text-sm font-extrabold text-slate-900">School MEPCO Bills Directory (Head Self-Service)</h3>
            <p class="text-xs text-slate-600 mt-0.5">School Heads enter their 14-digit MEPCO Reference No. themselves for 1-click monthly bill access via PITC.</p>
          </div>
          <span class="px-3 py-1.5 rounded-xl bg-emerald-50 border border-emerald-200 text-xs font-bold text-emerald-800">${withRef.length} / ${schools.length} Ref Nos Saved</span>
        </div>
        <div class="glass-surface rounded-xl shadow-sm overflow-hidden">
          <div class="overflow-x-auto">
            <table class="w-full text-left border-collapse">
              <thead class="bg-slate-50 border-b border-slate-200 text-[11px] font-bold text-slate-600 uppercase">
                <tr>
                  <th class="px-3 py-2.5">EMIS</th>
                  <th class="px-3 py-2.5">School Name</th>
                  <th class="px-3 py-2.5">14-Digit Ref No.</th>
                  <th class="px-3 py-2.5">Latest Amount</th>
                  <th class="px-3 py-2.5">Due Date</th>
                  <th class="px-3 py-2.5 text-right">Live Bill</th>
                </tr>
              </thead>
              <tbody>
                ${schools.map(s => {
                  const ref = String(s.mepco_ref_no || '').replace(/\D/g, '');
                  const url = getPitcMepcoBillUrl(ref);
                  return `
                    <tr class="hover:bg-slate-50 border-b border-slate-100 text-xs">
                      <td class="px-3 py-2 font-mono font-bold text-emerald-800">${escapeHtml(s.emis_code)}</td>
                      <td class="px-3 py-2 font-semibold text-slate-900">${escapeHtml(s.school_name)}</td>
                      <td class="px-3 py-2 font-mono">${ref.length === 14 ? escapeHtml(ref) : '<span class="text-slate-400">Not saved</span>'}</td>
                      <td class="px-3 py-2 font-semibold">${s.mepco_bill_amount ? formatPKR(s.mepco_bill_amount) : '-'}</td>
                      <td class="px-3 py-2">${s.mepco_due_date ? escapeHtml(formatDateDMY(s.mepco_due_date)) : '-'}</td>
                      <td class="px-3 py-2 text-right">${url ? `<a href="${escapeHtml(url)}" target="_blank" rel="noopener noreferrer" class="px-2.5 py-1 rounded-lg bg-amber-500 hover:bg-amber-600 text-white text-[11px] font-bold">Open Bill</a>` : '<span class="text-slate-400">—</span>'}</td>
                    </tr>
                  `;
                }).join('')}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    `;
    lucide.createIcons();
    return;
  }

  // SCHOOL HEAD VIEW
  const sch = getSchoolById(session.school_id);
  if (!sch) return;
  const ref = String(sch.mepco_ref_no || '').replace(/\D/g, '');
  const billUrl = getPitcMepcoBillUrl(ref);
  const dueStatus = getMepcoDueStatus(sch.mepco_due_date);

  main.innerHTML = `
    <div class="max-w-2xl space-y-4">
      <div class="glass-surface rounded-2xl p-6 shadow-sm space-y-4 border-t-4 border-amber-500">
        <div class="flex items-center justify-between gap-2 flex-wrap">
          <div>
            <h3 class="text-base font-extrabold text-slate-900 flex items-center gap-2"><i data-lucide="zap" class="w-5 h-5 text-amber-500"></i> Monthly MEPCO Electricity Bill</h3>
            <p class="text-xs text-slate-500 mt-0.5">${escapeHtml(sch.school_name)} (EMIS: ${escapeHtml(sch.emis_code)})</p>
          </div>
          ${sch.mepco_due_date ? `<span class="px-2.5 py-1 rounded-full text-xs font-bold ${dueStatus.cls}">${escapeHtml(dueStatus.label)}</span>` : ''}
        </div>

        ${billUrl ? `
          <div class="p-4 rounded-xl bg-amber-50/80 border border-amber-200 flex flex-wrap items-center justify-between gap-3">
            <div class="text-xs space-y-1">
              <div><strong>Reference No:</strong> <span class="font-mono font-bold text-slate-900">${escapeHtml(ref)}</span></div>
              <div><strong>Current Month Bill:</strong> <span class="font-bold text-emerald-800">${sch.mepco_bill_amount ? formatPKR(sch.mepco_bill_amount) : 'Click View Bill to check'}</span></div>
              <div><strong>Due Date:</strong> <span class="font-bold text-slate-900">${sch.mepco_due_date ? escapeHtml(formatDateDMY(sch.mepco_due_date)) : 'Not noted yet'}</span></div>
            </div>
            <a href="${escapeHtml(billUrl)}" target="_blank" rel="noopener noreferrer" class="px-4 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-600 text-white text-xs font-extrabold flex items-center gap-2 shadow-md transition">
              <i data-lucide="external-link" class="w-4 h-4"></i> View / Download Live MEPCO Bill
            </a>
          </div>
        ` : ''}

        <form id="mepco-save-form" class="space-y-3 text-xs pt-2 border-t border-slate-200">
          <div>
            <label class="block font-bold text-slate-700 mb-1">14-Digit MEPCO Reference No. *</label>
            <input id="mepco-ref-input" type="text" maxlength="14" required value="${escapeHtml(ref)}" placeholder="e.g. 15152110456789 (14 digits without spaces)" class="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 font-mono text-sm focus:ring-2 focus:ring-amber-500 outline-none" />
            <p class="text-[11px] text-slate-400 mt-1">Printed on the top-left of your school's MEPCO electricity bill. Saved once permanently.</p>
          </div>
          <div class="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label class="block font-semibold text-slate-600 mb-1">Bill Month (Optional)</label>
              <input id="mepco-month-input" type="text" value="${escapeHtml(sch.mepco_bill_month || '')}" placeholder="e.g. Jan 2027" class="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs" />
            </div>
            <div>
              <label class="block font-semibold text-slate-600 mb-1">Monthly Amount (Rs.)</label>
              <input id="mepco-amt-input" type="number" min="0" value="${escapeHtml(sch.mepco_bill_amount || '')}" placeholder="e.g. 14500" class="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs" />
            </div>
            <div>
              <label class="block font-semibold text-slate-600 mb-1">Due Date</label>
              <input id="mepco-due-input" type="date" value="${escapeHtml(parseDateToISO(sch.mepco_due_date) || '')}" class="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs" />
            </div>
          </div>
          <div class="flex justify-end pt-2">
            <button type="submit" class="px-5 py-2.5 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold shadow-sm">Save MEPCO Bill Details</button>
          </div>
        </form>
      </div>
    </div>
  `;

  document.getElementById('mepco-save-form')?.addEventListener('submit', async e => {
    e.preventDefault();
    const rawRef = document.getElementById('mepco-ref-input').value.replace(/\D/g, '');
    if (rawRef.length !== 14) {
      return toast('Please enter an exact 14-digit MEPCO Reference No.', 'error');
    }
    const amt = Number(document.getElementById('mepco-amt-input').value || 0);
    const due = document.getElementById('mepco-due-input').value || '';
    const month = document.getElementById('mepco-month-input').value.trim();
    const nowIso = new Date().toISOString();
    sch.mepco_ref_no = rawRef;
    sch.mepco_bill_amount = amt;
    sch.mepco_due_date = due;
    sch.mepco_bill_month = month;
    sch.mepco_updated_at = nowIso;
    saveState();
    await sbUpdate('schools', sch.id, {
      mepco_ref_no: rawRef,
      mepco_bill_amount: amt,
      mepco_due_date: due,
      mepco_bill_month: month,
      mepco_updated_at: nowIso
    });
    toast('MEPCO bill details saved ✓');
    renderMepcoBillView();
  });
  lucide.createIcons();
}
