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
  const btnLogout = $('btnLogout');
  const dashSummary = $('dashSummary');
  const createForm = $('createForm');
  const roomName = $('roomName');
  const roomCount = $('roomCount');
  const btnCreate = $('btnCreate');
  const createMsg = $('createMsg');
  const roomList = $('roomList');
  const emptyState = $('emptyState');
  const toastEl = $('adminToast');

  let token = '';
  try { token = sessionStorage.getItem(TOKEN_KEY) || ''; } catch (_) {}
  let rooms = [];
  let capacity = 2;
  let filter = 'all';
  let refreshTimer = null;
  let toastTimer = null;
  let lastRenderedKey = '';

  function esc(str) {
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }

  function toast(msg) {
    clearTimeout(toastTimer);
    toastEl.textContent = msg;
    toastEl.classList.add('is-visible');
    toastTimer = setTimeout(() => toastEl.classList.remove('is-visible'), 2600);
  }

  async function api(method, path, body) {
    const headers = {};
    if (body !== undefined) headers['Content-Type'] = 'application/json';
    if (token) headers.Authorization = 'Bearer ' + token;
    const res = await fetch(path, {
      method,
      headers,
      body: body !== undefined ? JSON.stringify(body) : undefined,
      cache: 'no-store'
    });
    let data = {};
    try { data = await res.json(); } catch (_) {}
    if (res.status === 401 && token) {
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
    token = '';
    try { sessionStorage.removeItem(TOKEN_KEY); } catch (_) {}
    clearInterval(refreshTimer);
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
      if (!document.hidden) loadRooms(true);
    }, 5000);
  }

  function roomLink(code) {
    return location.origin + '/?room=' + encodeURIComponent(code);
  }

  function timeLabel(ts) {
    if (!ts) return '';
    const d = new Date(ts);
    return d.toLocaleString('th-TH', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });
  }

  function render(force) {
    const fingerprint = filter + '|' + JSON.stringify(rooms);
    if (!force && fingerprint === lastRenderedKey) return;
    lastRenderedKey = fingerprint;

    const open = rooms.filter((r) => r.status === 'open').length;
    const seats = rooms.reduce((n, r) => n + r.capacity, 0);
    const filled = rooms.reduce((n, r) => n + r.filled, 0);
    dashSummary.textContent = rooms.length
      ? `${rooms.length} ห้อง • เปิดอยู่ ${open} ห้อง • กระทงลอยแล้ว ${filled}/${seats} ใบ`
      : 'ยังไม่มีห้อง';

    const visible = rooms.filter((r) => filter === 'all' || r.status === filter);
    emptyState.classList.toggle('is-hidden', visible.length > 0);
    emptyState.textContent = rooms.length
      ? 'ไม่มีห้องในหมวดนี้'
      : 'ยังไม่มีห้อง สร้างห้องแรกได้จากแบบฟอร์มด้านบน';

    roomList.innerHTML = visible.map((r) => {
      const slots = r.slots.map((s, i) => s
        ? `<div class="slot-chip is-filled"><span title="${esc(s.name)}">${i + 1}. ${esc(s.name)}</span>
             <button type="button" class="slot-clear" data-act="clear" data-code="${esc(r.code)}" data-slot="${i}" aria-label="ล้างกระทงช่องที่ ${i + 1}" title="ล้างช่องนี้">×</button></div>`
        : `<div class="slot-chip is-empty"><span>${i + 1}. ว่าง</span></div>`).join('');
      const layoutLabel = r.capacity === 4 ? '2 ต่อ 2' : '1 ต่อ 1';
      return `
        <article class="room-card ${r.status === 'closed' ? 'is-closed' : ''}">
          <div class="room-top">
            <div>
              <h3 class="room-name">${esc(r.name)}</h3>
              <p class="room-meta">${r.capacity} กระทง (${layoutLabel}) • สร้างเมื่อ ${esc(timeLabel(r.createdAt))}</p>
            </div>
            <span class="code-badge" title="รหัสห้อง">${esc(r.code)}</span>
          </div>
          <div class="badges">
            <span class="badge ${r.status === 'open' ? 'badge-open' : 'badge-closed'}">${r.status === 'open' ? 'เปิดรับ' : 'ปิดแล้ว'}</span>
            <span class="badge">ลอยแล้ว ${r.filled}/${r.capacity}</span>
          </div>
          <div class="slot-grid">${slots}</div>
          <div class="link-row">
            <input type="text" readonly value="${esc(roomLink(r.code))}" aria-label="ลิงก์ห้อง ${esc(r.name)}" />
            <button type="button" class="btn btn-sm" data-act="copy" data-code="${esc(r.code)}">คัดลอก</button>
          </div>
          <div class="room-actions">
            <a class="btn btn-sm" href="${esc(roomLink(r.code))}" target="_blank" rel="noopener">เปิดห้อง</a>
            <button type="button" class="btn btn-sm" data-act="rename" data-code="${esc(r.code)}">เปลี่ยนชื่อ</button>
            <button type="button" class="btn btn-sm" data-act="toggle" data-code="${esc(r.code)}">${r.status === 'open' ? 'ปิดห้อง' : 'เปิดห้อง'}</button>
            <button type="button" class="btn btn-sm btn-danger" data-act="reset" data-code="${esc(r.code)}">ล้างกระทงทั้งห้อง</button>
            <button type="button" class="btn btn-sm btn-danger" data-act="delete" data-code="${esc(r.code)}">ลบห้อง</button>
          </div>
        </article>`;
    }).join('');
  }

  async function loadRooms(silent) {
    try {
      const data = await api('GET', '/api/admin/rooms');
      rooms = data.rooms || [];
      render();
    } catch (err) {
      if (!silent && err.status !== 401) toast(err.message);
    }
  }

  loginForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    loginError.textContent = '';
    btnLogin.disabled = true;
    try {
      const data = await api('POST', '/api/admin/login', { user: loginUser.value.trim(), pass: loginPass.value });
      token = data.token;
      try { sessionStorage.setItem(TOKEN_KEY, token); } catch (_) {}
      loginPass.value = '';
      showDashboard();
    } catch (err) {
      loginError.textContent = err.message;
    } finally {
      btnLogin.disabled = false;
    }
  });

  btnLogout.addEventListener('click', async () => {
    try { await api('POST', '/api/admin/logout', {}); } catch (_) {}
    showLogin('');
  });

  document.querySelectorAll('.seg-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      capacity = Number(btn.dataset.capacity);
      document.querySelectorAll('.seg-btn').forEach((b) => {
        const on = b === btn;
        b.classList.toggle('active', on);
        b.setAttribute('aria-checked', String(on));
      });
    });
  });

  document.querySelectorAll('.filter-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      filter = btn.dataset.filter;
      document.querySelectorAll('.filter-btn').forEach((b) => {
        const on = b === btn;
        b.classList.toggle('active', on);
        b.setAttribute('aria-selected', String(on));
      });
      render(true);
    });
  });

  createForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    createMsg.textContent = '';
    createMsg.classList.remove('is-error');
    btnCreate.disabled = true;
    try {
      const count = Math.max(1, Math.min(10, Number(roomCount.value) || 1));
      const data = await api('POST', '/api/admin/rooms', {
        name: roomName.value.trim() || 'ห้องลอยกระทง',
        capacity,
        count
      });
      const codes = data.rooms.map((r) => r.code).join(', ');
      createMsg.textContent = `สร้างสำเร็จ ${data.rooms.length} ห้อง • รหัส: ${codes}`;
      roomName.value = '';
      roomCount.value = '1';
      await loadRooms(true);
    } catch (err) {
      createMsg.textContent = err.message;
      createMsg.classList.add('is-error');
    } finally {
      btnCreate.disabled = false;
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
    if (!btn) return;
    const code = btn.dataset.code;
    const room = rooms.find((r) => r.code === code);
    if (!room) return;
    const act = btn.dataset.act;

    try {
      const safeCode = encodeURIComponent(code);
      if (act === 'copy') {
        const ok = await copyText(roomLink(code));
        toast(ok ? 'คัดลอกลิงก์ห้องแล้ว ส่งให้ผู้เข้าร่วมได้เลย' : 'คัดลอกไม่สำเร็จ ลองเลือกลิงก์ด้วยตนเอง');
      } else if (act === 'rename') {
        const next = prompt('ชื่อห้องใหม่', room.name);
        if (next === null) return;
        if (!next.trim()) { toast('ชื่อห้องห้ามว่าง'); return; }
        await api('PATCH', '/api/admin/rooms/' + safeCode, { name: next.trim() });
        toast('เปลี่ยนชื่อห้องแล้ว');
        await loadRooms(true);
      } else if (act === 'toggle') {
        const nextStatus = room.status === 'open' ? 'closed' : 'open';
        await api('PATCH', '/api/admin/rooms/' + safeCode, { status: nextStatus });
        toast(nextStatus === 'open' ? 'เปิดห้องแล้ว' : 'ปิดห้องแล้ว ผู้ที่ยังไม่เข้าจะเข้าไม่ได้');
        await loadRooms(true);
      } else if (act === 'reset') {
        if (!confirm(`ล้างกระทงทั้งหมดในห้อง "${room.name}" ?\nกระทงและคำอธิษฐานของทุกคนในห้องจะหายไป`)) return;
        await api('POST', '/api/admin/rooms/' + safeCode + '/reset', {});
        toast('ล้างกระทงทั้งห้องแล้ว');
        await loadRooms(true);
      } else if (act === 'clear') {
        const slot = Number(btn.dataset.slot);
        const owner = room.slots[slot] ? room.slots[slot].name : '';
        if (!confirm(`ล้างกระทงของ "${owner}" ออกจากช่องที่ ${slot + 1} ?`)) return;
        await api('POST', '/api/admin/rooms/' + safeCode + '/slots/' + slot + '/clear', {});
        toast('ล้างช่องแล้ว');
        await loadRooms(true);
      } else if (act === 'delete') {
        if (!confirm(`ลบห้อง "${room.name}" (${code}) ถาวร ?`)) return;
        await api('DELETE', '/api/admin/rooms/' + safeCode);
        toast('ลบห้องแล้ว');
        await loadRooms(true);
      }
    } catch (err) {
      toast(err.message);
    }
  });

  if (token) {
    api('GET', '/api/admin/rooms')
      .then((data) => { rooms = data.rooms || []; showDashboard(true); })
      .catch(() => showLogin(''));
  } else {
    showLogin('');
  }
})();
