// ============================================================================
// 5. NSB / FTF ACCOUNTS MODULE
// ============================================================================
function renderAccounts(selectedAccId = null, fromDate = '', toDate = '', schoolFilter = 'All') {
  const allVisAccs = getVisibleAccounts();
  const accs = (session.role === 'deo' && schoolFilter !== 'All')
    ? allVisAccs.filter(a => a.school_id === schoolFilter)
    : allVisAccs;
  const activeAcc = accs.find(a => a.id === selectedAccId) || accs[0] || null;

  const schoolFilterHtml = session.role === 'deo' ? `
    <select id="acc-school-filter" class="px-3 py-2 border border-slate-300 rounded-lg text-xs bg-white">
      <option value="All">All Schools (${allVisAccs.length} Accounts)</option>
      ${state.schools.map(s => `<option value="${s.id}" ${schoolFilter===s.id?'selected':''}>${escapeHtml(s.school_name)} (${s.emis_code})</option>`).join('')}
    </select>
  ` : '';

  const accTableRows = accs.map((a, i) => {
    const bal = getAccountBalance(a);
    const sch = getSchoolById(a.school_id);
    const isSel = activeAcc && activeAcc.id === a.id;
    return `
      <tr data-select-acc="${a.id}" class="cursor-pointer border-b border-slate-100 text-xs transition ${isSel ? 'bg-emerald-50/90' : 'hover:bg-slate-50'}">
        <td class="px-3 py-2.5 font-mono text-slate-500">${i + 1}</td>
        <td class="px-3 py-2.5 font-semibold text-slate-900">${escapeHtml(sch?.school_name || '')}</td>
        <td class="px-3 py-2.5"><span class="px-2 py-0.5 rounded text-[10px] font-bold ${a.type==='NSB'?'bg-emerald-700 text-white':'bg-blue-700 text-white'}">${escapeHtml(a.type)}</span></td>
        <td class="px-3 py-2.5 font-medium">${escapeHtml(a.title)}</td>
        <td class="px-3 py-2.5">${escapeHtml(a.bank)}<div class="text-[11px] text-slate-500">${escapeHtml(a.branch_name || '')} ${a.branch_code ? `(${escapeHtml(a.branch_code)})` : ''} ${escapeHtml(a.branch_city || '')}</div></td>
        <td class="px-3 py-2.5 font-mono text-[11px]">${escapeHtml(a.iban)}</td>
        <td class="px-3 py-2.5 text-right">
          <div class="font-semibold text-slate-800">${formatPKR(a.opening)}</div>
          <div class="text-[10px] text-slate-400 flex items-center justify-end gap-1.5">
            <span>${a.opening_date ? formatDateDMY(a.opening_date) : ''}</span>
            <button type="button" data-edit-opening="${a.id}" class="text-emerald-700 hover:underline font-bold">Edit</button>
          </div>
        </td>
        <td class="px-3 py-2.5 text-right font-extrabold text-emerald-800">${formatPKR(bal.closing)}</td>
      </tr>
    `;
  }).join('');

  let txns = activeAcc ? state.transactions.filter(t => t.account_id === activeAcc.id) : [];
  if (fromDate) txns = txns.filter(t => t.date >= fromDate);
  if (toDate) txns = txns.filter(t => t.date <= toDate);

  const txnRows = txns.map((t, i) => `
    <tr class="hover:bg-slate-50 border-b border-slate-100 text-xs">
      <td class="px-3 py-2.5 font-mono text-slate-500">${i + 1}</td>
      <td class="px-3 py-2.5 font-mono">${escapeHtml(formatDateDMY(t.date))}</td>
      <td class="px-3 py-2.5"><span class="px-2 py-0.5 rounded-full text-[10px] font-bold ${t.type==='Credit'?'bg-emerald-100 text-emerald-800':'bg-rose-100 text-rose-700'}">${t.type}</span></td>
      <td class="px-3 py-2.5">${t.type==='Debit' ? `<strong>${escapeHtml(t.category)}</strong> — ${escapeHtml(t.sub_category)}` : `<strong>${escapeHtml(t.credit_type || 'Grant / Receipt')}</strong>`}</td>
      <td class="px-3 py-2.5 font-mono">${escapeHtml(t.cheque_no || '-')}</td>
      <td class="px-3 py-2.5">${escapeHtml(t.remarks)}</td>
      <td class="px-3 py-2.5 text-right font-bold ${t.type==='Credit'?'text-emerald-700':'text-rose-700'}">${t.type==='Credit'?'+':'-'}${formatPKR(t.amount)}</td>
      <td class="px-3 py-2.5 text-right">
        <button data-del-txn="${t.id}" class="text-rose-600 hover:underline text-[11px] font-semibold">Delete</button>
      </td>
    </tr>
  `).join('');

  document.getElementById('main-content').innerHTML = `
    <div class="space-y-6">
      <div class="glass-surface rounded-xl shadow-sm overflow-hidden">
        <div class="p-4 border-b border-slate-200 flex flex-wrap items-center justify-between gap-3">
          <div class="flex flex-wrap items-center gap-3">
            <h3 class="text-sm font-bold text-slate-900">School Bank Accounts</h3>
            ${schoolFilterHtml}
          </div>
          <button id="acc-add-btn" class="px-3.5 py-2 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-semibold">+ Add Bank Account</button>
        </div>
        <div class="overflow-x-auto max-h-72">
          <table class="w-full text-left border-collapse">
            <thead class="bg-slate-50 border-b border-slate-200 text-[11px] font-bold text-slate-600 uppercase">
              <tr>
                <th class="px-3 py-2.5">Sr.</th>
                <th class="px-3 py-2.5">School Name</th>
                <th class="px-3 py-2.5">Type</th>
                <th class="px-3 py-2.5">Account Title</th>
                <th class="px-3 py-2.5">Bank &amp; Branch (Code / City)</th>
                <th class="px-3 py-2.5">IBAN</th>
                <th class="px-3 py-2.5 text-right">Opening</th>
                <th class="px-3 py-2.5 text-right">Closing</th>
              </tr>
            </thead>
            <tbody>${accTableRows || '<tr><td colspan="8" class="p-6 text-center text-xs text-slate-400">No bank accounts found for this selection.</td></tr>'}</tbody>
          </table>
        </div>
      </div>

      ${activeAcc ? `
      <div class="glass-surface rounded-xl shadow-sm overflow-hidden">
        <div class="p-4 border-b border-slate-200 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h4 class="text-sm font-bold text-slate-900">Bank Statement: ${escapeHtml(activeAcc.title)}</h4>
            <p class="text-xs text-slate-500">Opening (${activeAcc.opening_date ? formatDateDMY(activeAcc.opening_date) : 'N/A'}): <strong>${formatPKR(activeAcc.opening)}</strong> <button type="button" id="acc-edit-opening-btn" class="ml-1 text-[11px] font-bold text-emerald-700 hover:underline">(Edit Opening Balance)</button> | Closing: <strong class="text-emerald-800">${formatPKR(getAccountBalance(activeAcc).closing)}</strong></p>
          </div>
          <div class="flex flex-wrap items-center gap-2 text-xs">
            <label class="font-semibold text-slate-600">From:</label>
            <input id="txn-from" type="date" value="${escapeHtml(fromDate)}" class="px-2.5 py-1.5 border border-slate-300 rounded-lg" />
            <label class="font-semibold text-slate-600">To:</label>
            <input id="txn-to" type="date" value="${escapeHtml(toDate)}" class="px-2.5 py-1.5 border border-slate-300 rounded-lg" />
            <button id="txn-exp-excel" class="px-3 py-1.5 rounded-lg bg-emerald-700 text-white font-semibold">Statement Excel</button>
            <button id="txn-exp-pdf" class="px-3 py-1.5 rounded-lg bg-slate-800 text-white font-semibold">Statement PDF</button>
            <button id="txn-add-btn" class="px-3 py-1.5 rounded-lg bg-emerald-600 text-white font-semibold">+ Credit / Debit</button>
          </div>
        </div>
        <div class="overflow-x-auto">
          <table class="w-full text-left border-collapse">
            <thead class="bg-slate-50 border-b border-slate-200 text-[11px] font-bold text-slate-600 uppercase">
              <tr>
                <th class="px-3 py-2.5">Sr.</th>
                <th class="px-3 py-2.5">Date</th>
                <th class="px-3 py-2.5">Type</th>
                <th class="px-3 py-2.5">Credit Type / Debit Category</th>
                <th class="px-3 py-2.5">Cheque No</th>
                <th class="px-3 py-2.5">Remarks</th>
                <th class="px-3 py-2.5 text-right">Amount</th>
                <th class="px-3 py-2.5 text-right">Action</th>
              </tr>
            </thead>
            <tbody>${txnRows || '<tr><td colspan="8" class="p-6 text-center text-xs text-slate-400">No transactions in selected date range.</td></tr>'}</tbody>
          </table>
        </div>
      </div>` : ''}
    </div>
  `;

  document.getElementById('acc-add-btn').addEventListener('click', openAddAccountModal);
  document.getElementById('acc-school-filter')?.addEventListener('change', e => renderAccounts(null, '', '', e.target.value));
  document.querySelectorAll('[data-select-acc]').forEach(el => el.addEventListener('click', () => renderAccounts(el.dataset.selectAcc, fromDate, toDate, schoolFilter)));
  document.querySelectorAll('[data-edit-opening]').forEach(btn => btn.addEventListener('click', e => {
    e.stopPropagation();
    const target = state.accounts.find(a => a.id === btn.dataset.editOpening);
    if (target) openEditOpeningBalanceModal(target, fromDate, toDate, schoolFilter);
  }));
  if (activeAcc) {
    document.getElementById('txn-from').addEventListener('change', e => renderAccounts(activeAcc.id, e.target.value, document.getElementById('txn-to').value, schoolFilter));
    document.getElementById('txn-to').addEventListener('change', e => renderAccounts(activeAcc.id, document.getElementById('txn-from').value, e.target.value, schoolFilter));
    document.getElementById('txn-add-btn').addEventListener('click', () => openAddTxnModal(activeAcc, schoolFilter));
    document.getElementById('acc-edit-opening-btn')?.addEventListener('click', () => openEditOpeningBalanceModal(activeAcc, fromDate, toDate, schoolFilter));
    document.getElementById('txn-exp-excel').addEventListener('click', () => {
      const rows = txns.map((t, i) => ({
        'Sr. No.': i + 1, Date: formatDateDMY(t.date), Type: t.type,
        'Credit Type / Category': t.type === 'Credit' ? (t.credit_type || 'Grant') : t.category,
        'Sub-Category': t.sub_category || '-', 'Cheque No': t.cheque_no || '-', Remarks: t.remarks, Amount: t.amount
      }));
      exportToExcel(`Statement_${activeAcc.title.replace(/\s+/g,'_')}`, rows);
    });
    document.getElementById('txn-exp-pdf').addEventListener('click', () => {
      const rangeStr = (fromDate || toDate) ? ` (${fromDate ? formatDateDMY(fromDate) : 'Start'} to ${toDate ? formatDateDMY(toDate) : 'Now'})` : '';
      exportToPDF(`Statement: ${activeAcc.title}${rangeStr} | Opening (${activeAcc.opening_date ? formatDateDMY(activeAcc.opening_date) : '-'}): ${formatPKR(activeAcc.opening)} | Closing: ${formatPKR(getAccountBalance(activeAcc).closing)}`,
        ['Sr. No.', 'Date', 'Type', 'Credit Type / Category', 'Sub-Category', 'Cheque No', 'Remarks', 'Amount'],
        txns.map((t, i) => [String(i + 1), formatDateDMY(t.date), t.type, t.type === 'Credit' ? (t.credit_type || 'Grant') : t.category, t.sub_category || '-', t.cheque_no || '-', t.remarks, formatPKR(t.amount)]),
        `Statement_${activeAcc.title.replace(/\s+/g,'_')}`
      );
    });
    document.querySelectorAll('[data-del-txn]').forEach(b => b.addEventListener('click', () => {
      sbRemove('account_transactions', b.dataset.delTxn);
      state.transactions = state.transactions.filter(t => t.id !== b.dataset.delTxn);
      saveState();
      renderAccounts(activeAcc.id, fromDate, toDate, schoolFilter);
      toast('Transaction deleted');
    }));
  }
}

