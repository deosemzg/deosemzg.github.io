// ============================================================================
// DEA (SE) MUZAFFARGARH PORTAL — v2.7 CORE ENHANCEMENTS
// 1. Dark Mode Toggle (persisted per device, crisp white print)
// 2. Versioned Auto-Refresh Update Banner (sw.js dynamic version)
// 3. 4-Group Collapsible Accordion Sidebar + Group Pending Badges
// 4. 1-Click "Preview as School Head" (DEO Only, zero Last-Login pollution)
// 5. DEO-Only School Head Last Login Details Recorder
// 6. Strict Punjab SED Father's Name (S/O Male, D/O Female — never W/O)
// 7. Auto-Retirement at Age 60 & Service Status Helpers
// 8. Notice & Data Collection Auto-Expiry Date Helpers
// ============================================================================

const PORTAL_VERSION = '2.7';
const DARK_MODE_STORAGE_KEY = 'dea_mzg_dark_mode';

// --- 1. DARK MODE TOGGLE ---
function applyDarkMode(isDark) {
  document.documentElement.classList.toggle('dark', !!isDark);
  const icon = document.getElementById('dark-mode-icon');
  const label = document.getElementById('dark-mode-label');
  if (icon) {
    icon.setAttribute('data-lucide', isDark ? 'sun' : 'moon');
    if (typeof lucide !== 'undefined') lucide.createIcons();
  }
  if (label) label.textContent = isDark ? 'Light' : 'Dark';
}

function initDarkMode() {
  let saved = false;
  try { saved = localStorage.getItem(DARK_MODE_STORAGE_KEY) === '1'; } catch (e) {}
  applyDarkMode(saved);
  document.getElementById('dark-mode-toggle')?.addEventListener('click', () => {
    const next = !document.documentElement.classList.contains('dark');
    try { localStorage.setItem(DARK_MODE_STORAGE_KEY, next ? '1' : '0'); } catch (e) {}
    applyDarkMode(next);
  });
}

// --- 2. VERSIONED AUTO-REFRESH UPDATE BANNER (sw.js) ---
let _pendingSwWorker = null;
function showSwUpdateBanner(versionStr, worker) {
  _pendingSwWorker = worker || _pendingSwWorker;
  const banner = document.getElementById('sw-update-banner');
  const txt = document.getElementById('sw-update-text');
  if (!banner || !txt) return;
  const vLabel = versionStr ? `v${String(versionStr).replace(/^v/i, '')}` : `v${PORTAL_VERSION}`;
  txt.textContent = `Portal ${vLabel} is now available — Tap to Refresh`;
  banner.classList.remove('hidden');
}

function queryWorkerVersion(worker) {
  return new Promise(resolve => {
    if (!worker) return resolve('');
    try {
      const ch = new MessageChannel();
      const timer = setTimeout(() => resolve(''), 1200);
      ch.port1.onmessage = e => {
        clearTimeout(timer);
        resolve((e && e.data && e.data.version) || '');
      };
      worker.postMessage({ type: 'GET_VERSION' }, [ch.port2]);
    } catch (e) {
      resolve('');
    }
  });
}

function initSwUpdateBanner() {
  const btn = document.getElementById('sw-update-refresh-btn');
  if (btn) {
    btn.addEventListener('click', () => {
      if (_pendingSwWorker) {
        _pendingSwWorker.postMessage({ type: 'SKIP_WAITING' });
      } else {
        window.location.reload();
      }
    });
  }
  const dismissBtn = document.getElementById('sw-update-dismiss-btn');
  if (dismissBtn) {
    dismissBtn.addEventListener('click', () => {
      document.getElementById('sw-update-banner')?.classList.add('hidden');
    });
  }

  // Stamp current version badge in sidebar footer
  const verEl = document.getElementById('portal-version-badge');
  if (verEl) verEl.textContent = `Portal v${PORTAL_VERSION}`;

  if (!('serviceWorker' in navigator)) return;
  let refreshing = false;
  navigator.serviceWorker.addEventListener('controllerchange', () => {
    if (refreshing) return;
    refreshing = true;
    window.location.reload();
  });

  navigator.serviceWorker.register('./sw.js').then(reg => {
    if (reg.waiting) {
      queryWorkerVersion(reg.waiting).then(v => showSwUpdateBanner(v, reg.waiting));
    }
    reg.addEventListener('updatefound', () => {
      const nw = reg.installing;
      if (!nw) return;
      nw.addEventListener('statechange', () => {
        if (nw.state === 'installed' && navigator.serviceWorker.controller) {
          queryWorkerVersion(nw).then(v => showSwUpdateBanner(v, nw));
        }
      });
    });
    // Periodically check for updates every 15 minutes
    setInterval(() => { try { reg.update(); } catch (e) {} }, 15 * 60 * 1000);
  }).catch(() => {});
}

// --- 3. 4-GROUP COLLAPSIBLE ACCORDION SIDEBAR ---
const SIDEBAR_GROUP_MAP = {
  schools_staff: ['schools', 'staff', 'registry', 'datahealth', 'vacancy', 'accounts'],
  academics_training: ['students', 'psttraining'],
  cases_vault: ['generatecases', 'docvault', 'stileave'],
  circulars_utilities: ['datacollection', 'notifications', 'mepco', 'diary', 'reports', 'settings']
};

