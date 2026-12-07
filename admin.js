(function () {
  const TOKEN_KEY = 'loy_admin_token';

  const $ = (id) => document.getElementById(id);
  const loginView = $('loginView');
  const dashView = $('dashView');
  const loginForm = $('loginForm');
  const loginUser = $('loginUser');
  const loginPass = $('loginPass');
  const loginError = $('loginError');
  const btnLogin = $('btnLogin');
  const btnRefresh = $('btnRefresh');
  const btnLogout = $('btnLogout');
  const dashSummary = $('dashSummary');
  const kpiTotalRooms = $('kpiTotalRooms');
  const kpiOpenRooms = $('kpiOpenRooms');
  const kpiClosedRooms = $('kpiClosedRooms');
  const kpiActiveKrathongs = $('kpiActiveKrathongs');
  const kpiCapacitySub = $('kpiCapacitySub');
  const createForm = $('createForm');
  const roomName = $('roomName');
  const roomCount = $('roomCount');
  const btnCreate = $('btnCreate');
  const createMsg = $('createMsg');
  const listCount = $('listCount');
  const roomSearch = $('roomSearch');
  const btnClearSearch = $('btnClearSearch');
  const roomList = $('roomList');
  const emptyState = $('emptyState');
  const emptyStateText = $('emptyStateText');
  const btnResetFilters = $('btnResetFilters');
  const toastEl = $('adminToast');

  let token = '';
  try { token = sessionStorage.getItem(TOKEN_KEY) || ''; } catch (_) {}
  let rooms = [];
  let capacity = 2;
  let statusFilter = 'all';
  let capFilter = 'all';
  let searchQuery = '';
  let refreshTimer = null;
  let toastTimer = null;
  let lastRenderedKey = '';
  let isLoggingIn = false;
  let isLoggingOut = false;
  let isCreating = false;
  let isRefreshing = false;
  const inFlightActions = new Set();

  function esc(str) {
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }

  function safeInt(val) {
    const n = Number(val);
    return Number.isFinite(n) && n >= 0 ? Math.floor(n) : 0;
  }

  function toast(msg, isError) {
    clearTimeout(toastTimer);
    toastEl.textContent = msg;
    toastEl.classList.toggle('is-error', Boolean(isError));
    toastEl.classList.add('is-visible');
    toastTimer = setTimeout(() => toastEl.classList.remove('is-visible'), 2800);
  }

  function setButtonLoading(btn, loading, loadingText) {
    if (!btn) return;
    if (loading) {
      if (btn.dataset.origText === undefined) {
        btn.dataset.origText = btn.textContent;
      }
      btn.disabled = true;
      btn.classList.add('is-loading');
      btn.setAttribute('aria-busy', 'true');
      if (loadingText) btn.textContent = loadingText;
    } else {
      btn.disabled = false;
      btn.classList.remove('is-loading');
      btn.removeAttribute('aria-busy');
      if (btn.dataset.origText !== undefined) {
        btn.textContent = btn.dataset.origText;
        delete btn.dataset.origText;
      }
    }
  }

  function clearStoredToken() {
    token = '';
    try { sessionStorage.removeItem(TOKEN_KEY); } catch (_) {}
  }

  async function api(method, path, body) {
    const headers = {};
    if (body !== undefined) headers['Content-Type'] = 'application/json';
    if (token) headers.Authorization = 'Bearer ' + token;
    let res;
    try {
      res = await fetch(path, {
        method,
        headers,
        body: body !== undefined ? JSON.stringify(body) : undefined,
        cache: 'no-store'
      });
    } catch (_) {
      const err = new Error('ไม่สามารถเชื่อมต่อเซิร์ฟเวอร์ได้ กรุณาลองใหม่');
      err.status = 0;
      throw err;
    }
    let data = {};
    try { data = await res.json(); } catch (_) {}
    if (res.status === 401 && path !== '/api/admin/login') {
      showLogin('เซสชันหมดอายุ กรุณาเข้าสู่ระบบอีกครั้ง');
    }
    if (!res.ok) {
      const err = new Error(data.error || 'เกิดข้อผิดพลาด (' + res.status + ')');
      err.status = res.status;
      throw err;
    }
    return data;
  }

  function showLogin(message) {
    clearStoredToken();
    clearInterval(refreshTimer);
    refreshTimer = null;
    rooms = [];
    inFlightActions.clear();
    lastRenderedKey = '';
    roomList.innerHTML = '';
    createMsg.textContent = '';
    createMsg.classList.remove('is-error');
    kpiTotalRooms.textContent = '0';
    kpiOpenRooms.textContent = '0';
    kpiClosedRooms.textContent = '0';
    kpiActiveKrathongs.textContent = '0';
    kpiCapacitySub.textContent = 'จากทั้งหมด 0 ช่อง';
    dashView.classList.add('is-hidden');
    loginView.classList.remove('is-hidden');
    loginError.textContent = message || '';
    loginPass.value = '';
    (loginUser.value ? loginPass : loginUser).focus();
  }

  function showDashboard(skipInitialLoad) {
    loginView.classList.add('is-hidden');
    dashView.classList.remove('is-hidden');
    if (skipInitialLoad) {
      render(true);
    } else {
      loadRooms();
    }
    clearInterval(refreshTimer);
    refreshTimer = setInterval(() => {
      if (!document.hidden && inFlightActions.size === 0 && !isCreating && !isLoggingOut) {
        loadRooms(true);
      }
    }, 5000);
  }

  function roomLink(code) {
    return location.origin + '/?room=' + encodeURIComponent(String(code || ''));
  }

  function timeLabel(ts) {
    if (!ts) return '';
    const d = new Date(ts);
    if (Number.isNaN(d.getTime())) return '';
    return d.toLocaleString('th-TH', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });
  }

  function hasActiveFilters() {
    return statusFilter !== 'all' || capFilter !== 'all' || searchQuery.trim().length > 0;
  }

  function getFilteredRooms() {
    const q = searchQuery.trim().toLowerCase();
    return rooms.filter((r) => {
      if (statusFilter !== 'all' && r.status !== statusFilter) return false;
      if (capFilter !== 'all' && safeInt(r.capacity) !== Number(capFilter)) return false;
      if (q) {
        const nameMatch = String(r.name || '').toLowerCase().includes(q);
        const codeMatch = String(r.code || '').toLowerCase().includes(q);
        if (!nameMatch && !codeMatch) return false;
      }
      return true;
    });
  }

  function updateKpis() {
    const total = rooms.length;
    const open = rooms.filter((r) => r.status === 'open').length;
    const closed = total - open;
    const seats = rooms.reduce((n, r) => n + safeInt(r.capacity), 0);
    const filled = rooms.reduce((n, r) => n + safeInt(r.filled), 0);

    kpiTotalRooms.textContent = String(total);
    kpiOpenRooms.textContent = String(open);
    kpiClosedRooms.textContent = String(closed);
    kpiActiveKrathongs.textContent = String(filled);
    kpiCapacitySub.textContent = `จากทั้งหมด ${seats} ช่อง`;

    const nowLabel = new Date().toLocaleTimeString('th-TH', { hour: '2-digit', minute: '2-digit' });
    dashSummary.textContent = total
      ? `อัปเดตล่าสุด ${nowLabel} น. • เปิดรับ ${open}/${total} ห้อง`
      : 'ยังไม่มีห้องในระบบ • สร้างห้องแรกได้ทันที';
  }

  function render(force) {
    const pendingKey = Array.from(inFlightActions).sort().join(',');
    const fingerprint = [statusFilter, capFilter, searchQuery.trim().toLowerCase(), pendingKey, JSON.stringify(rooms)].join('|');
    if (!force && fingerprint === lastRenderedKey) return;
    lastRenderedKey = fingerprint;

    updateKpis();

    const visible = getFilteredRooms();
    const filtered = hasActiveFilters();

    listCount.textContent = filtered
      ? `แสดง ${visible.length} จาก ${rooms.length} ห้อง`
      : `${rooms.length} ห้อง`;

    emptyState.classList.toggle('is-hidden', visible.length > 0);
    btnResetFilters.classList.toggle('is-hidden', !(rooms.length > 0 && filtered && visible.length === 0));
    emptyStateText.textContent = rooms.length
      ? 'ไม่พบห้องที่ตรงกับเงื่อนไขการค้นหาหรือตัวกรอง'
      : 'ยังไม่มีห้อง สร้างห้องแรกได้จากแบบฟอร์มด้านบน';

    roomList.innerHTML = visible.map((r) => {
      const code = String(r.code || '');
      const cap = safeInt(r.capacity) || 2;
      const filled = safeInt(r.filled);
      const rawSlots = Array.isArray(r.slots) ? r.slots : [];
      const slots = rawSlots.map((s, i) => {
        if (!s) {
          return `<div class="slot-chip is-empty"><span>${i + 1}. ว่าง</span></div>`;
        }
        const clearBusy = inFlightActions.has(code + ':clear:' + i);
        const authorName = String(s.name || 'เพื่อน');
        return `<div class="slot-chip is-filled"><span title="${esc(authorName)}">${i + 1}. ${esc(authorName)}</span>
             <button type="button" class="slot-clear${clearBusy ? ' is-loading' : ''}" data-act="clear" data-code="${esc(code)}" data-slot="${i}" aria-label="ล้างกระทงช่องที่ ${i + 1}" title="ล้างช่องนี้"${clearBusy ? ' disabled aria-busy="true"' : ''}>×</button></div>`;
      }).join('');

      const layoutLabel = cap === 4 ? '2 ต่อ 2' : '1 ต่อ 1';
      const inviteUrl = roomLink(code);
      const isClosed = r.status === 'closed';
      const renameBusy = inFlightActions.has(code + ':rename');
      const toggleBusy = inFlightActions.has(code + ':toggle');
      const resetBusy = inFlightActions.has(code + ':reset');
      const deleteBusy = inFlightActions.has(code + ':delete');

      return `
        <article class="room-card${isClosed ? ' is-closed' : ''}">
          <div class="room-top">
            <div>
              <h3 class="room-name">${esc(r.name)}</h3>
              <p class="room-meta">${cap} กระทง (${layoutLabel}) • สร้างเมื่อ ${esc(timeLabel(r.createdAt))}</p>
            </div>
            <div class="code-cluster">
              <span class="code-badge" title="รหัสห้อง">${esc(code)}</span>
              <button type="button" class="btn btn-code-copy" data-act="copy-code" data-code="${esc(code)}" aria-label="คัดลอกรหัสห้อง ${esc(code)}">คัดลอกรหัส</button>
            </div>
          </div>
          <div class="badges">
            <span class="badge ${isClosed ? 'badge-closed' : 'badge-open'}">${isClosed ? 'ปิดแล้ว' : 'เปิดรับ'}</span>
            <span class="badge">ลอยแล้ว ${filled}/${cap}</span>
          </div>
          <div class="slot-grid">${slots}</div>
          <div class="link-row">
            <input type="text" readonly value="${esc(inviteUrl)}" aria-label="ลิงก์เชิญห้อง ${esc(r.name)}" />
            <button type="button" class="btn btn-sm btn-gold-soft" data-act="copy-link" data-code="${esc(code)}">คัดลอกลิงก์</button>
          </div>
          <div class="room-actions">
            <a class="btn btn-sm" href="${esc(inviteUrl)}" target="_blank" rel="noopener noreferrer">เปิดห้อง</a>
            <button type="button" class="btn btn-sm${renameBusy ? ' is-loading' : ''}" data-act="rename" data-code="${esc(code)}"${renameBusy ? ' disabled aria-busy="true"' : ''}>${renameBusy ? 'กำลังบันทึก...' : 'เปลี่ยนชื่อ'}</button>
            <button type="button" class="btn btn-sm${toggleBusy ? ' is-loading' : ''}" data-act="toggle" data-code="${esc(code)}"${toggleBusy ? ' disabled aria-busy="true"' : ''}>${toggleBusy ? 'กำลังอัปเดต...' : (isClosed ? 'เปิดห้อง' : 'ปิดห้อง')}</button>
            <button type="button" class="btn btn-sm btn-danger${resetBusy ? ' is-loading' : ''}" data-act="reset" data-code="${esc(code)}"${resetBusy ? ' disabled aria-busy="true"' : ''}>${resetBusy ? 'กำลังล้าง...' : 'ล้างกระทงทั้งห้อง'}</button>
            <button type="button" class="btn btn-sm btn-danger${deleteBusy ? ' is-loading' : ''}" data-act="delete" data-code="${esc(code)}"${deleteBusy ? ' disabled aria-busy="true"' : ''}>${deleteBusy ? 'กำลังลบ...' : 'ลบห้อง'}</button>
          </div>
        </article>`;
    }).join('');
  }

  async function loadRooms(silent) {
    try {
      const data = await api('GET', '/api/admin/rooms');
      rooms = Array.isArray(data.rooms) ? data.rooms : [];
      render();
    } catch (err) {
      if (!silent && err.status !== 401) toast(err.message, true);
    }
  }

  loginForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (isLoggingIn) return;
    isLoggingIn = true;
    loginError.textContent = '';
    setButtonLoading(btnLogin, true, 'กำลังเข้าสู่ระบบ...');
    try {
      const data = await api('POST', '/api/admin/login', { user: loginUser.value.trim(), pass: loginPass.value });
      token = data.token || '';
      try { sessionStorage.setItem(TOKEN_KEY, token); } catch (_) {}
      loginPass.value = '';
      showDashboard();
    } catch (err) {
      loginError.textContent = err.message;
    } finally {
      setButtonLoading(btnLogin, false);
      isLoggingIn = false;
    }
  });

  btnRefresh.addEventListener('click', async () => {
    if (isRefreshing) return;
    isRefreshing = true;
    setButtonLoading(btnRefresh, true, 'กำลังโหลด...');
    try {
      await loadRooms(false);
      toast('อัปเดตรายการห้องแล้ว');
    } finally {
      setButtonLoading(btnRefresh, false);
      isRefreshing = false;
    }
  });

  btnLogout.addEventListener('click', async () => {
    if (isLoggingOut) return;
    isLoggingOut = true;
    setButtonLoading(btnLogout, true, 'กำลังออก...');
    try {
      await api('POST', '/api/admin/logout', {});
    } catch (_) {
    } finally {
      setButtonLoading(btnLogout, false);
      isLoggingOut = false;
      showLogin('');
    }
  });

  document.querySelectorAll('.seg-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      capacity = Number(btn.dataset.capacity) === 4 ? 4 : 2;
      document.querySelectorAll('.seg-btn').forEach((b) => {
        const on = b === btn;
        b.classList.toggle('active', on);
        b.setAttribute('aria-checked', String(on));
      });
    });
  });

  document.querySelectorAll('.filter-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      statusFilter = btn.dataset.filter || 'all';
      document.querySelectorAll('.filter-btn').forEach((b) => {
        const on = b === btn;
        b.classList.toggle('active', on);
        b.setAttribute('aria-pressed', String(on));
      });
      render(true);
    });
  });

  document.querySelectorAll('.cap-filter-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      capFilter = btn.dataset.capFilter || 'all';
      document.querySelectorAll('.cap-filter-btn').forEach((b) => {
        const on = b === btn;
        b.classList.toggle('active', on);
        b.setAttribute('aria-pressed', String(on));
      });
      render(true);
    });
  });

  roomSearch.addEventListener('input', () => {
    searchQuery = roomSearch.value;
    btnClearSearch.classList.toggle('is-hidden', searchQuery.length === 0);
    render(true);
  });

  btnClearSearch.addEventListener('click', () => {
    searchQuery = '';
    roomSearch.value = '';
    btnClearSearch.classList.add('is-hidden');
    roomSearch.focus();
    render(true);
  });

  btnResetFilters.addEventListener('click', () => {
    statusFilter = 'all';
    capFilter = 'all';
    searchQuery = '';
    roomSearch.value = '';
    btnClearSearch.classList.add('is-hidden');
    document.querySelectorAll('.filter-btn').forEach((b) => {
      const on = b.dataset.filter === 'all';
      b.classList.toggle('active', on);
      b.setAttribute('aria-pressed', String(on));
    });
    document.querySelectorAll('.cap-filter-btn').forEach((b) => {
      const on = b.dataset.capFilter === 'all';
      b.classList.toggle('active', on);
      b.setAttribute('aria-pressed', String(on));
    });
    render(true);
  });

  createForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (isCreating) return;
    isCreating = true;
    createMsg.textContent = '';
    createMsg.classList.remove('is-error');
    setButtonLoading(btnCreate, true, 'กำลังสร้าง...');
    try {
      const count = Math.max(1, Math.min(10, Number(roomCount.value) || 1));
      const data = await api('POST', '/api/admin/rooms', {
        name: roomName.value.trim() || 'ห้องลอยกระทง',
        capacity,
        count
      });
      const created = Array.isArray(data.rooms) ? data.rooms : [];
      const codes = created.map((r) => r.code).join(', ');
      createMsg.textContent = `สร้างสำเร็จ ${created.length} ห้อง • รหัส: ${codes}`;
      roomName.value = '';
      roomCount.value = '1';
      toast(`สร้างห้องใหม่แล้ว (${created.length} ห้อง)`);
      await loadRooms(true);
    } catch (err) {
      if (err.status !== 401) {
        createMsg.textContent = err.message;
        createMsg.classList.add('is-error');
      }
    } finally {
      setButtonLoading(btnCreate, false);
      isCreating = false;
    }
  });

  async function copyText(text) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      try { await navigator.clipboard.writeText(text); return true; } catch (_) {}
    }
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    let ok = false;
    try { ok = document.execCommand('copy'); } catch (_) {}
    ta.remove();
    return ok;
  }

  roomList.addEventListener('click', async (e) => {
    const btn = e.target.closest('[data-act]');
    if (!btn || btn.disabled) return;
    const code = btn.dataset.code;
    const room = rooms.find((r) => r.code === code);
    if (!room) return;
    const act = btn.dataset.act;

    if (act === 'copy-link' || act === 'copy') {
      const ok = await copyText(roomLink(code));
      toast(ok ? `คัดลอกลิงก์เชิญห้อง ${code} แล้ว` : 'คัดลอกไม่สำเร็จ ลองเลือกลิงก์ด้วยตนเอง', !ok);
      return;
    }

    if (act === 'copy-code') {
      const ok = await copyText(code);
      toast(ok ? `คัดลอกรหัสห้อง ${code} แล้ว` : 'คัดลอกรหัสไม่สำเร็จ', !ok);
      return;
    }

    const slot = act === 'clear' ? Number(btn.dataset.slot) : null;
    const actionKey = act === 'clear' ? `${code}:clear:${slot}` : `${code}:${act}`;
    if (inFlightActions.has(actionKey)) return;

    let payload = null;
    if (act === 'rename') {
      const next = prompt('ชื่อห้องใหม่', room.name);
      if (next === null) return;
      if (!next.trim()) { toast('ชื่อห้องห้ามว่าง', true); return; }
      payload = { name: next.trim() };
    } else if (act === 'toggle') {
      payload = { status: room.status === 'open' ? 'closed' : 'open' };
    } else if (act === 'reset') {
      if (!confirm(`ล้างกระทงทั้งหมดในห้อง "${room.name}" ?\nกระทงและคำอธิษฐานของทุกคนในห้องจะหายไป`)) return;
    } else if (act === 'clear') {
      if (!Number.isInteger(slot) || slot < 0) return;
      const owner = room.slots && room.slots[slot] ? room.slots[slot].name : '';
      if (!confirm(`ล้างกระทงของ "${owner}" ออกจากช่องที่ ${slot + 1} ?`)) return;
    } else if (act === 'delete') {
      if (!confirm(`ลบห้อง "${room.name}" (${code}) ถาวร ?`)) return;
    } else {
      return;
    }

    inFlightActions.add(actionKey);
    render(true);

    try {
      const safeCode = encodeURIComponent(code);
      if (act === 'rename') {
        await api('PATCH', '/api/admin/rooms/' + safeCode, payload);
        toast('เปลี่ยนชื่อห้องแล้ว');
      } else if (act === 'toggle') {
        await api('PATCH', '/api/admin/rooms/' + safeCode, payload);
        toast(payload.status === 'open' ? 'เปิดห้องแล้ว' : 'ปิดห้องแล้ว ผู้ที่ยังไม่เข้าจะเข้าไม่ได้');
      } else if (act === 'reset') {
        await api('POST', '/api/admin/rooms/' + safeCode + '/reset', {});
        toast('ล้างกระทงทั้งห้องแล้ว');
      } else if (act === 'clear') {
        await api('POST', '/api/admin/rooms/' + safeCode + '/slots/' + slot + '/clear', {});
        toast('ล้างช่องแล้ว');
      } else if (act === 'delete') {
        await api('DELETE', '/api/admin/rooms/' + safeCode);
        toast('ลบห้องแล้ว');
      }
      await loadRooms(true);
    } catch (err) {
      if (err.status !== 401) toast(err.message, true);
    } finally {
      inFlightActions.delete(actionKey);
      render(true);
    }
  });

  if (token) {
    api('GET', '/api/admin/rooms')
      .then((data) => { rooms = Array.isArray(data.rooms) ? data.rooms : []; showDashboard(true); })
      .catch((err) => {
        if (!err || err.status !== 401) showLogin('');
      });
  } else {
    showLogin('');
  }
})();