function openAddAccountModal() {
  const visSchools = getVisibleSchools();
  openModal('Add Bank Account', `
    <form id="acc-form" class="space-y-4 text-xs">
      <div>
        <label class="block font-semibold text-slate-600 mb-1">School</label>
        <select id="af-school" class="w-full px-3 py-2 border border-slate-300 rounded-lg">${visSchools.map(s=>`<option value="${s.id}">${escapeHtml(s.school_name)}</option>`).join('')}</select>
      </div>
      <div class="grid grid-cols-2 gap-3">
        <div>
          <label class="block font-semibold text-slate-600 mb-1">Account Type</label>
          <select id="af-type" class="w-full px-3 py-2 border border-slate-300 rounded-lg"><option>NSB</option><option>FTF</option><option>Other</option></select>
        </div>
        <div>
          <label class="block font-semibold text-slate-600 mb-1">Financial Year</label>
          <input id="af-fy" value="${escapeHtml(state.settings.financialYear)}" class="w-full px-3 py-2 border border-slate-300 rounded-lg" />
        </div>
      </div>
      <div>
        <label class="block font-semibold text-slate-600 mb-1">Account Title *</label>
        <input id="af-title" required class="w-full px-3 py-2 border border-slate-300 rounded-lg" placeholder="e.g. NSB GHS Muzaffargarh" />
      </div>
      <div>
        <label class="block font-semibold text-slate-600 mb-1">Bank Name (NBP at Top)</label>
        <select id="af-bank" class="w-full px-3 py-2 border border-slate-300 rounded-lg">${PAKISTAN_BANKS.map(b=>`<option>${escapeHtml(b)}</option>`).join('')}</select>
      </div>
      <div class="grid grid-cols-3 gap-3">
        <div>
          <label class="block font-semibold text-slate-600 mb-1">Branch Name *</label>
          <input id="af-bname" required class="w-full px-3 py-2 border border-slate-300 rounded-lg" placeholder="Main Branch" />
        </div>
        <div>
          <label class="block font-semibold text-slate-600 mb-1">Branch Code *</label>
          <input id="af-bcode" required class="w-full px-3 py-2 border border-slate-300 rounded-lg" placeholder="0341" />
        </div>
        <div>
          <label class="block font-semibold text-slate-600 mb-1">Branch City *</label>
          <input id="af-bcity" required class="w-full px-3 py-2 border border-slate-300 rounded-lg" placeholder="Muzaffargarh" />
        </div>
      </div>
      <div class="grid grid-cols-3 gap-3">
        <div class="col-span-1">
          <label class="block font-semibold text-slate-600 mb-1">Account IBAN (24 Chars) *</label>
          <input id="af-iban" required minlength="24" maxlength="24" class="w-full px-3 py-2 border border-slate-300 rounded-lg font-mono uppercase" placeholder="PK00NBPA0000000000000000" />
        </div>
        <div>
          <label class="block font-semibold text-slate-600 mb-1">Opening Balance (PKR)</label>
          <input id="af-open" type="number" step="0.01" value="0" class="w-full px-3 py-2 border border-slate-300 rounded-lg" />
        </div>
        <div>
          <label class="block font-semibold text-slate-600 mb-1">Opening Balance Date *</label>
          <input id="af-odate" type="date" required value="${new Date().toISOString().split('T')[0]}" class="w-full px-3 py-2 border border-slate-300 rounded-lg" />
        </div>
      </div>
      <div class="flex justify-end pt-3 border-t border-slate-200">
        <button type="submit" class="px-5 py-2 rounded-lg bg-emerald-700 text-white font-semibold">Save Account</button>
      </div>
    </form>
  `, 'max-w-xl');

  document.getElementById('acc-form').addEventListener('submit', e => {
    e.preventDefault();
    const acc = {
      id: crypto.randomUUID ? crypto.randomUUID() : ('acc-' + Date.now()),
      school_id: document.getElementById('af-school').value,
      type: document.getElementById('af-type').value,
      fy: document.getElementById('af-fy').value.trim(),
      title: document.getElementById('af-title').value.trim(),
      bank: document.getElementById('af-bank').value,
      branch_name: document.getElementById('af-bname').value.trim(),
      branch_code: document.getElementById('af-bcode').value.trim(),
      branch_city: document.getElementById('af-bcity').value.trim(),
      iban: document.getElementById('af-iban').value.trim().toUpperCase(),
      opening: Number(document.getElementById('af-open').value || 0),
      opening_date: document.getElementById('af-odate').value
    };
    state.accounts.push(acc);
    const schObj = getSchoolById(acc.school_id);
    sbWrite('school_accounts', {
      id: acc.id, school_id: acc.school_id, emis_code: schObj?.emis_code || '',
      account_type: acc.type, account_title: acc.title, account_iban: acc.iban,
      bank_name: acc.bank, branch_name: acc.branch_name, branch_code: acc.branch_code,
      branch_city: acc.branch_city, opening_date: acc.opening_date || null,
      opening_balance: acc.opening, financial_year: acc.fy
    });
    saveState();
    closeModal();
    renderAccounts(acc.id);
    toast('Account added');
  });
}