function setAccordionGroupOpen(groupKey, isOpen) {
  const menu = document.getElementById(`nav-group-menu-${groupKey}`);
  const chev = document.getElementById(`nav-group-chev-${groupKey}`);
  if (menu) menu.classList.toggle('hidden', !isOpen);
  if (chev) chev.classList.toggle('rotate-180', isOpen);
}

function toggleAccordionGroup(groupKey) {
  const menu = document.getElementById(`nav-group-menu-${groupKey}`);
  if (!menu) return;
  const willOpen = menu.classList.contains('hidden');
  Object.keys(SIDEBAR_GROUP_MAP).forEach(k => setAccordionGroupOpen(k, k === groupKey ? willOpen : false));
}

function syncAccordionSidebarForNav(nav) {
  if (session?.role === 'staff') return; // Teacher CNIC login stays flat
  let activeGroup = null;
  for (const [grp, navs] of Object.entries(SIDEBAR_GROUP_MAP)) {
    if (navs.includes(nav)) { activeGroup = grp; break; }
  }
  if (activeGroup) {
    Object.keys(SIDEBAR_GROUP_MAP).forEach(k => setAccordionGroupOpen(k, k === activeGroup));
  }
}

function initAccordionSidebar() {
  document.querySelectorAll('[data-nav-group-toggle]').forEach(btn => {
    btn.addEventListener('click', () => toggleAccordionGroup(btn.dataset.navGroupToggle));
  });
}

function updateAccordionGroupBadges() {
  if (!session || session.role === 'staff') return;
  // Circulars & Utilities badge = unread notices + pending data collections
  const dcBadge = document.getElementById('dc-nav-badge');
  const notifBadge = document.getElementById('notif-nav-badge');
  const dcCount = dcBadge && !dcBadge.classList.contains('hidden') ? (parseInt(dcBadge.textContent, 10) || 0) : 0;
  const notifCount = notifBadge && !notifBadge.classList.contains('hidden') ? (parseInt(notifBadge.textContent, 10) || 0) : 0;
  const utilTotal = dcCount + notifCount;
  const utilBadge = document.getElementById('nav-group-badge-circulars_utilities');
  if (utilBadge) {
    if (utilTotal > 0) {
      utilBadge.textContent = String(utilTotal).padStart(2, '0');
      utilBadge.classList.remove('hidden');
    } else {
      utilBadge.classList.add('hidden');
    }
  }

  // Cases & Vault badge = pending STI leaves + pending STI vault verification (for Head)
  let vaultPending = 0;
  if (session.role === 'school') {
    const pendingLeaves = (typeof getVisibleStiLeaves === 'function' ? getVisibleStiLeaves() : []).filter(l => l.status === 'Pending').length;
    const pendingDocs = (state.stiDocumentVault || []).filter(d => matchesActiveSchool(d) && d.verify_status === 'Pending').length;
    vaultPending = pendingLeaves + pendingDocs;
  }
  const cvBadge = document.getElementById('nav-group-badge-cases_vault');
  if (cvBadge) {
    if (vaultPending > 0) {
      cvBadge.textContent = String(vaultPending).padStart(2, '0');
      cvBadge.classList.remove('hidden');
    } else {
      cvBadge.classList.add('hidden');
    }
  }
}

// --- 4. 1-CLICK "PREVIEW AS SCHOOL HEAD" (DEO ONLY) ---
let _savedDeoSession = null;

function isDeoPreviewMode() {
  return !!(_savedDeoSession && session && session.is_deo_preview);
}

function updateDeoPreviewBanner() {
  const banner = document.getElementById('deo-preview-banner');
  const txt = document.getElementById('deo-preview-text');
  if (!banner || !txt) return;
  if (isDeoPreviewMode()) {
    const sch = getSchoolById(session.school_id);
    txt.textContent = `DEO Preview Mode: ${sch?.school_name || 'School'} (EMIS ${sch?.emis_code || session.emis_code || ''})`;
    banner.classList.remove('hidden');
  } else {
    banner.classList.add('hidden');
  }
}

function startDeoPreviewAsSchool(schoolId) {
  if (!session || (session.role !== 'deo' && !session.is_deo_preview)) {
    return toast('Preview as School Head is restricted to DEO (SE) Admin.', 'error');
  }
  const sch = getSchoolById(schoolId);
  if (!sch) return toast('School record not found.', 'error');
  if (!_savedDeoSession) {
    _savedDeoSession = Object.assign({}, session);
  }
  // Switch into school session WITHOUT recording Last Login!
  session = {
    role: 'school',
    school_id: sch.id,
    emis_code: String(sch.emis_code || '').trim(),
    label: `${sch.school_name} (${sch.emis_code})`,
    is_deo_preview: true
  };
  closeModal();
  updateDeoPreviewBanner();
  enterApp(true);
  navigateTo('dashboard');
  toast(`Viewing as ${sch.school_name} (EMIS ${sch.emis_code}) — Last Login untouched`, 'info');
}

