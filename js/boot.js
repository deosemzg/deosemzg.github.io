// ============================================================================
// BOOTSTRAP & EVENT LISTENERS (3-ROLE LOGIN + WEAK-SIGNAL OFFLINE SYNC)
// ============================================================================
window.addEventListener('DOMContentLoaded', async () => {
  lucide.createIcons();

  try {
    const saved = loadSavedSession();
    if (saved && saved.expired) {
      toast('Session expired after 30 minutes of inactivity. Please sign in again.', 'info');
    } else if (saved && saved.session) {
      session = saved.session;
      isLiveMode = !!saved.isLiveMode;
      currentNav = saved.currentNav || (session.role === 'staff' ? 'myprofile' : 'dashboard');
      lastActivityAt = Date.now();
      saveSession();
      // Hydrate full IndexedDB cache immediately so refresh NEVER shows empty/truncated data
      const cached = await idbLoadFullState();
      if (cached && Array.isArray(cached.schools) && cached.schools.length > 0) {
        state = Object.assign(getInitialState(), cached);
      }
      enterApp(true);
      if (initSupabase()) {
        let ok = await syncFromSupabase();
        if (!ok && navigator.onLine) {
          await new Promise(r => setTimeout(r, 1500));
          ok = await syncFromSupabase();
        }
        if (ok) {
          isLiveMode = true;
          saveSession();
          refreshRoleSidebarVisibility();
          navigateTo(currentNav);
        }
      }
    }
  } catch (e) {}

  // Track user activity (throttled every 15s) & auto-logout after 30 minutes of inactivity
  let _lastTouchSave = 0;
  function onUserActivity() {
    if (!session) return;
    const now = Date.now();
    lastActivityAt = now;
    if (now - _lastTouchSave > 15000) {
      _lastTouchSave = now;
      saveSession();
    }
  }
  ['click', 'keydown', 'mousemove', 'touchstart', 'scroll'].forEach(evt => {
    window.addEventListener(evt, onUserActivity, { passive: true });
  });
  setInterval(() => {
    if (!session) return;
    if ((Date.now() - lastActivityAt) > SESSION_TIMEOUT_MS) {
      session = null;
      isLiveMode = false;
      clearSession();
      closeModal();
      document.getElementById('app-shell').classList.add('hidden');
      document.getElementById('login-view').classList.remove('hidden');
      toast('You were automatically signed out after 30 minutes of inactivity.', 'info');
    }
  }, 30000);

  let loginCheckTimer = null;
  async function updateLoginFieldsForUser(val) {
    const clean = val.trim();
    const statusBox = document.getElementById('login-school-status');
    const passLabel = document.getElementById('login-pass-label');
    const passInp = document.getElementById('login-pass');
    const confirmWrap = document.getElementById('login-confirm-wrap');
    const hintText = document.getElementById('login-hint-text');
    const submitBtn = document.getElementById('login-submit-btn');

    if (clean.toUpperCase() === 'DEO-MZG') {
      statusBox.classList.add('hidden');
      confirmWrap.classList.add('hidden');
      passLabel.textContent = 'DEO (SE) Admin Password';
      passInp.placeholder = 'Enter DEO (SE) Admin password';
      hintText.textContent = 'DEO (SE) Muzaffargarh Administrator sign in.';
      submitBtn.textContent = 'Sign In as DEO (SE) Admin';
      return;
    }

    if (/^\d{8}$/.test(clean)) {
      statusBox.textContent = 'Checking school EMIS record...';
      statusBox.className = 'mt-1.5 text-[11px] font-semibold px-2.5 py-1.5 rounded-lg bg-slate-100 text-slate-600';
      const info = await lookupSchoolForLogin(clean);
      if (!info || !info.school) {
        statusBox.textContent = 'EMIS Code not found in Secondary Schools directory.';
        statusBox.className = 'mt-1.5 text-[11px] font-semibold px-2.5 py-1.5 rounded-lg bg-rose-50 text-rose-700 border border-rose-200';
        confirmWrap.classList.add('hidden');
        return;
      }
      if (!info.hasPassword) {
        statusBox.textContent = `First-Time Login: ${info.school.school_name} — Set your school portal password below.`;
        statusBox.className = 'mt-1.5 text-[11px] font-semibold px-2.5 py-1.5 rounded-lg bg-emerald-50 text-emerald-800 border border-emerald-200';
        passLabel.textContent = 'Create New School Password *';
        passInp.placeholder = 'Create a password (min 4 characters)';
        confirmWrap.classList.remove('hidden');
        hintText.textContent = 'This password will be saved securely & visible to DEO (SE) Office.';
        submitBtn.textContent = 'Set Password & Sign In';
      } else {
        statusBox.textContent = `${info.school.school_name} — Enter your saved portal password.`;
        statusBox.className = 'mt-1.5 text-[11px] font-semibold px-2.5 py-1.5 rounded-lg bg-blue-50 text-blue-800 border border-blue-200';
        passLabel.textContent = 'School Portal Password *';
        passInp.placeholder = 'Enter your school portal password';
        confirmWrap.classList.add('hidden');
        hintText.textContent = 'Forgot password? Contact DEO (SE) Office: 0341-6198644 (WhatsApp).';
        submitBtn.textContent = 'Sign In to Portal';
      }
      return;
    }

    if (isCnicLike(clean)) {
      statusBox.textContent = 'Checking Staff CNIC in District Staff Directory...';
      statusBox.className = 'mt-1.5 text-[11px] font-semibold px-2.5 py-1.5 rounded-lg bg-slate-100 text-slate-600';
      const info = await lookupStaffForLogin(clean);
      if (!info || !info.staff) {
        statusBox.textContent = 'CNIC not found in Staff Directory. Ask your School Head to add your CNIC first.';
        statusBox.className = 'mt-1.5 text-[11px] font-semibold px-2.5 py-1.5 rounded-lg bg-rose-50 text-rose-700 border border-rose-200';
        confirmWrap.classList.add('hidden');
        return;
      }
      const st = info.staff;
      const schName = info.school?.school_name || '';
      if (!info.hasPassword) {
        statusBox.textContent = `First-Time Staff Login: ${st.full_name || st.name} (${st.designation || st.staff_group || 'Staff'}${schName ? ' — ' + schName : ''}) — Set your password below.`;
        statusBox.className = 'mt-1.5 text-[11px] font-semibold px-2.5 py-1.5 rounded-lg bg-emerald-50 text-emerald-800 border border-emerald-200';
        passLabel.textContent = 'Create Your Staff Password *';
        passInp.placeholder = 'Create a password (min 4 characters)';
        confirmWrap.classList.remove('hidden');
        hintText.textContent = 'Your password will be saved & visible to your School Head and DEO (SE) Office.';
        submitBtn.textContent = 'Set Staff Password & Sign In';
      } else {
        statusBox.textContent = `${st.full_name || st.name} (${st.designation || st.staff_group || 'Staff'}${schName ? ' — ' + schName : ''}) — Enter your staff password.`;
        statusBox.className = 'mt-1.5 text-[11px] font-semibold px-2.5 py-1.5 rounded-lg bg-indigo-50 text-indigo-800 border border-indigo-200';
        passLabel.textContent = 'Staff Portal Password *';
        passInp.placeholder = 'Enter your personal staff password';
        confirmWrap.classList.add('hidden');
        hintText.textContent = 'Forgot password? Contact School Head or DEO (SE) Office: 0341-6198644 (WhatsApp).';
        submitBtn.textContent = 'Sign In as Staff';
      }
      return;
    }

    statusBox.classList.add('hidden');
    confirmWrap.classList.add('hidden');
    passLabel.textContent = 'Password';
    passInp.placeholder = 'Enter your password';
    hintText.textContent = 'School Heads: 8-digit EMIS Code | Staff & STIs: 13-digit CNIC.';
    submitBtn.textContent = 'Sign In to Portal';
  }

  document.getElementById('login-user').addEventListener('input', e => {
    clearTimeout(loginCheckTimer);
    const val = e.target.value;
    loginCheckTimer = setTimeout(() => updateLoginFieldsForUser(val), 250);
  });

  document.getElementById('login-toggle-pass')?.addEventListener('click', () => {
    const p1 = document.getElementById('login-pass');
    const p2 = document.getElementById('login-pass-confirm');
    const btn = document.getElementById('login-toggle-pass');
    const show = p1.type === 'password';
    p1.type = show ? 'text' : 'password';
    if (p2) p2.type = show ? 'text' : 'password';
    btn.textContent = show ? 'Hide' : 'Show';
  });

  document.getElementById('login-forgot-btn')?.addEventListener('click', () => {
    document.getElementById('login-forgot-box').classList.toggle('hidden');
  });

  document.getElementById('change-pass-btn')?.addEventListener('click', () => {
    if (session?.role === 'staff') openChangeStaffPasswordModal();
    else openChangeSchoolPasswordModal();
  });

  document.getElementById('cloud-sync-pill')?.addEventListener('click', async () => {
    const qLen = getSyncQueue().length;
    if (!navigator.onLine) {
      toast(`You are offline. ${qLen} pending change(s) are safely saved on this device and will sync automatically when signal returns.`, 'info');
      return;
    }
    if (qLen > 0) {
      await flushSyncQueue(false);
    } else {
      updateCloudSyncPill();
      toast('All changes are synced with Cloud ✓', 'success');
    }
  });

  window.addEventListener('online', () => {
    updateCloudSyncPill();
    if (getSyncQueue().length > 0) flushSyncQueue(false);
  });
  window.addEventListener('offline', () => {
    updateCloudSyncPill();
    toast('Internet signal lost — you can keep working, changes will auto-sync when online.', 'info');
  });
  setInterval(() => {
    if (navigator.onLine && getSyncQueue().length > 0 && session) {
      flushSyncQueue(true);
    }
  }, 25000);

  document.getElementById('login-form').addEventListener('submit', async e => {
    e.preventDefault();
    const uVal = document.getElementById('login-user').value;
    const pVal = document.getElementById('login-pass').value;
    const cWrap = document.getElementById('login-confirm-wrap');
    const cVal = cWrap.classList.contains('hidden') ? '' : document.getElementById('login-pass-confirm').value;
    const res = await attemptLogin(uVal, pVal, false, cVal);
    const err = document.getElementById('login-error');
    if (!res || !res.ok) {
      if (res && res.needSetup) {
        cWrap.classList.remove('hidden');
        document.getElementById('login-pass-label').textContent = res.isStaff ? 'Create Your Staff Password *' : 'Create New School Password *';
        document.getElementById('login-submit-btn').textContent = 'Set Password & Sign In';
      }
      err.textContent = (res && res.msg) || 'Invalid credentials. Contact DEO (SE) Office Cell No: 0341-6198644 (WhatsApp) for Password.';
      err.classList.remove('hidden');
    } else {
      err.classList.add('hidden');
      document.getElementById('login-forgot-box').classList.add('hidden');
      document.getElementById('login-pass').value = '';
      document.getElementById('login-pass-confirm').value = '';
    }
  });

  document.querySelectorAll('.demo-login-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      attemptLogin(btn.dataset.demoUser, btn.dataset.demoPass, true);
    });
  });

  document.getElementById('live-sync-btn')?.addEventListener('click', async () => {
    const res = await testSupabaseConnection();
    toast(res.msg, res.ok ? 'success' : 'error');
    if (res.ok && isLiveMode) {
      await flushSyncQueue(true);
      await syncFromSupabase();
      navigateTo(currentNav);
    }
  });

  document.querySelectorAll('#sidebar-nav .sidebar-link').forEach(btn => {
    btn.addEventListener('click', () => navigateTo(btn.dataset.nav));
  });
  document.getElementById('students-dropdown-toggle')?.addEventListener('click', () => {
    const menu = document.getElementById('students-dropdown-menu');
    const chev = document.getElementById('students-dropdown-chevron');
    if (menu) menu.classList.toggle('hidden');
    if (chev) chev.classList.toggle('rotate-180');
  });

  document.getElementById('logout-btn').addEventListener('click', () => {
    session = null;
    isLiveMode = false;
    clearSession();
    document.getElementById('app-shell').classList.add('hidden');
    document.getElementById('login-view').classList.remove('hidden');
  });

  document.getElementById('mobile-menu-btn').addEventListener('click', () => {
    document.getElementById('sidebar').classList.toggle('-translate-x-full');
    document.getElementById('sidebar-backdrop').classList.toggle('hidden');
  });

  document.getElementById('sidebar-backdrop').addEventListener('click', () => {
    document.getElementById('sidebar').classList.add('-translate-x-full');
    document.getElementById('sidebar-backdrop').classList.add('hidden');
  });

  document.getElementById('modal-close-btn').addEventListener('click', closeModal);
  document.getElementById('topbar-notice-btn')?.addEventListener('click', openNoticeModal);

  // Initialize Global Instant Search (v2.5)
  if (typeof initGlobalInstantSearch === 'function') initGlobalInstantSearch();

  // PWA Service Worker & Install App Prompt (v2.5)
  if ('serviceWorker' in navigator) {
    navigator.serviceWorker.register('./sw.js').catch(() => {});
  }
  let deferredInstallPrompt = null;
  window.addEventListener('beforeinstallprompt', e => {
    e.preventDefault();
    deferredInstallPrompt = e;
  });
  async function handlePwaInstallClick() {
    if (deferredInstallPrompt) {
      deferredInstallPrompt.prompt();
      const choice = await deferredInstallPrompt.userChoice;
      deferredInstallPrompt = null;
      if (choice && choice.outcome === 'accepted') toast('DEA (SE) Muzaffargarh App installed ✓', 'success');
    } else if (window.matchMedia('(display-mode: standalone)').matches) {
      toast('DEA (SE) App is already installed on your device ✓', 'info');
    } else {
      toast('To install: Open browser menu (⋮ or Share) and tap "Add to Home Screen" / "Install App".', 'info');
    }
  }
  document.getElementById('pwa-install-btn-login')?.addEventListener('click', handlePwaInstallClick);
  document.getElementById('pwa-install-btn-sidebar')?.addEventListener('click', handlePwaInstallClick);
});