function openAddTxnModal(acc, schoolFilter = 'All') {
  const allCats = [...Object.keys(DEBIT_CATEGORIES), ...(state.customLookups.debit_custom_cats || [])];
  const catOpts = allCats.map(c => `<option value="${escapeHtml(c)}">${escapeHtml(c)}</option>`).join('') + '<option value="__OTHER__">+ Manual / Add Custom Category</option>';
  const creditOpts = (state.customLookups.credit_types || DEFAULT_CREDIT_TYPES).map(c => `<option value="${escapeHtml(c)}">${escapeHtml(c)}</option>`).join('') + '<option value="__OTHER__">+ Other (Enter Manually &amp; Save)</option>';

  openModal(`Add Credit / Debit — ${acc.title}`, `
    <form id="txn-form" class="space-y-4 text-xs">
      <div class="grid grid-cols-2 gap-3">
        <div>
          <label class="block font-semibold text-slate-600 mb-1">Transaction Type</label>
          <select id="tf-type" class="w-full px-3 py-2 border border-slate-300 rounded-lg"><option value="Credit">Credit (Deposit/Grant)</option><option value="Debit">Debit (Withdrawal)</option></select>
        </div>
        <div>
          <label class="block font-semibold text-slate-600 mb-1">Date *</label>
          <input id="tf-date" type="date" required value="${new Date().toISOString().split('T')[0]}" class="w-full px-3 py-2 border border-slate-300 rounded-lg" />
        </div>
      </div>
      <div id="tf-credit-fields" class="p-3 rounded-lg bg-emerald-50/70 border border-emerald-200 space-y-2">
        <label class="block font-semibold text-slate-600">Credit Type *</label>
        <select id="tf-credit-type" class="w-full px-3 py-2 border border-slate-300 rounded-lg bg-white">${creditOpts}</select>
        <input id="tf-credit-other" class="hidden w-full px-3 py-2 border border-emerald-400 rounded-lg bg-white" placeholder="Enter custom credit type & save for all schools..." />
      </div>
      <div>
        <label class="block font-semibold text-slate-600 mb-1">Amount (PKR) *</label>
        <input id="tf-amt" type="number" min="1" step="0.01" required class="w-full px-3 py-2 border border-slate-300 rounded-lg" />
      </div>
      <div id="tf-debit-fields" class="hidden space-y-3 p-3 rounded-lg bg-rose-50/60 border border-rose-200">
        <div class="grid grid-cols-2 gap-3">
          <div>
            <label class="block font-semibold text-slate-600 mb-1">Debit Category *</label>
            <select id="tf-cat" class="w-full px-3 py-2 border border-slate-300 rounded-lg bg-white">${catOpts}</select>
            <input id="tf-cat-other" class="hidden mt-1.5 w-full px-3 py-2 border border-rose-400 rounded-lg bg-white" placeholder="Enter custom category..." />
          </div>
          <div>
            <label class="block font-semibold text-slate-600 mb-1">Sub-Category *</label>
            <select id="tf-subcat" class="w-full px-3 py-2 border border-slate-300 rounded-lg bg-white"></select>
            <input id="tf-subcat-other" class="hidden mt-1.5 w-full px-3 py-2 border border-rose-400 rounded-lg bg-white" placeholder="Enter custom sub-category..." />
          </div>
        </div>
        <div>
          <label class="block font-semibold text-slate-600 mb-1">Cheque No. *</label>
          <input id="tf-cheque" class="w-full px-3 py-2 border border-slate-300 rounded-lg bg-white" placeholder="CHQ-123456" />
        </div>
      </div>
      <div>
        <label class="block font-semibold text-slate-600 mb-1">Remarks</label>
        <input id="tf-rem" class="w-full px-3 py-2 border border-slate-300 rounded-lg" placeholder="Details / Voucher Ref" />
      </div>
      <div class="flex justify-end pt-3 border-t border-slate-200">
        <button type="submit" class="px-5 py-2 rounded-lg bg-emerald-700 text-white font-semibold">Record Transaction</button>
      </div>
    </form>
  `, 'max-w-lg');

  function syncSubcats() {
    const cat = document.getElementById('tf-cat').value;
    document.getElementById('tf-cat-other').classList.toggle('hidden', cat !== '__OTHER__');
    const subs = DEBIT_CATEGORIES[cat] || ['General Expense'];
    document.getElementById('tf-subcat').innerHTML = subs.map(s => `<option value="${escapeHtml(s)}">${escapeHtml(s)}</option>`).join('') + '<option value="__OTHER__">+ Manual Sub-Category</option>';
    document.getElementById('tf-subcat-other').classList.add('hidden');
  }
  syncSubcats();
  document.getElementById('tf-cat').addEventListener('change', syncSubcats);
  document.getElementById('tf-subcat').addEventListener('change', e => {
    document.getElementById('tf-subcat-other').classList.toggle('hidden', e.target.value !== '__OTHER__');
  });
  document.getElementById('tf-credit-type').addEventListener('change', e => {
    document.getElementById('tf-credit-other').classList.toggle('hidden', e.target.value !== '__OTHER__');
  });
  document.getElementById('tf-type').addEventListener('change', e => {
    const isDebit = e.target.value === 'Debit';
    document.getElementById('tf-debit-fields').classList.toggle('hidden', !isDebit);
    document.getElementById('tf-credit-fields').classList.toggle('hidden', isDebit);
  });

  document.getElementById('txn-form').addEventListener('submit', async e => {
    e.preventDefault();
    const isDebit = document.getElementById('tf-type').value === 'Debit';
    let creditType = '';
    let catVal = '';
    let subCatVal = '';

    if (!isDebit) {
      creditType = document.getElementById('tf-credit-type').value;
      if (creditType === '__OTHER__') {
        creditType = document.getElementById('tf-credit-other').value.trim();
        if (!creditType) return toast('Enter custom credit type', 'error');
        if (!state.customLookups.credit_types.includes(creditType)) {
          state.customLookups.credit_types.push(creditType);
          await sbWrite('custom_lookup_values', { category: 'credit_type', value: creditType }, 'category,value');
        }
      }
    } else {
      if (!document.getElementById('tf-cheque').value.trim()) {
        return toast('Cheque No. is required for Debit withdrawal', 'error');
      }
      catVal = document.getElementById('tf-cat').value;
      if (catVal === '__OTHER__') {
        catVal = document.getElementById('tf-cat-other').value.trim();
        if (!catVal) return toast('Enter custom debit category', 'error');
        if (!state.customLookups.debit_custom_cats.includes(catVal)) {
          state.customLookups.debit_custom_cats.push(catVal);
          await sbWrite('custom_lookup_values', { category: 'debit_category', value: catVal }, 'category,value');
        }
      }
      subCatVal = document.getElementById('tf-subcat').value;
      if (subCatVal === '__OTHER__') {
        subCatVal = document.getElementById('tf-subcat-other').value.trim() || 'General';
      }
    }

    const newTxn = {
      id: crypto.randomUUID ? crypto.randomUUID() : ('txn-' + Date.now()),
      account_id: acc.id,
      school_id: acc.school_id,
      date: document.getElementById('tf-date').value,
      type: document.getElementById('tf-type').value,
      credit_type: creditType,
      amount: Number(document.getElementById('tf-amt').value),
      category: catVal,
      sub_category: subCatVal,
      cheque_no: isDebit ? document.getElementById('tf-cheque').value.trim() : '',
      remarks: document.getElementById('tf-rem').value.trim()
    };
    state.transactions.unshift(newTxn);
    await sbWrite('account_transactions', {
      id: newTxn.id, account_id: newTxn.account_id, school_id: newTxn.school_id,
      txn_date: newTxn.date, txn_type: newTxn.type, credit_type: newTxn.credit_type || null,
      amount: newTxn.amount, debit_category: newTxn.category || null, debit_sub_category: newTxn.sub_category || null,
      cheque_no: newTxn.cheque_no || null, remarks: newTxn.remarks
    });
    saveState();
    closeModal();
    renderAccounts(acc.id, '', '', schoolFilter);
    toast('Transaction recorded');
  });
}