function exitDeoPreviewMode() {
  if (!_savedDeoSession) return;
  session = Object.assign({}, _savedDeoSession);
  _savedDeoSession = null;
  updateDeoPreviewBanner();
  enterApp(true);
  navigateTo('schools');
  toast('Returned to DEO (SE) Admin view', 'success');
}

// --- 5. DEO-ONLY SCHOOL HEAD LAST LOGIN RECORDER ---
function detectDeviceTypeLabel() {
  const ua = navigator.userAgent || '';
  const isMob = /Android|iPhone|iPad|iPod|Mobile/i.test(ua);
  let browser = 'Browser';
  if (/Edg\//i.test(ua)) browser = 'Edge';
  else if (/Chrome\//i.test(ua)) browser = 'Chrome';
  else if (/Safari\//i.test(ua) && !/Chrome/i.test(ua)) browser = 'Safari';
  else if (/Firefox\//i.test(ua)) browser = 'Firefox';
  return `${isMob ? 'Mobile' : 'Desktop'} (${browser})`;
}

async function recordSchoolHeadLastLogin(schoolObj) {
  if (!schoolObj || !schoolObj.id || isDeoPreviewMode()) return;
  const nowIso = new Date().toISOString();
  const device = detectDeviceTypeLabel();
  const nextCount = (Number(schoolObj.login_count || 0) || 0) + 1;
  schoolObj.last_login_at = nowIso;
  schoolObj.last_login_device = device;
  schoolObj.login_count = nextCount;
  saveState();
  if (isLiveMode && sbClient) {
    try {
      await sbClient.from('schools').update({
        last_login_at: nowIso,
        last_login_device: device,
        login_count: nextCount
      }).eq('id', schoolObj.id);
    } catch (e) {
      // Silently ignore if Section 19 SQL hasn't been run yet
    }
  }
}

function formatPktDateTime(isoStr) {
  if (!isoStr) return 'Never logged in';
  const d = new Date(isoStr);
  if (isNaN(d.getTime())) return String(isoStr);
  try {
    return d.toLocaleString('en-GB', {
      timeZone: 'Asia/Karachi',
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      hour12: true
    }) + ' PKT';
  } catch (e) {
    return d.toLocaleString();
  }
}

// --- 6. STRICT PUNJAB SED FATHER'S NAME HELPER (NEVER W/O OR HUSBAND NAME) ---
function getFatherPrefix(gender) {
  const g = String(gender || 'Male').trim().toLowerCase();
  return g === 'female' ? 'D/O' : 'S/O';
}

function formatFatherRelation(gender, parentage) {
  const p = String(parentage || '').trim();
  if (!p || p === '-') return '';
  return `${getFatherPrefix(gender)} ${p}`;
}

// --- 7. AUTO-RETIREMENT AT AGE 60 & SERVICE STATUS HELPERS ---
function getTodayIsoPKT() {
  try {
    const parts = new Intl.DateTimeFormat('en-CA', {
      timeZone: 'Asia/Karachi',
      year: 'numeric',
      month: '2-digit',
      day: '2-digit'
    }).format(new Date());
    if (/^\d{4}-\d{2}-\d{2}$/.test(parts)) return parts;
  } catch (e) {}
  return new Date().toISOString().split('T')[0];
}

function getEffectiveRetirementDate(staffRec) {
  if (!staffRec) return '';
  if (staffRec.date_of_retirement) return parseDateToISO(staffRec.date_of_retirement);
  if (staffRec.dob) return calcRetirementDate(staffRec.dob);
  return '';
}

function isStaffAutoRetired(staffRec) {
  if (!staffRec) return false;
  const retIso = getEffectiveRetirementDate(staffRec);
  if (!retIso || !/^\d{4}-\d{2}-\d{2}$/.test(retIso)) return false;
  return getTodayIsoPKT() > retIso;
}

function isStaffInactiveOrRetired(staffRec) {
  if (!staffRec) return false;
  const st = String(staffRec.service_status || 'Active').trim();
  if (st && st !== 'Active') return true;
  return isStaffAutoRetired(staffRec);
}

function getStaffServiceStatusLabel(staffRec) {
  if (!staffRec) return 'Active';
  const st = String(staffRec.service_status || 'Active').trim();
  if (st && st !== 'Active') return st;
  if (isStaffAutoRetired(staffRec)) return 'Retired (Age 60)';
  return 'Active';
}

function getRetiredOrSeparatedStaff() {
  if (!Array.isArray(state.staff)) state.staff = [];
  const base = (!session || session.role === 'deo') ? state.staff : state.staff.filter(matchesActiveSchool);
  return base.filter(isStaffInactiveOrRetired);
}

// --- 8. AUTO-EXPIRY HELPERS (NOTICES & DATA COLLECTIONS) ---
function isDateExpired(dateStr) {
  if (!dateStr) return false;
  const iso = parseDateToISO(String(dateStr).split('T')[0]);
  if (!iso || !/^\d{4}-\d{2}-\d{2}$/.test(iso)) return false;
  return getTodayIsoPKT() > iso;
}