function openEditOpeningBalanceModal(acc, fromDate = '', toDate = '', schoolFilter = 'All') {
  openModal(`Edit Opening Balance — ${acc.title}`, `
    <form id="edit-opening-form" class="space-y-4 text-xs">
      <div class="p-3 rounded-lg bg-slate-50 border border-slate-200 text-slate-600">
        <div><strong>Account:</strong> ${escapeHtml(acc.title)} (${escapeHtml(acc.type)})</div>
        <div class="font-mono text-[11px] mt-0.5">${escapeHtml(acc.iban || '')}</div>
      </div>
      <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div>
          <label class="block font-semibold text-slate-600 mb-1">Opening Balance (PKR) *</label>
          <input id="eo-amount" type="number" step="0.01" required value="${escapeHtml(acc.opening ?? 0)}" class="w-full px-3 py-2 border border-slate-300 rounded-lg" />
        </div>
        <div>
          <label class="block font-semibold text-slate-600 mb-1">Opening Balance Date *</label>
          <input id="eo-date" type="date" required value="${escapeHtml(acc.opening_date || new Date().toISOString().split('T')[0])}" class="w-full px-3 py-2 border border-slate-300 rounded-lg" />
        </div>
      </div>
      <div class="flex justify-end gap-2 pt-3 border-t border-slate-200">
        <button type="button" onclick="closeModal()" class="px-4 py-2 rounded-lg border border-slate-300 text-slate-700 font-semibold">Cancel</button>
        <button type="submit" class="px-5 py-2 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white font-semibold">Save Opening Balance</button>
      </div>
    </form>
  `, 'max-w-md');

  document.getElementById('edit-opening-form').addEventListener('submit', async e => {
    e.preventDefault();
    const newOpening = Number(document.getElementById('eo-amount').value || 0);
    const newDate = document.getElementById('eo-date').value || '';
    acc.opening = newOpening;
    acc.opening_date = newDate;
    saveState();
    await sbUpdate('school_accounts', acc.id, {
      opening_balance: newOpening,
      opening_date: newDate || null
    });
    closeModal();
    renderAccounts(acc.id, fromDate, toDate, schoolFilter);
    toast('Opening balance updated ✓');
  });
}
