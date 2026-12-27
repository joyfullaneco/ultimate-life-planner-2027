/* =========================================================
   PETAL 2027 — Full Interactive Engine (10 Areas / 58 Pages)
   ========================================================= */
(() => {
  const IS_DEMO = Boolean(window.PETAL_DEMO);
  const STORAGE_KEY = IS_DEMO ? 'petal_2027_demo_v1' : 'petal_2027_state_v1';

  const uid = () => 'id_' + Math.random().toString(36).slice(2, 9);
  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, m => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[m]));

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && parsed.settings && parsed.today && parsed.home) return parsed;
      }
    } catch (_) {}
    return window.petalDefaultData();
  }

  let state = loadState();
  let currentArea = 'today';
  let currentPage = 'my-day';
  let visionFilter = 'All';
  let mealsSubTab = 'week';
  let selectedCalDay = '2027-01-18';
  let affirmIdx = 0;
  let pinUnlocked = false;
  let pinBuffer = '';

  // Focus Timer state
  let timerSecs = 25 * 60;
  let timerMode = 25;
  let timerRunning = false;
  let timerInterval = null;

  // Breathing state
  let breathRunning = false;
  let breathInterval = null;
  let breathStep = 0;

  function saveState() {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); } catch (_) {}
  }

  function fmtMoney(n) {
    const cur = state.settings.currency || '$';
    const num = Number(n || 0);
    return cur + num.toLocaleString('en-US', { maximumFractionDigits: 0 });
  }

  function daysUntil(dateStr) {
    const target = new Date(dateStr + 'T00:00:00');
    const base = new Date('2027-01-12T00:00:00');
    const now = new Date();
    const ref = now.getFullYear() >= 2027 ? now : base;
    const diff = Math.ceil((target - ref) / 86400000);
    return Math.max(0, diff);
  }

  function toast(msg) {
    const el = document.getElementById('toast');
    el.textContent = msg;
    el.classList.remove('hidden');
    clearTimeout(toast._t);
    toast._t = setTimeout(() => el.classList.add('hidden'), 2400);
  }

  function applyTheme(themeId) {
    state.settings.theme = themeId;
    document.documentElement.setAttribute('data-theme', themeId);
    saveState();
  }

  function getAreaObj(id) {
    return window.PETAL_AREAS.find(a => a.id === id) || window.PETAL_AREAS[0];
  }

  function isLockedInDemo(areaId) {
    if (!IS_DEMO) return false;
    const a = getAreaObj(areaId);
    return !a.demoOpen;
  }

  function openModal(title, html) {
    document.getElementById('modalTitle').textContent = title;
    document.getElementById('modalBody').innerHTML = html;
    document.getElementById('modalBackdrop').classList.remove('hidden');
  }

  function closeModal() {
    document.getElementById('modalBackdrop').classList.add('hidden');
  }

  function showDemoLockModal(areaObj) {
    openModal('Full Version Feature ✨', `
      <p style="margin-top:0;color:var(--ink-soft);">You are exploring the <strong>Free Interactive Preview</strong> of Petal 2027. The <strong>${esc(areaObj.name)}</strong> area (${areaObj.pages.length} interactive pages) is unlocked in the full lifetime version.</p>
      <div class="card tint" style="margin:14px 0;">
        <div style="font-weight:700;margin-bottom:6px;">Included in Full Petal 2027:</div>
        <div style="font-size:13px;color:var(--ink-soft);line-height:1.65;">
          • All <strong>10 Life Areas &amp; 58 Interactive Pages</strong><br/>
          • 6 Non-Blue Aesthetic Themes (including Midnight Plum Dark Mode)<br/>
          • 100% Private &amp; Offline PWA for Phone, iPad &amp; Laptop<br/>
          • Device Sync Code + JSON Backup + Local PIN Password Vault
        </div>
      </div>
      <div style="display:flex;justify-content:flex-end;">
        <button class="btn primary" onclick="window.__petalCloseModal()">Keep Exploring Preview</button>
      </div>
    `);
  }

  window.__petalCloseModal = closeModal;

  function renderNav() {
    const desk = document.getElementById('desktopNav');
    const mob = document.getElementById('mobileNav');
    const pillsHtml = window.PETAL_AREAS.map(a => {
      const active = a.id === currentArea ? 'active' : '';
      const locked = isLockedInDemo(a.id) ? '<span class="lock-tag">🔒</span>' : '';
      return `<button class="area-pill ${active}" data-area="${a.id}" type="button"><span class="pill-ico">${a.icon}</span><span>${a.name}</span>${locked}</button>`;
    }).join('');
    desk.innerHTML = pillsHtml;
    mob.innerHTML = pillsHtml;

    document.querySelectorAll('[data-area]').forEach(btn => {
      btn.addEventListener('click', () => {
        const areaId = btn.dataset.area;
        const areaObj = getAreaObj(areaId);
        if (isLockedInDemo(areaId)) {
          showDemoLockModal(areaObj);
          return;
        }
        currentArea = areaId;
        currentPage = areaObj.pages[0].id;
        window.scrollTo(0, 0);
        renderAll();
      });
    });
  }

  function renderHeaderAndSubtabs() {
    const areaObj = getAreaObj(currentArea);
    document.getElementById('areaKicker').textContent = `${areaObj.num} / 10 AREAS · ${areaObj.pages.length} PAGES`;
    const hour = new Date().getHours();
    const greet = hour < 12 ? 'Good morning' : hour < 18 ? 'Good afternoon' : 'Good evening';
    if (currentArea === 'today' && currentPage === 'my-day') {
      document.getElementById('areaHeading').innerHTML = `${greet}, <em>${esc(state.settings.name)}</em>`;
    } else {
      document.getElementById('areaHeading').innerHTML = `${esc(areaObj.name)} <em>· ${esc(areaObj.pages.find(p => p.id === currentPage)?.name || '')}</em>`;
    }

    const doneHabits = state.health.habits.filter(h => h.days[4]).length;
    document.getElementById('areaMetaPills').innerHTML = `
      <span class="meta-pill sage">❀ ${doneHabits}/${state.health.habits.length} habits</span>
      <span class="meta-pill gold">✦ Word: ${esc(state.settings.wordOfYear)}</span>
      <span class="meta-pill">100% Offline &amp; Private</span>
    `;

    const sub = document.getElementById('subtabsBar');
    sub.innerHTML = areaObj.pages.map(p => `
      <button class="subtab ${p.id === currentPage ? 'active' : ''}" data-page="${p.id}" role="tab" type="button">${esc(p.name)}</button>
    `).join('');
    sub.querySelectorAll('[data-page]').forEach(btn => {
      btn.addEventListener('click', () => {
        currentPage = btn.dataset.page;
        window.scrollTo(0, 0);
        renderAll();
      });
    });
  }

  /* =========================================================
     PAGE RENDERERS (ALL 58 PAGES)
     ========================================================= */
  function renderWorkspace() {
    const ws = document.getElementById('workspace');
    const key = currentArea + ':' + currentPage;

    switch (key) {
      /* ---------- 01 TODAY (2) ---------- */
      case 'today:my-day': {
        const cds = state.plan.countdowns.slice(0, 3);
        const moods = ['Radiant ✨', 'Calm 🌿', 'Cozy ☕', 'Tender 🌸', 'Fired Up 🔥'];
        ws.innerHTML = `
          <div class="countdown-strip">
            ${cds.map((c, i) => `
              <div class="cd-card ${c.style || 'c' + ((i%3)+1)}">
                <div style="display:flex;justify-content:space-between;align-items:center;">
                  <span style="font-size:11px;font-weight:700;letter-spacing:.1em;text-transform:uppercase;opacity:.9;">LOOKING FORWARD TO</span>
                  <span style="font-size:20px;">${c.emoji || '🌸'}</span>
                </div>
                <div class="cd-days">${daysUntil(c.date)}<span>days</span></div>
                <div>
                  <div class="cd-title">${esc(c.title)}</div>
                  <div class="cd-date">${esc(c.date)}</div>
                </div>
              </div>
            `).join('')}
          </div>

          <div class="grid-today">
            <div class="card">
              <div class="card-head">
                <div><h3 class="card-title">The Big Three</h3><p class="card-sub">Your three gentle non-negotiables today</p></div>
                <span class="badge">${state.today.bigThree.filter(x=>x.done).length}/${state.today.bigThree.length}</span>
              </div>
              <div class="check-list">
                ${state.today.bigThree.map(item => `
                  <div class="check-item ${item.done ? 'done' : ''}">
                    <button class="check-circle ${item.done ? 'checked' : ''}" data-toggle-big3="${item.id}" type="button">✓</button>
                    <span class="check-text">${esc(item.text)}</span>
                  </div>
                `).join('')}
              </div>
              <form class="inline-form" id="addBig3Form">
                <input class="input" name="txt" placeholder="Add a priority..." required />
                <button class="btn primary sm" type="submit">Add</button>
              </form>

              <div class="card-head" style="margin-top:20px;">
                <div><h3 class="card-title">Today's To-Dos</h3></div>
                <span class="badge sage">${state.today.todos.filter(x=>x.done).length} done</span>
              </div>
              <div class="check-list">
                ${state.today.todos.map(item => `
                  <div class="check-item ${item.done ? 'done' : ''}">
                    <button class="check-circle ${item.done ? 'checked' : ''}" data-toggle-todo="${item.id}" type="button">✓</button>
                    <span class="check-text">${esc(item.text)}</span>
                    <button class="btn ghost sm" data-del-todo="${item.id}" type="button">✕</button>
                  </div>
                `).join('')}
              </div>
              <form class="inline-form" id="addTodoForm">
                <input class="input" name="txt" placeholder="Add a gentle to-do..." required />
                <button class="btn sm" type="submit">+</button>
              </form>
            </div>

            <div class="card">
              <div class="card-head">
                <div><h3 class="card-title">Day Plan</h3><p class="card-sub">Unrushed rhythm for today</p></div>
                <span class="badge gold">Timeline</span>
              </div>
              <div class="check-list">
                ${state.today.dayPlan.map(item => `
                  <div class="check-item ${item.done ? 'done' : ''}">
                    <button class="check-circle ${item.done ? 'checked' : ''}" data-toggle-dp="${item.id}" type="button">✓</button>
                    <span class="badge neutral">${esc(item.time)}</span>
                    <span class="check-text">${esc(item.text)}</span>
                  </div>
                `).join('')}
              </div>
              <form class="inline-form" id="addDpForm">
                <input class="input" name="time" placeholder="16:30" style="max-width:78px;" required />
                <input class="input" name="txt" placeholder="Schedule a block..." required />
                <button class="btn primary sm" type="submit">+</button>
              </form>
            </div>

            <div style="display:flex;flex-direction:column;gap:16px;">
              <div class="card tint">
                <div class="card-head">
                  <div><h3 class="card-title">Tiny Habits</h3><p class="card-sub">Tap to tick today</p></div>
                  <span class="badge sage">${state.health.habits.filter(h=>h.days[4]).length}/${state.health.habits.length}</span>
                </div>
                <div class="check-list">
                  ${state.health.habits.map(h => `
                    <div class="check-item ${h.days[4] ? 'done' : ''}">
                      <button class="check-circle ${h.days[4] ? 'checked' : ''}" data-quick-habit="${h.id}" type="button">✓</button>
                      <span class="check-text">${esc(h.name)}</span>
                    </div>
                  `).join('')}
                </div>
              </div>

              <div class="card">
                <div class="card-head">
                  <div><h3 class="card-title">Hydration</h3><p class="card-sub">8 glasses goal</p></div>
                  <span class="badge sage">${state.today.water}/8</span>
                </div>
                <div class="water-row">
                  ${Array.from({length:8}, (_, i) => `
                    <button class="water-drop ${i < state.today.water ? 'filled' : ''}" data-water="${i+1}" type="button" aria-label="Glass ${i+1}"><svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 2.5C12 2.5 5 10.4 5 15a7 7 0 0 0 14 0c0-4.6-7-12.5-7-12.5z"/></svg></button>
                  `).join('')}
                </div>

                <div class="card-head" style="margin-top:18px;">
                  <div><h3 class="card-title">Mood Check-In</h3></div>
                </div>
                <div class="mood-pills">
                  ${moods.map(m => {
                    const clean = m.split(' ')[0];
                    return `<button class="mood-pill ${state.today.mood === clean ? 'active' : ''}" data-mood="${clean}" type="button">${m}</button>`;
                  }).join('')}
                </div>
              </div>
            </div>
          </div>
        `;

        ws.querySelectorAll('[data-toggle-big3]').forEach(b => b.onclick = () => {
          const it = state.today.bigThree.find(x => x.id === b.dataset.toggleBig3);
          if (it) { it.done = !it.done; saveState(); renderAll(); }
        });
        ws.querySelector('#addBig3Form').onsubmit = (e) => {
          e.preventDefault();
          state.today.bigThree.push({ id: uid(), text: e.target.txt.value.trim(), done: false });
          saveState(); renderAll();
        };
        ws.querySelectorAll('[data-toggle-todo]').forEach(b => b.onclick = () => {
          const it = state.today.todos.find(x => x.id === b.dataset.toggleTodo);
          if (it) { it.done = !it.done; saveState(); renderAll(); }
        });
        ws.querySelectorAll('[data-del-todo]').forEach(b => b.onclick = () => {
          state.today.todos = state.today.todos.filter(x => x.id !== b.dataset.delTodo);
          saveState(); renderAll();
        });
        ws.querySelector('#addTodoForm').onsubmit = (e) => {
          e.preventDefault();
          state.today.todos.push({ id: uid(), text: e.target.txt.value.trim(), done: false });
          saveState(); renderAll();
        };
        ws.querySelectorAll('[data-toggle-dp]').forEach(b => b.onclick = () => {
          const it = state.today.dayPlan.find(x => x.id === b.dataset.toggleDp);
          if (it) { it.done = !it.done; saveState(); renderAll(); }
        });
        ws.querySelector('#addDpForm').onsubmit = (e) => {
          e.preventDefault();
          state.today.dayPlan.push({ id: uid(), time: e.target.time.value.trim(), text: e.target.txt.value.trim(), done: false });
          saveState(); renderAll();
        };
        ws.querySelectorAll('[data-quick-habit]').forEach(b => b.onclick = () => {
          const h = state.health.habits.find(x => x.id === b.dataset.quickHabit);
          if (h) { h.days[4] = h.days[4] ? 0 : 1; saveState(); renderAll(); }
        });
        ws.querySelectorAll('[data-water]').forEach(b => b.onclick = () => {
          const n = Number(b.dataset.water);
          state.today.water = state.today.water === n ? n - 1 : n;
          saveState(); renderAll();
        });
        ws.querySelectorAll('[data-mood]').forEach(b => b.onclick = () => {
          state.today.mood = b.dataset.mood;
          saveState(); renderAll(); toast('Mood saved: ' + b.dataset.mood);
        });
        break;
      }

      case 'today:statistics': {
        const totalSaved = state.money.jars.reduce((s, j) => s + j.saved, 0);
        const totalTarget = state.money.jars.reduce((s, j) => s + j.target, 0);
        const habitTicks = state.health.habits.reduce((s, h) => s + h.days.reduce((a, b) => a + b, 0), 0);
        const booksFin = state.grow.books.filter(b => b.status === 'Finished').length;
        const pctSaved = totalTarget ? Math.round((totalSaved / totalTarget) * 100) : 0;
        const bars = [
          { label: 'Habits Consistency', pct: Math.min(100, Math.round((habitTicks / (state.health.habits.length * 7 || 1)) * 100)), cls: '' },
          { label: 'Savings Jars Progress', pct: pctSaved, cls: 'sage' },
          { label: 'Today Big Three', pct: Math.round((state.today.bigThree.filter(x=>x.done).length / (state.today.bigThree.length || 1)) * 100), cls: '' },
          { label: 'Hydration Goal', pct: Math.round((state.today.water / 8) * 100), cls: 'sage' }
        ];
        ws.innerHTML = `
          <div class="grid-4" style="margin-bottom:16px;">
            <div class="kpi-card"><div class="kpi-label">Savings Jars</div><div class="kpi-val">${fmtMoney(totalSaved)}</div><div class="kpi-note">${pctSaved}% of ${fmtMoney(totalTarget)} goal</div></div>
            <div class="kpi-card"><div class="kpi-label">Weekly Habit Ticks</div><div class="kpi-val">${habitTicks}</div><div class="kpi-note">Active streak glowing</div></div>
            <div class="kpi-card"><div class="kpi-label">Focus Minutes</div><div class="kpi-val">${state.plan.focusMinutes}m</div><div class="kpi-note">Pomodoro sessions logged</div></div>
            <div class="kpi-card"><div class="kpi-label">Books Completed</div><div class="kpi-val">${booksFin}</div><div class="kpi-note">${state.grow.books.length} on bookshelf</div></div>
          </div>
          <div class="grid-2">
            <div class="card">
              <div class="card-head"><h3 class="card-title">Life Rhythm Overview</h3><span class="badge">Live Data</span></div>
              <div style="display:flex;flex-direction:column;gap:15px;">
                ${bars.map(b => `
                  <div>
                    <div style="display:flex;justify-content:space-between;font-size:13px;font-weight:600;margin-bottom:6px;">
                      <span>${b.label}</span><span>${b.pct}%</span>
                    </div>
                    <div class="prog-track"><div class="prog-fill ${b.cls}" style="width:${b.pct}%"></div></div>
                  </div>
                `).join('')}
              </div>
            </div>
            <div class="card hero-card">
              <div class="card-head"><h3 class="card-title">2027 Soft Life Pulse</h3><span class="badge gold">Word: ${esc(state.settings.wordOfYear)}</span></div>
              <p style="color:var(--ink-soft);margin-top:0;">Every number updates automatically from your Today, Habits, Money, Focus Timer, and Books pages — 100% locally on your device.</p>
              <div style="display:flex;gap:10px;flex-wrap:wrap;margin-top:16px;">
                <span class="badge sage">✓ ${state.dreams.visionBoard.length} Vision Cards</span>
                <span class="badge">✓ ${state.mind.releasedCount} Worries Released</span>
                <span class="badge gold">✓ ${state.people.birthdays.length} Birthdays Tracked</span>
              </div>
            </div>
          </div>
        `;
        break;
      }

      /* ---------- 02 PLAN (7) ---------- */
      case 'plan:day': {
        ws.innerHTML = `
          <div class="card">
            <div class="card-head"><div><h3 class="card-title">Hourly Day Plan</h3><p class="card-sub">Design an unhurried, focused day</p></div><span class="badge">${state.today.dayPlan.length} blocks</span></div>
            <div class="check-list">
              ${state.today.dayPlan.map(item => `
                <div class="check-item ${item.done ? 'done' : ''}">
                  <button class="check-circle ${item.done ? 'checked' : ''}" data-t="${item.id}" type="button">✓</button>
                  <span class="badge neutral">${esc(item.time)}</span>
                  <span class="check-text">${esc(item.text)}</span>
                  <button class="btn ghost sm" data-d="${item.id}" type="button">✕</button>
                </div>
              `).join('')}
            </div>
            <form class="inline-form" id="f">
              <input class="input" name="time" placeholder="10:30" style="max-width:90px;" required />
              <input class="input" name="txt" placeholder="Add time block..." required />
              <button class="btn primary" type="submit">Add Block</button>
            </form>
          </div>
        `;
        ws.querySelectorAll('[data-t]').forEach(b => b.onclick = () => { const it = state.today.dayPlan.find(x=>x.id===b.dataset.t); it.done=!it.done; saveState(); renderAll(); });
        ws.querySelectorAll('[data-d]').forEach(b => b.onclick = () => { state.today.dayPlan = state.today.dayPlan.filter(x=>x.id!==b.dataset.d); saveState(); renderAll(); });
        ws.querySelector('#f').onsubmit = (e) => { e.preventDefault(); state.today.dayPlan.push({id:uid(), time:e.target.time.value, text:e.target.txt.value, done:false}); saveState(); renderAll(); };
        break;
      }

      case 'plan:week': {
        const days = ['Mon','Tue','Wed','Thu','Fri','Sat','Sun'];
        ws.innerHTML = `
          <div class="card tint" style="margin-bottom:16px;">
            <div class="card-head" style="margin-bottom:8px;"><h3 class="card-title">Weekly Focus</h3><span class="badge gold">Intentional Week</span></div>
            <input class="input" id="wkFocus" value="${esc(state.plan.weekFocus)}" />
          </div>
          <div class="grid-3">
            ${days.map(d => `
              <div class="card">
                <div class="card-head"><h3 class="card-title">${d}</h3><span class="badge neutral">${(state.plan.weekTasks[d]||[]).length}</span></div>
                <div class="check-list">
                  ${(state.plan.weekTasks[d]||[]).map(t => `
                    <div class="check-item ${t.done ? 'done' : ''}">
                      <button class="check-circle ${t.done ? 'checked' : ''}" data-wd="${d}" data-wt="${t.id}" type="button">✓</button>
                      <span class="check-text">${esc(t.text)}</span>
                    </div>
                  `).join('')}
                </div>
                <form class="inline-form" data-wf="${d}">
                  <input class="input" name="txt" placeholder="Add to ${d}..." required />
                  <button class="btn sm" type="submit">+</button>
                </form>
              </div>
            `).join('')}
          </div>
        `;
        ws.querySelector('#wkFocus').onchange = (e) => { state.plan.weekFocus = e.target.value; saveState(); toast('Weekly focus updated'); };
        ws.querySelectorAll('[data-wt]').forEach(b => b.onclick = () => {
          const it = state.plan.weekTasks[b.dataset.wd].find(x => x.id === b.dataset.wt);
          it.done = !it.done; saveState(); renderAll();
        });
        ws.querySelectorAll('[data-wf]').forEach(f => f.onsubmit = (e) => {
          e.preventDefault();
          const d = f.dataset.wf;
          state.plan.weekTasks[d].push({ id: uid(), text: e.target.txt.value.trim(), done: false });
          saveState(); renderAll();
        });
        break;
      }

      case 'plan:month': {
        const mNames = ['January','February','March','April','May','June','July','August','September','October','November','December'];
        const m = state.plan.calMonth || 0;
        const firstDow = new Date(2027, m, 1).getDay();
        const daysInM = new Date(2027, m + 1, 0).getDate();
        const pad = (n) => String(n).padStart(2, '0');
        let cells = '';
        for (let i = 0; i < firstDow; i++) cells += '<div class="cal-day empty"></div>';
        for (let d = 1; d <= daysInM; d++) {
          const key = `2027-${pad(m+1)}-${pad(d)}`;
          const evs = state.plan.calEvents[key] || [];
          cells += `
            <div class="cal-day ${selectedCalDay === key ? 'selected' : ''}" data-cday="${key}">
              <div class="cal-num">${d}</div>
              ${evs.slice(0,2).map(ev => `<div class="cal-ev">${esc(ev)}</div>`).join('')}
            </div>
          `;
        }
        const selEvs = state.plan.calEvents[selectedCalDay] || [];
        ws.innerHTML = `
          <div class="grid-asymm">
            <div class="card">
              <div class="card-head">
                <h3 class="card-title">${mNames[m]} 2027</h3>
                <div style="display:flex;gap:6px;">
                  <button class="btn sm" id="prevM" type="button">←</button>
                  <button class="btn sm" id="nextM" type="button">→</button>
                </div>
              </div>
              <div class="cal-grid">
                ${['Sun','Mon','Tue','Wed','Thu','Fri','Sat'].map(x => `<div class="cal-dow">${x}</div>`).join('')}
                ${cells}
              </div>
            </div>
            <div class="card tint">
              <div class="card-head"><h3 class="card-title">Date Details</h3><span class="badge">${esc(selectedCalDay)}</span></div>
              <div class="check-list">
                ${selEvs.length ? selEvs.map((ev, idx) => `
                  <div class="check-item"><span class="check-text">✦ ${esc(ev)}</span><button class="btn ghost sm" data-dev="${idx}" type="button">✕</button></div>
                `).join('') : '<p style="color:var(--ink-muted);font-size:13px;">No events on this date yet. Add one below!</p>'}
              </div>
              <form class="inline-form" id="addEvForm">
                <input class="input" name="txt" placeholder="Add event for ${selectedCalDay}..." required />
                <button class="btn primary sm" type="submit">Add</button>
              </form>
            </div>
          </div>
        `;
        ws.querySelector('#prevM').onclick = () => { state.plan.calMonth = (m + 11) % 12; saveState(); renderAll(); };
        ws.querySelector('#nextM').onclick = () => { state.plan.calMonth = (m + 1) % 12; saveState(); renderAll(); };
        ws.querySelectorAll('[data-cday]').forEach(el => el.onclick = () => { selectedCalDay = el.dataset.cday; renderAll(); });
        ws.querySelectorAll('[data-dev]').forEach(b => b.onclick = () => {
          state.plan.calEvents[selectedCalDay].splice(Number(b.dataset.dev), 1); saveState(); renderAll();
        });
        ws.querySelector('#addEvForm').onsubmit = (e) => {
          e.preventDefault();
          if (!state.plan.calEvents[selectedCalDay]) state.plan.calEvents[selectedCalDay] = [];
          state.plan.calEvents[selectedCalDay].push(e.target.txt.value.trim());
          saveState(); renderAll();
        };
        break;
      }

      case 'plan:year': {
        ws.innerHTML = `
          <div class="grid-3">
            ${state.plan.yearMonths.map((ym, i) => `
              <div class="card">
                <div class="card-head"><h3 class="card-title">${ym.m} 2027</h3><span class="badge gold">${esc(ym.theme)}</span></div>
                <input class="input" data-ym="${i}" value="${esc(ym.goal)}" />
              </div>
            `).join('')}
          </div>
        `;
        ws.querySelectorAll('[data-ym]').forEach(inp => inp.onchange = () => {
          state.plan.yearMonths[Number(inp.dataset.ym)].goal = inp.value; saveState(); toast('2027 milestone saved');
        });
        break;
      }

      case 'plan:brain-dump': {
        ws.innerHTML = `
          <div class="card">
            <div class="card-head"><div><h3 class="card-title">Brain Dump</h3><p class="card-sub">Capture thoughts quickly, then 1-click sort into your life</p></div></div>
            <form class="inline-form" id="bdForm" style="margin-top:0;margin-bottom:14px;">
              <input class="input" name="txt" placeholder="Pour any thought, task, or idea out of your mind..." required />
              <button class="btn primary" type="submit">Capture</button>
            </form>
            <div class="check-list">
              ${state.plan.brainDump.map(b => `
                <div class="check-item" style="flex-wrap:wrap;">
                  <span class="check-text">${esc(b.text)}</span>
                  <div style="display:flex;gap:6px;">
                    <button class="btn sm" data-sort-todo="${b.id}" type="button">→ Today</button>
                    <button class="btn sm" data-sort-someday="${b.id}" type="button">→ Someday</button>
                    <button class="btn ghost sm" data-del-bd="${b.id}" type="button">✕</button>
                  </div>
                </div>
              `).join('')}
            </div>
          </div>
        `;
        ws.querySelector('#bdForm').onsubmit = (e) => { e.preventDefault(); state.plan.brainDump.unshift({id:uid(), text:e.target.txt.value.trim()}); saveState(); renderAll(); };
        ws.querySelectorAll('[data-sort-todo]').forEach(b => b.onclick = () => {
          const it = state.plan.brainDump.find(x=>x.id===b.dataset.sortTodo);
          state.today.todos.push({id:uid(), text:it.text, done:false});
          state.plan.brainDump = state.plan.brainDump.filter(x=>x.id!==it.id);
          saveState(); renderAll(); toast('Moved to Today’s To-Dos ✨');
        });
        ws.querySelectorAll('[data-sort-someday]').forEach(b => b.onclick = () => {
          const it = state.plan.brainDump.find(x=>x.id===b.dataset.sortSomeday);
          state.dreams.someday.push({id:uid(), text:it.text, cat:'Idea', done:false});
          state.plan.brainDump = state.plan.brainDump.filter(x=>x.id!==it.id);
          saveState(); renderAll(); toast('Moved to Someday List ✦');
        });
        ws.querySelectorAll('[data-del-bd]').forEach(b => b.onclick = () => {
          state.plan.brainDump = state.plan.brainDump.filter(x=>x.id!==b.dataset.delBd); saveState(); renderAll();
        });
        break;
      }

      case 'plan:focus-timer': {
        const mm = String(Math.floor(timerSecs / 60)).padStart(2, '0');
        const ss = String(timerSecs % 60).padStart(2, '0');
        ws.innerHTML = `
          <div class="grid-2">
            <div class="card hero-card" style="text-align:center;">
              <div style="display:flex;justify-content:center;gap:8px;margin-bottom:14px;">
                <button class="btn sm ${timerMode===25?'primary':''}" data-tm="25" type="button">25m Focus</button>
                <button class="btn sm ${timerMode===5?'primary':''}" data-tm="5" type="button">5m Rest</button>
                <button class="btn sm ${timerMode===15?'primary':''}" data-tm="15" type="button">15m Long</button>
              </div>
              <div id="timerDisplay" class="serif" style="font-size:78px;font-weight:700;line-height:1;margin:14px 0;font-variant-numeric:tabular-nums;">${mm}:${ss}</div>
              <div style="display:flex;justify-content:center;gap:10px;">
                <button class="btn primary" id="tmToggle" type="button">${timerRunning ? 'Pause' : 'Start Focus'}</button>
                <button class="btn" id="tmReset" type="button">Reset</button>
              </div>
            </div>
            <div class="card">
              <div class="card-head"><h3 class="card-title">Focus Log</h3><span class="badge sage">${state.plan.focusMinutes} min total</span></div>
              <div class="check-list">
                ${state.plan.focusLog.map(l => `<div class="check-item"><span class="check-text">${esc(l.label)}</span><span class="badge gold">${l.mins}m</span><span class="check-meta">${esc(l.date)}</span></div>`).join('')}
              </div>
            </div>
          </div>
        `;
        ws.querySelectorAll('[data-tm]').forEach(b => b.onclick = () => {
          clearInterval(timerInterval); timerRunning = false;
          timerMode = Number(b.dataset.tm); timerSecs = timerMode * 60; renderAll();
        });
        ws.querySelector('#tmToggle').onclick = () => {
          if (timerRunning) { clearInterval(timerInterval); timerRunning = false; renderAll(); return; }
          timerRunning = true;
          timerInterval = setInterval(() => {
            if (timerSecs > 0) {
              timerSecs--;
              const d = document.getElementById('timerDisplay');
              if (d) d.textContent = String(Math.floor(timerSecs/60)).padStart(2,'0') + ':' + String(timerSecs%60).padStart(2,'0');
            } else {
              clearInterval(timerInterval); timerRunning = false;
              state.plan.focusMinutes += timerMode;
              state.plan.focusLog.unshift({id:uid(), label:'Deep Focus Session', mins:timerMode, date:'Just now'});
              saveState(); toast('Focus session complete! ✨'); renderAll();
            }
          }, 1000);
          renderAll();
        };
        ws.querySelector('#tmReset').onclick = () => { clearInterval(timerInterval); timerRunning = false; timerSecs = timerMode * 60; renderAll(); };
        break;
      }

      case 'plan:countdowns': {
        ws.innerHTML = `
          <div class="countdown-strip">
            ${state.plan.countdowns.map((c, i) => `
              <div class="cd-card ${c.style || 'c'+((i%3)+1)}">
                <div style="display:flex;justify-content:space-between;">
                  <span style="font-size:20px;">${c.emoji || '✨'}</span>
                  <button class="btn sm" style="background:rgba(255,255,255,.22);color:#fff;border:none;" data-dcd="${c.id}" type="button">✕</button>
                </div>
                <div class="cd-days">${daysUntil(c.date)}<span>days</span></div>
                <div><div class="cd-title">${esc(c.title)}</div><div class="cd-date">${esc(c.date)}</div></div>
              </div>
            `).join('')}
          </div>
          <div class="card">
            <h3 class="card-title" style="margin-bottom:10px;">Add New Countdown</h3>
            <form class="inline-form" id="cdForm" style="margin-top:0;flex-wrap:wrap;">
              <input class="input" name="title" placeholder="Event name (e.g. Paris Autumn Trip)" required />
              <input class="input" name="date" type="date" value="2027-07-15" style="max-width:170px;" required />
              <input class="input" name="emoji" value="🌸" style="max-width:64px;" />
              <button class="btn primary" type="submit">Add Countdown</button>
            </form>
          </div>
        `;
        ws.querySelectorAll('[data-dcd]').forEach(b => b.onclick = () => {
          state.plan.countdowns = state.plan.countdowns.filter(x => x.id !== b.dataset.dcd); saveState(); renderAll();
        });
        ws.querySelector('#cdForm').onsubmit = (e) => {
          e.preventDefault();
          const styles = ['c1','c2','c3'];
          state.plan.countdowns.push({ id:uid(), title:e.target.title.value.trim(), date:e.target.date.value, emoji:e.target.emoji.value || '✨', style: styles[state.plan.countdowns.length % 3] });
          saveState(); renderAll(); toast('Countdown added ✨');
        };
        break;
      }

      /* ---------- 03 DREAMS (6) ---------- */
      case 'dreams:vision-board': {
        const cats = ['All', 'Travel', 'Wellness', 'Career', 'Home', 'Soft Life'];
        const cards = visionFilter === 'All' ? state.dreams.visionBoard : state.dreams.visionBoard.filter(v => v.cat === visionFilter);
        ws.innerHTML = `
          <div class="card tint" style="margin-bottom:18px;display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap;">
            <div style="display:flex;gap:6px;flex-wrap:wrap;">
              ${cats.map(c => `<button class="btn sm ${visionFilter===c?'primary':''}" data-vcat="${c}" type="button">${c}</button>`).join('')}
            </div>
            <button class="btn primary" id="openAddVisionBtn" type="button">+ Add Vision Card</button>
          </div>

          <div class="polaroid-grid">
            ${cards.map(v => `
              <article class="polaroid">
                ${v.pin === 'flower' ? '<div class="flower-pin">✿</div>' : '<div class="washi-tape"></div>'}
                <div class="polaroid-art" style="background:${v.grad || 'var(--grad-card-1)'};">
                  ${v.img ? `<img src="${v.img}" alt="${esc(v.title)}" />` : `<span class="polaroid-art-glyph">${v.emoji || '✨'}</span>`}
                </div>
                <h4 class="polaroid-title">${esc(v.title)}</h4>
                <p class="polaroid-caption">${esc(v.caption)}</p>
                <div style="display:flex;justify-content:space-between;align-items:center;">
                  <span class="badge">${esc(v.cat)}</span>
                  <button class="btn ghost sm" data-dvb="${v.id}" type="button">✕</button>
                </div>
              </article>
            `).join('')}
          </div>
        `;
        ws.querySelectorAll('[data-vcat]').forEach(b => b.onclick = () => { visionFilter = b.dataset.vcat; renderAll(); });
        ws.querySelectorAll('[data-dvb]').forEach(b => b.onclick = () => {
          state.dreams.visionBoard = state.dreams.visionBoard.filter(x => x.id !== b.dataset.dvb); saveState(); renderAll();
        });
        ws.querySelector('#openAddVisionBtn').onclick = () => {
          openModal('Add Vision Board Polaroid ✦', `
            <form id="vbAddForm" style="display:flex;flex-direction:column;gap:12px;">
              <input class="input" name="title" placeholder="Dream headline (e.g. Amalfi Summer Escape)" required />
              <input class="input" name="caption" placeholder="Short aesthetic caption..." required />
              <div class="grid-2">
                <select class="select" name="cat"><option>Travel</option><option>Wellness</option><option>Career</option><option>Home</option><option>Soft Life</option></select>
                <select class="select" name="pin"><option value="washi">Washi Tape Accent</option><option value="flower">Flower Pin Accent</option></select>
              </div>
              <label style="font-size:12px;color:var(--ink-soft);">Optional: Upload your own photo (stays 100% private on device)
                <input class="input" type="file" name="photo" accept="image/*" style="margin-top:5px;" />
              </label>
              <button class="btn primary" type="submit">Pin to Vision Board</button>
            </form>
          `);
          document.getElementById('vbAddForm').onsubmit = (e) => {
            e.preventDefault();
            const f = e.target;
            const grads = [
              'linear-gradient(135deg,#C85C7A,#E49AB0,#E6C188)',
              'linear-gradient(135deg,#3F6A4F,#79A889,#D6B06B)',
              'linear-gradient(135deg,#A94A65,#D88BA0,#E7BE8A)'
            ];
            const finish = (imgData) => {
              state.dreams.visionBoard.unshift({
                id: uid(), title: f.title.value.trim(), caption: f.caption.value.trim(),
                cat: f.cat.value, pin: f.pin.value,
                grad: grads[state.dreams.visionBoard.length % grads.length],
                emoji: '🌸', img: imgData || ''
              });
              saveState(); closeModal(); renderAll(); toast('Pinned to Vision Board ✦');
            };
            const file = f.photo.files && f.photo.files[0];
            if (file) {
              const reader = new FileReader();
              reader.onload = () => finish(reader.result);
              reader.readAsDataURL(file);
            } else finish('');
          };
        };
        break;
      }

      case 'dreams:year-plan': {
        ws.innerHTML = `
          <div class="card hero-card" style="margin-bottom:16px;display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:12px;">
            <div>
              <div class="kpi-label">2027 Word of the Year</div>
              <div class="serif" style="font-size:44px;font-style:italic;font-weight:700;color:var(--primary);">${esc(state.settings.wordOfYear)}</div>
            </div>
            <form class="inline-form" id="wordForm" style="margin-top:0;">
              <input class="input" name="w" value="${esc(state.settings.wordOfYear)}" />
              <button class="btn primary sm" type="submit">Update</button>
            </form>
          </div>
          <div class="grid-2">
            ${state.dreams.yearPlan.map(q => `
              <div class="card">
                <div class="card-head"><h3 class="card-title">${esc(q.q)}</h3><button class="check-circle ${q.done?'checked':''}" data-yp="${q.id}" type="button">✓</button></div>
                <p style="margin:0;color:var(--ink-soft);">${esc(q.goal)}</p>
              </div>
            `).join('')}
          </div>
        `;
        ws.querySelector('#wordForm').onsubmit = (e) => { e.preventDefault(); state.settings.wordOfYear = e.target.w.value.trim() || 'Radiance'; saveState(); renderAll(); };
        ws.querySelectorAll('[data-yp]').forEach(b => b.onclick = () => { const it = state.dreams.yearPlan.find(x=>x.id===b.dataset.yp); it.done=!it.done; saveState(); renderAll(); });
        break;
      }

      case 'dreams:someday': {
        ws.innerHTML = `
          <div class="card">
            <div class="card-head"><h3 class="card-title">Someday Bucket List</h3><span class="badge">${state.dreams.someday.length} dreams</span></div>
            <div class="check-list">
              ${state.dreams.someday.map(s => `
                <div class="check-item ${s.done?'done':''}">
                  <button class="check-circle ${s.done?'checked':''}" data-sd="${s.id}" type="button">✓</button>
                  <span class="check-text">${esc(s.text)}</span>
                  <span class="badge neutral">${esc(s.cat)}</span>
                </div>
              `).join('')}
            </div>
            <form class="inline-form" id="sdForm">
              <input class="input" name="txt" placeholder="Add a someday dream..." required />
              <button class="btn primary" type="submit">Add Dream</button>
            </form>
          </div>
        `;
        ws.querySelectorAll('[data-sd]').forEach(b => b.onclick = () => { const it = state.dreams.someday.find(x=>x.id===b.dataset.sd); it.done=!it.done; saveState(); renderAll(); });
        ws.querySelector('#sdForm').onsubmit = (e) => { e.preventDefault(); state.dreams.someday.push({id:uid(), text:e.target.txt.value.trim(), cat:'Dream', done:false}); saveState(); renderAll(); };
        break;
      }

      case 'dreams:kind-words': {
        const cur = state.dreams.affirmations[affirmIdx % state.dreams.affirmations.length] || { text: 'You are doing beautifully.' };
        ws.innerHTML = `
          <div class="card hero-card" style="text-align:center;padding:34px 24px;margin-bottom:16px;">
            <span class="badge gold">DAILY AFFIRMATION</span>
            <p class="serif" style="font-size:34px;font-style:italic;line-height:1.25;max-width:660px;margin:16px auto;">“${esc(cur.text)}”</p>
            <button class="btn primary" id="nextAff" type="button">✦ Draw Another Card</button>
          </div>
          <div class="card">
            <h3 class="card-title" style="margin-bottom:10px;">Your Kind Words Deck</h3>
            <div class="check-list">
              ${state.dreams.affirmations.map(a => `<div class="check-item"><span class="check-text">${esc(a.text)}</span><span class="badge">${a.fav?'♡ Saved':'✦'}</span></div>`).join('')}
            </div>
            <form class="inline-form" id="afForm"><input class="input" name="txt" placeholder="Write a kind affirmation..." required /><button class="btn primary sm" type="submit">Save</button></form>
          </div>
        `;
        ws.querySelector('#nextAff').onclick = () => { affirmIdx++; renderAll(); };
        ws.querySelector('#afForm').onsubmit = (e) => { e.preventDefault(); state.dreams.affirmations.push({id:uid(), text:e.target.txt.value.trim(), fav:true}); saveState(); renderAll(); };
        break;
      }

      case 'dreams:letters': {
        ws.innerHTML = `
          <div class="grid-2">
            ${state.dreams.letters.map(l => `
              <div class="card ${l.sealed ? 'tint' : ''}">
                <div class="card-head">
                  <div><h3 class="card-title">${esc(l.title)}</h3><p class="card-sub">Unlock date: ${esc(l.unlockDate)}</p></div>
                  <button class="btn sm ${l.sealed?'primary':''}" data-lt="${l.id}" type="button">${l.sealed ? 'Wax Sealed · Open' : 'Seal Again'}</button>
                </div>
                <p style="color:var(--ink-soft);margin:0;">${l.sealed ? '✉ Sealed with rose wax. Tap Open whenever you want to read this message from past you.' : esc(l.body)}</p>
              </div>
            `).join('')}
          </div>
          <div class="card" style="margin-top:16px;">
            <h3 class="card-title" style="margin-bottom:10px;">Write a Letter to Future Me</h3>
            <form id="ltForm" style="display:flex;flex-direction:column;gap:10px;">
              <div class="grid-2"><input class="input" name="title" placeholder="Letter title..." required /><input class="input" name="date" type="date" value="2027-12-31" required /></div>
              <textarea class="textarea" name="body" placeholder="Dear future me..." required></textarea>
              <div><button class="btn primary" type="submit">Seal Letter ✉</button></div>
            </form>
          </div>
        `;
        ws.querySelectorAll('[data-lt]').forEach(b => b.onclick = () => { const it = state.dreams.letters.find(x=>x.id===b.dataset.lt); it.sealed=!it.sealed; saveState(); renderAll(); });
        ws.querySelector('#ltForm').onsubmit = (e) => { e.preventDefault(); state.dreams.letters.unshift({id:uid(), title:e.target.title.value, unlockDate:e.target.date.value, body:e.target.body.value, sealed:true}); saveState(); renderAll(); toast('Letter sealed with wax ✉'); };
        break;
      }

      case 'dreams:wishlist': {
        ws.innerHTML = `
          <div class="card">
            <div class="card-head"><h3 class="card-title">Soft Life Wishlist</h3><span class="badge gold">Total: ${fmtMoney(state.dreams.wishlist.reduce((s,w)=>s+Number(w.price),0))}</span></div>
            <div class="check-list">
              ${state.dreams.wishlist.map(w => `
                <div class="check-item ${w.bought?'done':''}">
                  <button class="check-circle ${w.bought?'checked':''}" data-wl="${w.id}" type="button">✓</button>
                  <span class="check-text">${esc(w.item)}</span>
                  <span class="badge">${fmtMoney(w.price)}</span>
                  <span class="badge neutral">${esc(w.priority)}</span>
                </div>
              `).join('')}
            </div>
            <form class="inline-form" id="wlForm">
              <input class="input" name="item" placeholder="Wishlist item..." required />
              <input class="input" name="price" type="number" placeholder="Price" style="max-width:110px;" required />
              <button class="btn primary" type="submit">Add</button>
            </form>
          </div>
        `;
        ws.querySelectorAll('[data-wl]').forEach(b => b.onclick = () => { const it = state.dreams.wishlist.find(x=>x.id===b.dataset.wl); it.bought=!it.bought; saveState(); renderAll(); });
        ws.querySelector('#wlForm').onsubmit = (e) => { e.preventDefault(); state.dreams.wishlist.push({id:uid(), item:e.target.item.value, price:Number(e.target.price.value), priority:'Treat', bought:false}); saveState(); renderAll(); };
        break;
      }

      /* ---------- 04 MONEY (6) ---------- */
      case 'money:budget': {
        const planned = state.money.budgetCats.reduce((s,c)=>s+c.planned,0);
        const spent = state.money.budgetCats.reduce((s,c)=>s+c.spent,0);
        const left = state.money.monthlyIncome - spent;
        ws.innerHTML = `
          <div class="grid-4" style="margin-bottom:16px;">
            <div class="kpi-card"><div class="kpi-label">Monthly Income</div><div class="kpi-val">${fmtMoney(state.money.monthlyIncome)}</div><div class="kpi-note">Give every dollar a job</div></div>
            <div class="kpi-card"><div class="kpi-label">Planned</div><div class="kpi-val">${fmtMoney(planned)}</div><div class="kpi-note">${state.money.budgetCats.length} categories</div></div>
            <div class="kpi-card"><div class="kpi-label">Spent So Far</div><div class="kpi-val">${fmtMoney(spent)}</div><div class="kpi-note">${Math.round((spent/(planned||1))*100)}% of plan</div></div>
            <div class="kpi-card"><div class="kpi-label">Safe Remaining</div><div class="kpi-val">${fmtMoney(left)}</div><div class="kpi-note">Calm cushion</div></div>
          </div>
          <div class="card">
            <div class="card-head"><h3 class="card-title">Category Breakdown</h3><span class="badge sage">Click +25 to log spend</span></div>
            <div style="display:flex;flex-direction:column;gap:14px;">
              ${state.money.budgetCats.map(c => {
                const pct = Math.min(100, Math.round((c.spent / (c.planned || 1)) * 100));
                return `
                  <div>
                    <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px;gap:10px;">
                      <strong>${esc(c.name)}</strong>
                      <div style="display:flex;align-items:center;gap:8px;">
                        <span style="font-size:13px;color:var(--ink-soft);">${fmtMoney(c.spent)} / ${fmtMoney(c.planned)}</span>
                        <button class="btn sm" data-addsp="${c.id}" type="button">+25</button>
                      </div>
                    </div>
                    <div class="prog-track"><div class="prog-fill ${pct<80?'sage':''}" style="width:${pct}%"></div></div>
                  </div>
                `;
              }).join('')}
            </div>
          </div>
        `;
        ws.querySelectorAll('[data-addsp]').forEach(b => b.onclick = () => {
          const c = state.money.budgetCats.find(x=>x.id===b.dataset.addsp); c.spent += 25; saveState(); renderAll();
        });
        break;
      }

      case 'money:bills': {
        const total = state.money.bills.reduce((s,b)=>s+b.amount,0);
        ws.innerHTML = `
          <div class="card">
            <div class="card-head"><h3 class="card-title">Bills &amp; Subscriptions</h3><span class="badge">${fmtMoney(total)} / month</span></div>
            <div class="check-list">
              ${state.money.bills.map(b => `
                <div class="check-item ${b.paid?'done':''}">
                  <button class="check-circle ${b.paid?'checked':''}" data-bl="${b.id}" type="button">✓</button>
                  <span class="check-text">${esc(b.name)}</span>
                  <span class="badge neutral">Due ${esc(b.due)}</span>
                  <span class="badge gold">${fmtMoney(b.amount)}</span>
                </div>
              `).join('')}
            </div>
            <form class="inline-form" id="blForm">
              <input class="input" name="name" placeholder="Bill or subscription..." required />
              <input class="input" name="amt" type="number" placeholder="Amount" style="max-width:110px;" required />
              <input class="input" name="due" placeholder="Due (e.g. 12th)" style="max-width:120px;" required />
              <button class="btn primary" type="submit">Add</button>
            </form>
          </div>
        `;
        ws.querySelectorAll('[data-bl]').forEach(b => b.onclick = () => { const it = state.money.bills.find(x=>x.id===b.dataset.bl); it.paid=!it.paid; saveState(); renderAll(); });
        ws.querySelector('#blForm').onsubmit = (e) => { e.preventDefault(); state.money.bills.push({id:uid(), name:e.target.name.value, amount:Number(e.target.amt.value), due:e.target.due.value, paid:false}); saveState(); renderAll(); };
        break;
      }

      case 'money:savings-jars': {
        ws.innerHTML = `
          <div class="jars-grid" style="margin-bottom:18px;">
            ${state.money.jars.map(j => {
              const pct = Math.min(100, Math.round((j.saved / (j.target || 1)) * 100));
              return `
                <div class="jar-card">
                  <div class="jar-lid"></div>
                  <div class="jar-vessel">
                    <div class="jar-liquid ${j.tone === 'sage' ? 'sage' : ''}" style="height:${pct}%"></div>
                    <div class="jar-pct">${pct}%</div>
                  </div>
                  <h4 class="serif" style="font-size:21px;margin:0 0 3px;">${esc(j.name)}</h4>
                  <div style="font-size:12.5px;color:var(--ink-soft);margin-bottom:12px;">${fmtMoney(j.saved)} of ${fmtMoney(j.target)}</div>
                  <div style="display:flex;justify-content:center;gap:6px;">
                    <button class="btn sm primary" data-jar="${j.id}" data-amt="50" type="button">+${fmtMoney(50)}</button>
                    <button class="btn sm" data-jar="${j.id}" data-amt="100" type="button">+${fmtMoney(100)}</button>
                  </div>
                </div>
              `;
            }).join('')}
          </div>
          <div class="card">
            <h3 class="card-title" style="margin-bottom:10px;">Create New Savings Jar</h3>
            <form class="inline-form" id="jarForm" style="margin-top:0;">
              <input class="input" name="name" placeholder="Jar goal (e.g. Summer Europe Fund)" required />
              <input class="input" name="target" type="number" placeholder="Target" style="max-width:130px;" required />
              <button class="btn primary" type="submit">Create Jar</button>
            </form>
          </div>
        `;
        ws.querySelectorAll('[data-jar]').forEach(b => b.onclick = () => {
          const j = state.money.jars.find(x=>x.id===b.dataset.jar);
          j.saved = Math.min(j.target * 2, j.saved + Number(b.dataset.amt));
          saveState(); renderAll(); toast(`Added ${fmtMoney(b.dataset.amt)} to ${j.name} ✨`);
        });
        ws.querySelector('#jarForm').onsubmit = (e) => {
          e.preventDefault();
          state.money.jars.push({id:uid(), name:e.target.name.value, saved:0, target:Number(e.target.target.value), tone: state.money.jars.length%2?'sage':'primary'});
          saveState(); renderAll();
        };
        break;
      }

      case 'money:net-worth': {
        const aTot = state.money.assets.reduce((s,x)=>s+x.amount,0);
        const lTot = state.money.liabilities.reduce((s,x)=>s+x.amount,0);
        ws.innerHTML = `
          <div class="grid-3" style="margin-bottom:16px;">
            <div class="kpi-card"><div class="kpi-label">Total Assets</div><div class="kpi-val">${fmtMoney(aTot)}</div></div>
            <div class="kpi-card"><div class="kpi-label">Liabilities</div><div class="kpi-val">${fmtMoney(lTot)}</div></div>
            <div class="kpi-card" style="background:var(--secondary-soft);"><div class="kpi-label">Net Worth</div><div class="kpi-val">${fmtMoney(aTot - lTot)}</div><div class="kpi-note">Growing steadily</div></div>
          </div>
          <div class="grid-2">
            <div class="card"><h3 class="card-title" style="margin-bottom:10px;">Assets</h3><div class="check-list">${state.money.assets.map(a=>`<div class="check-item"><span class="check-text">${esc(a.name)}</span><span class="badge sage">${fmtMoney(a.amount)}</span></div>`).join('')}</div></div>
            <div class="card"><h3 class="card-title" style="margin-bottom:10px;">Liabilities</h3><div class="check-list">${state.money.liabilities.map(l=>`<div class="check-item"><span class="check-text">${esc(l.name)}</span><span class="badge">${fmtMoney(l.amount)}</span></div>`).join('')}</div></div>
          </div>
        `;
        break;
      }

      case 'money:debt-free': {
        ws.innerHTML = `
          <div class="grid-2">
            ${state.money.debts.map(d => {
              const pct = Math.min(100, Math.round((d.paid / (d.total || 1)) * 100));
              return `
                <div class="card">
                  <div class="card-head"><h3 class="card-title">${esc(d.name)}</h3><span class="badge sage">${pct}% paid</span></div>
                  <div class="prog-track" style="margin-bottom:10px;"><div class="prog-fill sage" style="width:${pct}%"></div></div>
                  <div style="display:flex;justify-content:space-between;align-items:center;">
                    <span style="font-size:13px;color:var(--ink-soft);">${fmtMoney(d.paid)} / ${fmtMoney(d.total)}</span>
                    <button class="btn sm primary" data-dp="${d.id}" type="button">Log +${fmtMoney(100)} Payment</button>
                  </div>
                </div>
              `;
            }).join('')}
          </div>
        `;
        ws.querySelectorAll('[data-dp]').forEach(b => b.onclick = () => {
          const d = state.money.debts.find(x=>x.id===b.dataset.dp); d.paid = Math.min(d.total, d.paid + 100); saveState(); renderAll();
        });
        break;
      }

      case 'money:no-spend': {
        const savedDays = state.money.noSpend.filter(x => x === 1).length;
        ws.innerHTML = `
          <div class="card">
            <div class="card-head">
              <div><h3 class="card-title">30-Day No-Spend Challenge</h3><p class="card-sub">Tap any day to cycle: Unmarked → No-Spend ✓ → Mindful Treat</p></div>
              <span class="badge sage">${savedDays} No-Spend Days</span>
            </div>
            <div class="nospend-grid">
              ${state.money.noSpend.map((v, i) => `
                <button class="ns-tile ${v===1?'save':v===2?'treat':''}" data-ns="${i}" type="button">
                  <div>Day ${i+1}</div>
                  <div style="font-size:11px;margin-top:2px;">${v===1?'✓ Saved':v===2?'♡ Treat':'·'}</div>
                </button>
              `).join('')}
            </div>
          </div>
        `;
        ws.querySelectorAll('[data-ns]').forEach(b => b.onclick = () => {
          const idx = Number(b.dataset.ns); state.money.noSpend[idx] = (state.money.noSpend[idx] + 1) % 3; saveState(); renderAll();
        });
        break;
      }

      /* ---------- 05 HEALTH (6) ---------- */
      case 'health:habits': {
        const dows = ['Mon','Tue','Wed','Thu','Fri','Sat','Sun'];
        ws.innerHTML = `
          <div class="grid-asymm">
            <div class="card">
              <div class="card-head"><div><h3 class="card-title">Weekly Habit Rhythm</h3><p class="card-sub">Tick the gentle daily rituals that matter</p></div></div>
              <table class="habit-table">
                <thead><tr><th>Habit</th>${dows.map(d=>`<th>${d}</th>`).join('')}</tr></thead>
                <tbody>
                  ${state.health.habits.map(h => `
                    <tr class="habit-row">
                      <td>${esc(h.name)}</td>
                      ${h.days.map((on, di) => `
                        <td><button class="habit-dot ${on?'on':''}" data-hid="${h.id}" data-di="${di}" type="button">✓</button></td>
                      `).join('')}
                    </tr>
                  `).join('')}
                </tbody>
              </table>
              <form class="inline-form" id="hbForm">
                <input class="input" name="name" placeholder="Add a new daily habit..." required />
                <button class="btn primary sm" type="submit">Add Habit</button>
              </form>
            </div>
            <div class="card tint">
              <div class="card-head"><h3 class="card-title">Year of Ticks</h3><span class="badge sage">12-Week Glow</span></div>
              <div class="heatmap-grid">
                ${Array.from({length:84}, (_, i) => {
                  const lvl = (i * 7 + state.health.habits.length) % 4;
                  return `<div class="hm-cell ${lvl ? 'l'+lvl : ''}"></div>`;
                }).join('')}
              </div>
              <p style="font-size:12px;color:var(--ink-soft);margin-top:14px;">Consistency over perfection — every soft tick builds your 2027 rhythm.</p>
            </div>
          </div>
        `;
        ws.querySelectorAll('[data-hid]').forEach(b => b.onclick = () => {
          const h = state.health.habits.find(x=>x.id===b.dataset.hid);
          const di = Number(b.dataset.di);
          h.days[di] = h.days[di] ? 0 : 1; saveState(); renderAll();
        });
        ws.querySelector('#hbForm').onsubmit = (e) => {
          e.preventDefault(); state.health.habits.push({id:uid(), name:e.target.name.value.trim(), days:[0,0,0,0,0,0,0]}); saveState(); renderAll();
        };
        break;
      }

      case 'health:meals': {
        ws.innerHTML = `
          <div style="display:flex;gap:8px;margin-bottom:14px;flex-wrap:wrap;">
            ${[['week','Weekly Meals'],['recipes','Recipes'],['shopping','Shopping List'],['fridge','In the Fridge']].map(([id,lbl])=>`
              <button class="btn sm ${mealsSubTab===id?'primary':''}" data-mt="${id}" type="button">${lbl}</button>
            `).join('')}
          </div>
          ${mealsSubTab === 'week' ? `
            <div class="grid-3">
              ${state.health.mealsWeek.map(m => `
                <div class="card"><h3 class="card-title" style="margin-bottom:10px;">${m.day}</h3>
                  <div style="font-size:13px;display:flex;flex-direction:column;gap:6px;">
                    <div><strong>Breakfast:</strong> ${esc(m.b)}</div>
                    <div><strong>Lunch:</strong> ${esc(m.l)}</div>
                    <div><strong>Dinner:</strong> ${esc(m.d)}</div>
                  </div>
                </div>
              `).join('')}
            </div>
          ` : mealsSubTab === 'recipes' ? `
            <div class="grid-2">${state.health.recipes.map(r=>`<div class="card"><div class="card-head"><h3 class="card-title">${esc(r.name)}</h3><span class="badge gold">${esc(r.time)}</span></div><p style="margin:0;color:var(--ink-soft);">${esc(r.notes)}</p></div>`).join('')}</div>
          ` : mealsSubTab === 'shopping' ? `
            <div class="card"><h3 class="card-title" style="margin-bottom:10px;">Grocery List</h3><div class="check-list">${state.health.shopping.map(s=>`<div class="check-item ${s.done?'done':''}"><button class="check-circle ${s.done?'checked':''}" data-sh="${s.id}" type="button">✓</button><span class="check-text">${esc(s.text)}</span></div>`).join('')}</div><form class="inline-form" id="shForm"><input class="input" name="txt" placeholder="Add grocery item..." required /><button class="btn primary sm" type="submit">Add</button></form></div>
          ` : `
            <div class="card"><h3 class="card-title" style="margin-bottom:10px;">What’s in the Fridge</h3><div class="check-list">${state.health.fridge.map(f=>`<div class="check-item"><span class="check-text">${esc(f.item)}</span><span class="badge sage">${esc(f.status)}</span></div>`).join('')}</div></div>
          `}
        `;
        ws.querySelectorAll('[data-mt]').forEach(b => b.onclick = () => { mealsSubTab = b.dataset.mt; renderAll(); });
        ws.querySelectorAll('[data-sh]').forEach(b => b.onclick = () => { const it = state.health.shopping.find(x=>x.id===b.dataset.sh); it.done=!it.done; saveState(); renderAll(); });
        const shForm = ws.querySelector('#shForm');
        if (shForm) shForm.onsubmit = (e) => { e.preventDefault(); state.health.shopping.push({id:uid(), text:e.target.txt.value, done:false}); saveState(); renderAll(); };
        break;
      }

      case 'health:movement': {
        const mins = state.health.movement.reduce((s,m)=>s+m.mins,0);
        ws.innerHTML = `
          <div class="card">
            <div class="card-head"><div><h3 class="card-title">Joyful Movement Log</h3><p class="card-sub">Pilates, walks, strength &amp; stretching</p></div><span class="badge sage">${mins} mins this week</span></div>
            <div class="check-list">${state.health.movement.map(m=>`<div class="check-item"><span class="check-text"><strong>${esc(m.type)}</strong> · ${esc(m.feel)}</span><span class="badge">${m.mins}m</span><span class="check-meta">${esc(m.date)}</span></div>`).join('')}</div>
            <form class="inline-form" id="mvForm"><input class="input" name="type" placeholder="Workout (e.g. Pilates, Walk)" required /><input class="input" name="mins" type="number" value="30" style="max-width:90px;" required /><button class="btn primary" type="submit">Log</button></form>
          </div>
        `;
        ws.querySelector('#mvForm').onsubmit = (e) => { e.preventDefault(); state.health.movement.unshift({id:uid(), type:e.target.type.value, mins:Number(e.target.mins.value), feel:'Glowing', date:'Today'}); saveState(); renderAll(); };
        break;
      }

      case 'health:routines': {
        ws.innerHTML = `
          <div class="grid-2">
            <div class="card tint">
              <div class="card-head"><h3 class="card-title">☀ Morning Ritual</h3><span class="badge gold">Gentle Start</span></div>
              <div class="check-list">${state.health.morningRoutine.map(r=>`<div class="check-item ${r.done?'done':''}"><button class="check-circle ${r.done?'checked':''}" data-mr="${r.id}" type="button">✓</button><span class="check-text">${esc(r.text)}</span><span class="check-meta">${r.mins}m</span></div>`).join('')}</div>
            </div>
            <div class="card">
              <div class="card-head"><h3 class="card-title">☽ Evening Wind-Down</h3><span class="badge">Restful Close</span></div>
              <div class="check-list">${state.health.eveningRoutine.map(r=>`<div class="check-item ${r.done?'done':''}"><button class="check-circle ${r.done?'checked':''}" data-er="${r.id}" type="button">✓</button><span class="check-text">${esc(r.text)}</span><span class="check-meta">${r.mins}m</span></div>`).join('')}</div>
            </div>
          </div>
        `;
        ws.querySelectorAll('[data-mr]').forEach(b => b.onclick = () => { const it = state.health.morningRoutine.find(x=>x.id===b.dataset.mr); it.done=!it.done; saveState(); renderAll(); });
        ws.querySelectorAll('[data-er]').forEach(b => b.onclick = () => { const it = state.health.eveningRoutine.find(x=>x.id===b.dataset.er); it.done=!it.done; saveState(); renderAll(); });
        break;
      }

      case 'health:sleep': {
        ws.innerHTML = `
          <div class="card">
            <div class="card-head"><h3 class="card-title">Sleep Sanctuary Log</h3><span class="badge sage">Avg 7.8 hrs</span></div>
            <div class="check-list">${state.health.sleep.map(s=>`<div class="check-item"><span class="check-text"><strong>${esc(s.date)}</strong> · ${s.bed} → ${s.wake} (${esc(s.note)})</span><span class="badge gold">${s.hours}h · ${'★'.repeat(s.rating)}</span></div>`).join('')}</div>
            <form class="inline-form" id="slForm"><input class="input" name="hrs" type="number" step="0.5" value="8" style="max-width:95px;" required /><input class="input" name="note" placeholder="How did you sleep?" required /><button class="btn primary" type="submit">Log Sleep</button></form>
          </div>
        `;
        ws.querySelector('#slForm').onsubmit = (e) => { e.preventDefault(); state.health.sleep.unshift({id:uid(), date:'Today', bed:'23:00', wake:'07:00', hours:Number(e.target.hrs.value), rating:5, note:e.target.note.value}); saveState(); renderAll(); };
        break;
      }

      case 'health:cycle': {
        const phases = ['Menstrual','Follicular','Ovulatory','Luteal'];
        ws.innerHTML = `
          <div class="grid-2">
            <div class="card hero-card">
              <div class="kpi-label">Current Cycle Phase</div>
              <div class="serif" style="font-size:40px;font-weight:700;color:var(--primary);">Day ${state.health.cycle.day} · ${esc(state.health.cycle.phase)}</div>
              <p style="color:var(--ink-soft);">${esc(state.health.cycle.note)}</p>
              <div style="display:flex;gap:6px;flex-wrap:wrap;">
                ${phases.map(p=>`<button class="btn sm ${state.health.cycle.phase===p?'primary':''}" data-ph="${p}" type="button">${p}</button>`).join('')}
              </div>
            </div>
            <div class="card">
              <h3 class="card-title" style="margin-bottom:10px;">Symptom &amp; Energy Log</h3>
              <div class="check-list">${state.health.cycle.logs.map(l=>`<div class="check-item"><span class="badge">${esc(l.date)}</span><span class="check-text">${esc(l.symptoms)}</span><span class="check-meta">${esc(l.phase)}</span></div>`).join('')}</div>
              <form class="inline-form" id="cyForm"><input class="input" name="sym" placeholder="Log energy or symptoms..." required /><button class="btn primary sm" type="submit">Log</button></form>
            </div>
          </div>
        `;
        ws.querySelectorAll('[data-ph]').forEach(b => b.onclick = () => { state.health.cycle.phase = b.dataset.ph; saveState(); renderAll(); });
        ws.querySelector('#cyForm').onsubmit = (e) => { e.preventDefault(); state.health.cycle.logs.unshift({id:uid(), date:'Day '+state.health.cycle.day, phase:state.health.cycle.phase, symptoms:e.target.sym.value}); saveState(); renderAll(); };
        break;
      }

      /* ---------- 06 MIND (6) ---------- */
      case 'mind:mood': {
        ws.innerHTML = `
          <div class="card">
            <div class="card-head"><h3 class="card-title">Mood &amp; Energy Journal</h3><span class="badge">Current: ${esc(state.today.mood)}</span></div>
            <div class="check-list" style="margin-bottom:12px;">${state.mind.moodLogs.map(m=>`<div class="check-item"><span class="badge">${esc(m.mood)}</span><span class="check-text">${esc(m.note)}</span><span class="badge sage">Energy ${m.energy}/10</span></div>`).join('')}</div>
            <form class="inline-form" id="mdForm"><input class="input" name="note" placeholder="How is your heart feeling today?" required /><input class="input" name="energy" type="number" min="1" max="10" value="8" style="max-width:85px;" /><button class="btn primary" type="submit">Check In</button></form>
          </div>
        `;
        ws.querySelector('#mdForm').onsubmit = (e) => { e.preventDefault(); state.mind.moodLogs.unshift({id:uid(), date:'Today', mood:state.today.mood, energy:Number(e.target.energy.value), note:e.target.note.value}); saveState(); renderAll(); };
        break;
      }

      case 'mind:gratitude': {
        ws.innerHTML = `
          <div class="grid-2">
            ${state.mind.gratitude.map(g=>`<div class="card tint"><div class="card-head"><h3 class="card-title">${esc(g.date)}</h3><span class="badge gold">3 Gratitudes</span></div><div class="check-list">${g.items.map(i=>`<div class="check-item"><span class="check-text">❀ ${esc(i)}</span></div>`).join('')}</div></div>`).join('')}
          </div>
          <div class="card" style="margin-top:16px;"><form class="inline-form" id="grForm" style="margin-top:0;"><input class="input" name="txt" placeholder="Add something you are grateful for today..." required /><button class="btn primary" type="submit">Add Gratitude</button></form></div>
        `;
        ws.querySelector('#grForm').onsubmit = (e) => { e.preventDefault(); state.mind.gratitude[0].items.push(e.target.txt.value.trim()); saveState(); renderAll(); };
        break;
      }

      case 'mind:diary': {
        ws.innerHTML = `
          <div class="card">
            <div class="card-head"><h3 class="card-title">One-Line Diary</h3><span class="badge">Soft Memories</span></div>
            <div class="check-list">${state.mind.diary.map(d=>`<div class="check-item"><span class="badge neutral">${esc(d.date)}</span><span class="check-text">${esc(d.line)}</span></div>`).join('')}</div>
            <form class="inline-form" id="drForm"><input class="input" name="line" placeholder="Capture today in one honest sentence..." required /><button class="btn primary" type="submit">Save Line</button></form>
          </div>
        `;
        ws.querySelector('#drForm').onsubmit = (e) => { e.preventDefault(); state.mind.diary.unshift({id:uid(), date:'Today', line:e.target.line.value.trim()}); saveState(); renderAll(); };
        break;
      }

      case 'mind:therapy': {
        ws.innerHTML = `
          <div class="card">
            <div class="card-head"><h3 class="card-title">Therapy &amp; Reflection Notes</h3><span class="badge sage">100% Private</span></div>
            <div class="check-list">${state.mind.therapy.map(t=>`<div class="check-item" style="flex-direction:column;align-items:flex-start;"><div class="badge">${esc(t.date)} · ${esc(t.topic)}</div><div class="check-text">${esc(t.takeaway)}</div></div>`).join('')}</div>
            <form class="inline-form" id="thForm"><input class="input" name="topic" placeholder="Session topic..." required /><input class="input" name="takeaway" placeholder="Key takeaway..." required /><button class="btn primary" type="submit">Save</button></form>
          </div>
        `;
        ws.querySelector('#thForm').onsubmit = (e) => { e.preventDefault(); state.mind.therapy.unshift({id:uid(), date:'Today', topic:e.target.topic.value, takeaway:e.target.takeaway.value}); saveState(); renderAll(); };
        break;
      }

      case 'mind:calm': {
        const phases = ['Inhale · 4s', 'Hold · 7s', 'Exhale · 8s'];
        ws.innerHTML = `
          <div class="grid-2">
            <div class="card hero-card">
              <div class="card-head"><h3 class="card-title">4-7-8 Breathing Bloom</h3><span class="badge sage">Guided Calm</span></div>
              <div class="bloom-wrap">
                <div class="bloom-circle ${breathRunning && breathStep!==2 ? 'expand' : ''}" id="bloomCircle">
                  <div class="bloom-phase" id="bloomLabel">${breathRunning ? phases[breathStep % 3] : 'Ready'}</div>
                </div>
                <button class="btn primary" id="breathBtn" type="button">${breathRunning ? 'Pause Breathing' : 'Begin 4-7-8 Breath'}</button>
              </div>
            </div>
            <div class="card">
              <div class="card-head"><h3 class="card-title">Calm Grounding Anchors</h3></div>
              <div class="check-list">${state.mind.calmAnchors.map(a=>`<div class="check-item ${a.done?'done':''}"><button class="check-circle ${a.done?'checked':''}" data-ca="${a.id}" type="button">✓</button><span class="check-text">${esc(a.text)}</span></div>`).join('')}</div>
            </div>
          </div>
        `;
        ws.querySelector('#breathBtn').onclick = () => {
          if (breathRunning) { clearInterval(breathInterval); breathRunning = false; renderAll(); return; }
          breathRunning = true; breathStep = 0;
          breathInterval = setInterval(() => {
            breathStep = (breathStep + 1) % 3;
            const c = document.getElementById('bloomCircle');
            const l = document.getElementById('bloomLabel');
            if (l) l.textContent = phases[breathStep];
            if (c) c.classList.toggle('expand', breathStep !== 2);
          }, 3500);
          renderAll();
        };
        ws.querySelectorAll('[data-ca]').forEach(b => b.onclick = () => { const it = state.mind.calmAnchors.find(x=>x.id===b.dataset.ca); it.done=!it.done; saveState(); renderAll(); });
        break;
      }

      case 'mind:worry-box': {
        ws.innerHTML = `
          <div class="card hero-card">
            <div class="card-head"><div><h3 class="card-title">The Worry Box</h3><p class="card-sub">Set it down here, breathe, and let it go</p></div><span class="badge sage">✦ ${state.mind.releasedCount} Worries Released</span></div>
            <form class="inline-form" id="wrForm" style="margin-top:0;margin-bottom:14px;">
              <input class="input" name="txt" placeholder="Place a worry inside the box..." required />
              <button class="btn primary" type="submit">Place in Box</button>
            </form>
            <div class="check-list">
              ${state.mind.worries.map(w => `
                <div class="check-item"><span class="check-text">${esc(w.text)}</span><button class="btn sm sage" data-rel="${w.id}" type="button">Let Go ✨</button></div>
              `).join('')}
            </div>
          </div>
        `;
        ws.querySelector('#wrForm').onsubmit = (e) => { e.preventDefault(); state.mind.worries.unshift({id:uid(), text:e.target.txt.value.trim()}); saveState(); renderAll(); };
        ws.querySelectorAll('[data-rel]').forEach(b => b.onclick = () => {
          state.mind.worries = state.mind.worries.filter(x=>x.id!==b.dataset.rel); state.mind.releasedCount++; saveState(); renderAll(); toast('Released with peace ✨');
        });
        break;
      }

      /* ---------- 07 GROW (9) ---------- */
      case 'grow:books': {
        ws.innerHTML = `
          <div class="grid-3" style="margin-bottom:16px;">
            ${state.grow.books.map(b => {
              const pct = Math.min(100, Math.round((b.pagesRead / (b.totalPages || 1)) * 100));
              return `
                <div class="card">
                  <div class="card-head"><span class="badge ${b.status==='Finished'?'sage':'gold'}">${esc(b.status)}</span><span>${'★'.repeat(b.rating)}</span></div>
                  <h3 class="card-title">${esc(b.title)}</h3>
                  <p class="card-sub" style="margin-bottom:12px;">${esc(b.author)}</p>
                  <div class="prog-track" style="margin-bottom:8px;"><div class="prog-fill" style="width:${pct}%"></div></div>
                  <div style="display:flex;justify-content:space-between;align-items:center;">
                    <span style="font-size:12px;color:var(--ink-soft);">${b.pagesRead} / ${b.totalPages} pages</span>
                    <button class="btn sm" data-bk="${b.id}" type="button">+20 pg</button>
                  </div>
                </div>
              `;
            }).join('')}
          </div>
          <div class="card"><form class="inline-form" id="bkForm" style="margin-top:0;"><input class="input" name="title" placeholder="Book title..." required /><input class="input" name="author" placeholder="Author..." required /><input class="input" name="pages" type="number" value="320" style="max-width:100px;" /><button class="btn primary" type="submit">Add Book</button></form></div>
        `;
        ws.querySelectorAll('[data-bk]').forEach(b => b.onclick = () => {
          const bk = state.grow.books.find(x=>x.id===b.dataset.bk);
          bk.pagesRead = Math.min(bk.totalPages, bk.pagesRead + 20);
          if (bk.pagesRead >= bk.totalPages) bk.status = 'Finished';
          saveState(); renderAll();
        });
        ws.querySelector('#bkForm').onsubmit = (e) => { e.preventDefault(); state.grow.books.unshift({id:uid(), title:e.target.title.value, author:e.target.author.value, status:'Reading', pagesRead:0, totalPages:Number(e.target.pages.value)||300, rating:5}); saveState(); renderAll(); };
        break;
      }

      case 'grow:watch-play': {
        ws.innerHTML = `
          <div class="card tint" style="margin-bottom:16px;display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;">
            <div><h3 class="card-title">Watch &amp; Play Tracker</h3><p class="card-sub">Shows, movies, games, episodes &amp; cozy night picks</p></div>
            <button class="btn primary" id="pickMovieBtn" type="button">🎲 Movie-Night Picker</button>
          </div>
          <div class="grid-2">
            ${state.grow.watchPlay.map(w => `
              <div class="card">
                <div class="card-head"><span class="badge">${esc(w.kind)}</span><span class="badge gold">${esc(w.release)}</span></div>
                <h3 class="card-title">${esc(w.title)}</h3>
                <div style="margin:10px 0;"><div class="prog-track"><div class="prog-fill sage" style="width:${Math.round((w.progress/(w.total||1))*100)}%"></div></div></div>
                <div style="display:flex;justify-content:space-between;align-items:center;">
                  <span style="font-size:12.5px;color:var(--ink-soft);">Progress: ${w.progress} / ${w.total}</span>
                  <button class="btn sm" data-wp="${w.id}" type="button">+1 Ep / Done</button>
                </div>
              </div>
            `).join('')}
          </div>
        `;
        ws.querySelector('#pickMovieBtn').onclick = () => {
          const pick = state.grow.watchPlay[Math.floor(Math.random() * state.grow.watchPlay.length)];
          toast('Tonight’s pick: ' + pick.title + ' 🍿✨');
        };
        ws.querySelectorAll('[data-wp]').forEach(b => b.onclick = () => {
          const w = state.grow.watchPlay.find(x=>x.id===b.dataset.wp); w.progress = Math.min(w.total, w.progress + 1); saveState(); renderAll();
        });
        break;
      }

      case 'grow:courses': {
        ws.innerHTML = `<div class="grid-2">${state.grow.courses.map(c=>`<div class="card"><div class="card-head"><h3 class="card-title">${esc(c.title)}</h3><span class="badge sage">${c.pct}%</span></div><p class="card-sub" style="margin-bottom:10px;">${esc(c.platform)}</p><div class="prog-track"><div class="prog-fill sage" style="width:${c.pct}%"></div></div><button class="btn sm" style="margin-top:10px;" data-cr="${c.id}" type="button">+10% Module</button></div>`).join('')}</div>`;
        ws.querySelectorAll('[data-cr]').forEach(b => b.onclick = () => { const c = state.grow.courses.find(x=>x.id===b.dataset.cr); c.pct = Math.min(100, c.pct + 10); saveState(); renderAll(); });
        break;
      }

      case 'grow:saved-ideas': {
        ws.innerHTML = `<div class="card"><h3 class="card-title" style="margin-bottom:10px;">Saved Ideas Swipe File</h3><div class="check-list">${state.grow.savedIdeas.map(i=>`<div class="check-item"><span class="check-text">${esc(i.title)}</span><span class="badge">${esc(i.cat)}</span></div>`).join('')}</div><form class="inline-form" id="siForm"><input class="input" name="txt" placeholder="Save an inspiring idea..." required /><button class="btn primary" type="submit">Save</button></form></div>`;
        ws.querySelector('#siForm').onsubmit = (e) => { e.preventDefault(); state.grow.savedIdeas.unshift({id:uid(), title:e.target.txt.value, cat:'Spark'}); saveState(); renderAll(); };
        break;
      }

      case 'grow:skill-paths': {
        ws.innerHTML = `<div class="grid-2">${state.grow.skills.map(s=>`<div class="card"><div class="card-head"><h3 class="card-title">${esc(s.name)}</h3><span class="badge gold">${esc(s.level)}</span></div><div class="prog-track" style="margin:10px 0;"><div class="prog-fill" style="width:${s.pct}%"></div></div><button class="btn sm" data-sk="${s.id}" type="button">+5% Practice</button></div>`).join('')}</div>`;
        ws.querySelectorAll('[data-sk]').forEach(b => b.onclick = () => { const s = state.grow.skills.find(x=>x.id===b.dataset.sk); s.pct = Math.min(100, s.pct + 5); saveState(); renderAll(); });
        break;
      }

      case 'grow:brand-kit': {
        const bk = state.grow.brandKit;
        ws.innerHTML = `
          <div class="card hero-card">
            <div class="card-head"><h3 class="card-title">${esc(bk.name)}</h3><span class="badge">Personal Brand Kit</span></div>
            <p style="margin:0 0 12px;color:var(--ink-soft);"><strong>Fonts:</strong> ${esc(bk.fonts)}<br/><strong>Voice:</strong> ${esc(bk.voice)}</p>
            <div style="display:flex;gap:12px;flex-wrap:wrap;">
              ${bk.colors.map(hex=>`<button class="btn" data-hex="${hex}" type="button"><span style="width:16px;height:16px;border-radius:50%;background:${hex};border:1px solid var(--border);display:inline-block;"></span>${hex}</button>`).join('')}
            </div>
          </div>
        `;
        ws.querySelectorAll('[data-hex]').forEach(b => b.onclick = () => { navigator.clipboard?.writeText(b.dataset.hex); toast('Copied ' + b.dataset.hex); });
        break;
      }

      case 'grow:side-hustle': {
        ws.innerHTML = `<div class="card"><h3 class="card-title" style="margin-bottom:10px;">Side Hustle Studio</h3><div class="check-list">${state.grow.sideHustle.map(s=>`<div class="check-item"><span class="check-text">${esc(s.title)}</span><span class="badge ${s.stage==='Launched'?'sage':'gold'}">${esc(s.stage)}</span></div>`).join('')}</div><form class="inline-form" id="shhForm"><input class="input" name="txt" placeholder="Add project milestone..." required /><button class="btn primary" type="submit">Add</button></form></div>`;
        ws.querySelector('#shhForm').onsubmit = (e) => { e.preventDefault(); state.grow.sideHustle.unshift({id:uid(), title:e.target.txt.value, stage:'In Progress'}); saveState(); renderAll(); };
        break;
      }

      case 'grow:income-streams': {
        const tot = state.grow.incomeStreams.reduce((s,i)=>s+i.monthly,0);
        ws.innerHTML = `<div class="card"><div class="card-head"><h3 class="card-title">Income Streams</h3><span class="badge sage">${fmtMoney(tot)} / mo</span></div><div class="check-list">${state.grow.incomeStreams.map(i=>`<div class="check-item"><span class="check-text">${esc(i.name)}</span><span class="badge gold">${fmtMoney(i.monthly)}</span></div>`).join('')}</div></div>`;
        break;
      }

      case 'grow:networking': {
        ws.innerHTML = `<div class="card"><h3 class="card-title" style="margin-bottom:10px;">Kindred Connections</h3><div class="check-list">${state.grow.networking.map(n=>`<div class="check-item"><span class="check-text"><strong>${esc(n.name)}</strong> (${esc(n.role)}) — ${esc(n.note)}</span><span class="badge neutral">${esc(n.last)}</span></div>`).join('')}</div></div>`;
        break;
      }

      /* ---------- 08 PEOPLE (5) ---------- */
      case 'people:my-people': {
        ws.innerHTML = `<div class="grid-3">${state.people.circle.map(p=>`<div class="card"><div class="card-head"><h3 class="card-title">${esc(p.name)}</h3><span class="badge">${esc(p.rel)}</span></div><p style="font-size:13px;color:var(--ink-soft);">♡ ${esc(p.favs)}</p><span class="badge neutral">Last caught up: ${esc(p.last)}</span></div>`).join('')}</div>`;
        break;
      }

      case 'people:birthdays': {
        ws.innerHTML = `<div class="card"><div class="card-head"><h3 class="card-title">Upcoming Birthdays</h3><span class="badge gold">Never Forget ♡</span></div><div class="check-list">${state.people.birthdays.map(b=>`<div class="check-item"><span class="badge">${daysUntil(b.date)}d</span><span class="check-text"><strong>${esc(b.name)}</strong> (${esc(b.date)}) · Idea: ${esc(b.idea)}</span></div>`).join('')}</div><form class="inline-form" id="bdayForm"><input class="input" name="name" placeholder="Name..." required /><input class="input" name="date" type="date" value="2027-08-20" style="max-width:165px;" required /><input class="input" name="idea" placeholder="Gift idea..." /><button class="btn primary" type="submit">Add</button></form></div>`;
        ws.querySelector('#bdayForm').onsubmit = (e) => { e.preventDefault(); state.people.birthdays.push({id:uid(), name:e.target.name.value, date:e.target.date.value, idea:e.target.idea.value||'Flowers'}); saveState(); renderAll(); };
        break;
      }

      case 'people:gift-ideas': {
        ws.innerHTML = `<div class="card"><h3 class="card-title" style="margin-bottom:10px;">Gift Vault</h3><div class="check-list">${state.people.gifts.map(g=>`<div class="check-item"><span class="check-text"><strong>${esc(g.person)}:</strong> ${esc(g.item)}</span><span class="badge gold">${fmtMoney(g.budget)}</span><span class="badge sage">${esc(g.status)}</span></div>`).join('')}</div></div>`;
        break;
      }

      case 'people:parties': {
        ws.innerHTML = `<div class="grid-2">${state.people.parties.map(p=>`<div class="card hero-card"><div class="card-head"><h3 class="card-title">${esc(p.name)}</h3><span class="badge">${esc(p.date)}</span></div><p style="color:var(--ink-soft);"><strong>Guests:</strong> ${esc(p.guests)}<br/><strong>Vibe:</strong> ${esc(p.vibe)}</p></div>`).join('')}</div>`;
        break;
      }

      case 'people:date-ideas': {
        ws.innerHTML = `<div class="card"><div class="card-head"><h3 class="card-title">Date &amp; Solo-Date Ideas</h3><button class="btn sm primary" id="randDate" type="button">🎲 Pick One</button></div><div class="check-list">${state.people.dates.map(d=>`<div class="check-item ${d.done?'done':''}"><button class="check-circle ${d.done?'checked':''}" data-dt="${d.id}" type="button">✓</button><span class="check-text">${esc(d.text)}</span><span class="badge neutral">${esc(d.cat)}</span></div>`).join('')}</div></div>`;
        ws.querySelector('#randDate').onclick = () => { const p = state.people.dates[Math.floor(Math.random()*state.people.dates.length)]; toast('Date idea: ' + p.text + ' ♡'); };
        ws.querySelectorAll('[data-dt]').forEach(b => b.onclick = () => { const it = state.people.dates.find(x=>x.id===b.dataset.dt); it.done=!it.done; saveState(); renderAll(); });
        break;
      }

      /* ---------- 09 ADVENTURES (5) ---------- */
      case 'adventures:places': {
        ws.innerHTML = `<div class="card"><h3 class="card-title" style="margin-bottom:10px;">Places &amp; Dream Spots</h3><div class="check-list">${state.adventures.places.map(p=>`<div class="check-item ${p.visited?'done':''}"><button class="check-circle ${p.visited?'checked':''}" data-pl="${p.id}" type="button">✓</button><span class="check-text">${esc(p.name)}</span><span class="badge">${esc(p.tag)}</span></div>`).join('')}</div></div>`;
        ws.querySelectorAll('[data-pl]').forEach(b => b.onclick = () => { const it = state.adventures.places.find(x=>x.id===b.dataset.pl); it.visited=!it.visited; saveState(); renderAll(); });
        break;
      }

      case 'adventures:trip-plans': {
        ws.innerHTML = `<div class="card hero-card"><div class="card-head"><h3 class="card-title">${esc(state.adventures.tripName)}</h3><span class="badge gold">Itinerary</span></div><div class="check-list">${state.adventures.tripDays.map(d=>`<div class="check-item"><span class="badge">${esc(d.day)}</span><span class="check-text">${esc(d.plan)}</span></div>`).join('')}</div></div>`;
        break;
      }

      case 'adventures:packing': {
        const done = state.adventures.packing.filter(x=>x.done).length;
        ws.innerHTML = `<div class="card"><div class="card-head"><h3 class="card-title">Packing Checklist</h3><span class="badge sage">${done}/${state.adventures.packing.length} packed</span></div><div class="check-list">${state.adventures.packing.map(p=>`<div class="check-item ${p.done?'done':''}"><button class="check-circle ${p.done?'checked':''}" data-pk="${p.id}" type="button">✓</button><span class="check-text">${esc(p.item)}</span><span class="badge neutral">${esc(p.cat)}</span></div>`).join('')}</div></div>`;
        ws.querySelectorAll('[data-pk]').forEach(b => b.onclick = () => { const it = state.adventures.packing.find(x=>x.id===b.dataset.pk); it.done=!it.done; saveState(); renderAll(); });
        break;
      }

      case 'adventures:memories': {
        ws.innerHTML = `<div class="grid-2">${state.adventures.memories.map(m=>`<div class="card tint"><div class="card-head"><h3 class="card-title">${esc(m.place)}</h3><span class="badge gold">${esc(m.date)}</span></div><p style="margin:0;color:var(--ink-soft);">${esc(m.story)}</p></div>`).join('')}</div>`;
        break;
      }

      case 'adventures:weekend': {
        ws.innerHTML = `<div class="card"><h3 class="card-title" style="margin-bottom:10px;">Slow Weekend Ideas</h3><div class="check-list">${state.adventures.weekends.map(w=>`<div class="check-item"><span class="check-text">✿ ${esc(w.text)}</span></div>`).join('')}</div></div>`;
        break;
      }

      /* ---------- 10 HOME (6) ---------- */
      case 'home:cleaning': {
        ws.innerHTML = `<div class="card"><h3 class="card-title" style="margin-bottom:10px;">Calm Home Cleaning Rhythm</h3><div class="check-list">${state.home.cleaning.map(c=>`<div class="check-item ${c.done?'done':''}"><button class="check-circle ${c.done?'checked':''}" data-cl="${c.id}" type="button">✓</button><span class="badge neutral">${esc(c.freq)}</span><span class="check-text">${esc(c.text)}</span></div>`).join('')}</div></div>`;
        ws.querySelectorAll('[data-cl]').forEach(b => b.onclick = () => { const it = state.home.cleaning.find(x=>x.id===b.dataset.cl); it.done=!it.done; saveState(); renderAll(); });
        break;
      }

      case 'home:fix-it': {
        ws.innerHTML = `<div class="card"><h3 class="card-title" style="margin-bottom:10px;">Home Fix-It Log</h3><div class="check-list">${state.home.fixIt.map(f=>`<div class="check-item ${f.done?'done':''}"><button class="check-circle ${f.done?'checked':''}" data-fx="${f.id}" type="button">✓</button><span class="check-text">${esc(f.item)}</span><span class="badge">${esc(f.priority)}</span></div>`).join('')}</div></div>`;
        ws.querySelectorAll('[data-fx]').forEach(b => b.onclick = () => { const it = state.home.fixIt.find(x=>x.id===b.dataset.fx); it.done=!it.done; saveState(); renderAll(); });
        break;
      }

      case 'home:car': {
        ws.innerHTML = `<div class="card"><h3 class="card-title" style="margin-bottom:10px;">Car Care &amp; Service</h3><div class="check-list">${state.home.car.map(c=>`<div class="check-item"><span class="check-text">${esc(c.item)}</span><span class="badge gold">${esc(c.due)}</span><span class="badge sage">${esc(c.status)}</span></div>`).join('')}</div></div>`;
        break;
      }

      case 'home:pets': {
        const pet = state.home.pet;
        ws.innerHTML = `
          <div class="card hero-card">
            <div class="card-head"><div><h3 class="card-title">🐾 ${esc(pet.name)}</h3><p class="card-sub">${esc(pet.kind)} · ${esc(pet.vet)}</p></div><span class="badge sage">Beloved Pet</span></div>
            <div class="check-list">${pet.tasks.map(t=>`<div class="check-item ${t.done?'done':''}"><button class="check-circle ${t.done?'checked':''}" data-pet="${t.id}" type="button">✓</button><span class="check-text">${esc(t.text)}</span></div>`).join('')}</div>
          </div>
        `;
        ws.querySelectorAll('[data-pet]').forEach(b => b.onclick = () => { const it = state.home.pet.tasks.find(x=>x.id===b.dataset.pet); it.done=!it.done; saveState(); renderAll(); });
        break;
      }

      case 'home:plants': {
        ws.innerHTML = `
          <div class="grid-3">
            ${state.home.plants.map(p => `
              <div class="card">
                <div class="card-head"><h3 class="card-title">🌿 ${esc(p.name)}</h3><span class="badge sage">Every ${p.every}d</span></div>
                <p class="card-sub" style="margin-bottom:12px;">Light: ${esc(p.light)} · Watered: ${esc(p.lastWatered)}</p>
                <button class="btn sm sage" data-plt="${p.id}" type="button">❀ Watered Today</button>
              </div>
            `).join('')}
          </div>
        `;
        ws.querySelectorAll('[data-plt]').forEach(b => b.onclick = () => { const p = state.home.plants.find(x=>x.id===b.dataset.plt); p.lastWatered = 'Just now'; saveState(); renderAll(); toast(p.name + ' watered ❀'); });
        break;
      }

      case 'home:passwords': {
        if (!pinUnlocked) {
          ws.innerHTML = `
            <div class="card pin-box">
              <span class="badge">🔒 LOCAL PIN VAULT</span>
              <h3 class="card-title" style="margin-top:10px;">Enter 4-Digit PIN</h3>
              <p class="card-sub">Default sample PIN: <strong>${esc(state.settings.pin)}</strong> (stored 100% locally)</p>
              <div class="pin-dots">
                ${[0,1,2,3].map(i=>`<span class="pin-dot ${i < pinBuffer.length ? 'filled' : ''}"></span>`).join('')}
              </div>
              <div class="pin-pad">
                ${['1','2','3','4','5','6','7','8','9','C','0','⌫'].map(k=>`<button class="pin-key" data-pk="${k}" type="button">${k}</button>`).join('')}
              </div>
            </div>
          `;
          ws.querySelectorAll('[data-pk]').forEach(b => b.onclick = () => {
            const k = b.dataset.pk;
            if (k === 'C') pinBuffer = '';
            else if (k === '⌫') pinBuffer = pinBuffer.slice(0, -1);
            else if (pinBuffer.length < 4) pinBuffer += k;
            if (pinBuffer.length === 4) {
              if (pinBuffer === state.settings.pin) { pinUnlocked = true; pinBuffer = ''; toast('Vault unlocked 🔓'); }
              else { pinBuffer = ''; toast('Incorrect PIN — try ' + state.settings.pin); }
            }
            renderAll();
          });
        } else {
          ws.innerHTML = `
            <div class="card">
              <div class="card-head">
                <div><h3 class="card-title">🔓 Private Password Vault</h3><p class="card-sub">Stored only in this browser — never sent online</p></div>
                <button class="btn sm" id="lockVaultBtn" type="button">🔒 Lock Vault</button>
              </div>
              <div class="check-list">
                ${state.home.passwords.map(p=>`<div class="check-item"><span class="check-text"><strong>${esc(p.site)}</strong> · ${esc(p.user)} · <code>${esc(p.secret)}</code></span><button class="btn ghost sm" data-dpw="${p.id}" type="button">✕</button></div>`).join('')}
              </div>
              <form class="inline-form" id="pwForm">
                <input class="input" name="site" placeholder="Service / Wi-Fi" required />
                <input class="input" name="user" placeholder="Username" required />
                <input class="input" name="secret" placeholder="Password" required />
                <button class="btn primary" type="submit">Save</button>
              </form>
            </div>
          `;
          ws.querySelector('#lockVaultBtn').onclick = () => { pinUnlocked = false; renderAll(); };
          ws.querySelectorAll('[data-dpw]').forEach(b => b.onclick = () => { state.home.passwords = state.home.passwords.filter(x=>x.id!==b.dataset.dpw); saveState(); renderAll(); });
          ws.querySelector('#pwForm').onsubmit = (e) => { e.preventDefault(); state.home.passwords.push({id:uid(), site:e.target.site.value, user:e.target.user.value, secret:e.target.secret.value}); saveState(); renderAll(); };
        }
        break;
      }
    }
  }

  /* =========================================================
     MODALS: QUICK GUIDE (?) & SETTINGS / SYNC / THEMES
     ========================================================= */
  function openQuickGuide() {
    openModal('Welcome to Petal 2027 ✿', `
      <p style="margin-top:0;color:var(--ink-soft);">Your entire 2027 soft-life dashboard — <strong>10 Life Areas, 58 Interactive Pages</strong>, 100% private in your browser.</p>
      <div class="check-list" style="margin:14px 0;">
        <div class="check-item"><span class="badge">1</span><span class="check-text"><strong>Add to Home Screen:</strong> On iPhone Safari tap Share → Add to Home Screen. On Android/Desktop Chrome tap Install App. Works 100% offline!</span></div>
        <div class="check-item"><span class="badge">2</span><span class="check-text"><strong>6 Aesthetic Themes:</strong> Tap the color wheel icon in the top bar or open Settings to switch between Rose Petal, Matcha Garden, Peach Blossom, Berry Velvet, Warm Terracotta &amp; Midnight Plum Dark Mode.</span></div>
        <div class="check-item"><span class="badge">3</span><span class="check-text"><strong>Device Transfer Sync:</strong> In Settings, generate a <code>PT27:</code> Sync Code or export a <code>.JSON</code> backup to move your data to any phone, iPad, or laptop.</span></div>
      </div>
    `);
  }

  function openSettings() {
    openModal('Settings, Themes & Sync ⚙', `
      <div style="display:flex;flex-direction:column;gap:16px;">
        <div class="grid-2">
          <div>
            <label style="font-size:12px;font-weight:700;color:var(--ink-soft);">Your Name</label>
            <input class="input" id="setName" value="${esc(state.settings.name)}" style="margin-top:4px;" />
          </div>
          <div>
            <label style="font-size:12px;font-weight:700;color:var(--ink-soft);">Currency</label>
            <select class="select" id="setCur" style="margin-top:4px;">
              ${window.PETAL_CURRENCIES.map(c=>`<option value="${c}" ${state.settings.currency===c?'selected':''}>${c}</option>`).join('')}
            </select>
          </div>
        </div>

        <div>
          <label style="font-size:12px;font-weight:700;color:var(--ink-soft);">6 Aesthetic Themes (Zero Blue)</label>
          <div class="theme-grid">
            ${window.PETAL_THEMES.map(t => `
              <button class="theme-opt ${state.settings.theme===t.id?'active':''}" data-set-theme="${t.id}" type="button">
                <div class="theme-swatches">${t.swatches.map(s=>`<span style="background:${s};"></span>`).join('')}</div>
                <div><div>${t.name}</div><div style="font-size:10.5px;color:var(--ink-muted);font-weight:500;">${t.sub}</div></div>
              </button>
            `).join('')}
          </div>
        </div>

        <div class="card tint" style="padding:14px;">
          <div style="font-weight:700;font-size:13px;margin-bottom:6px;">Offline Device Sync Code (PT27:)</div>
          <div style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:8px;">
            <button class="btn sm primary" id="genSyncBtn" type="button">Generate &amp; Copy Code</button>
            <button class="btn sm" id="exportJsonBtn" type="button">Download .JSON Backup</button>
          </div>
          <form class="inline-form" id="importSyncForm" style="margin-top:6px;">
            <input class="input" name="code" placeholder="Paste PT27:... sync code here" />
            <button class="btn sm" type="submit">Restore</button>
          </form>
        </div>

        <div style="display:flex;gap:8px;flex-wrap:wrap;justify-content:space-between;border-top:1px solid var(--border);padding-top:12px;">
          <button class="btn sm" id="resetBlankBtn" type="button">Reset / Start Blank</button>
          <button class="btn sm" id="loadSampleBtn" type="button">Reload Sample Data</button>
        </div>
      </div>
    `);

    document.getElementById('setName').onchange = (e) => { state.settings.name = e.target.value.trim() || 'Maya'; saveState(); renderAll(); };
    document.getElementById('setCur').onchange = (e) => { state.settings.currency = e.target.value; saveState(); renderAll(); toast('Currency updated to ' + e.target.value); };
    document.querySelectorAll('[data-set-theme]').forEach(b => b.onclick = () => {
      applyTheme(b.dataset.setTheme);
      document.querySelectorAll('[data-set-theme]').forEach(x => x.classList.toggle('active', x === b));
      toast('Theme switched ✨');
    });
    document.getElementById('genSyncBtn').onclick = () => {
      const code = 'PT27:' + btoa(unescape(encodeURIComponent(JSON.stringify(state))));
      navigator.clipboard?.writeText(code);
      toast('PT27 Sync Code copied to clipboard ✨');
    };
    document.getElementById('importSyncForm').onsubmit = (e) => {
      e.preventDefault();
      const val = e.target.code.value.trim();
      if (!val.startsWith('PT27:')) { toast('Code must start with PT27:'); return; }
      try {
        state = JSON.parse(decodeURIComponent(escape(atob(val.slice(5)))));
        applyTheme(state.settings.theme || 'rose-petal');
        saveState(); closeModal(); renderAll(); toast('Synced from PT27 code ✨');
      } catch (_) { toast('Invalid sync code'); }
    };
    document.getElementById('exportJsonBtn').onclick = () => {
      const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' });
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = 'petal-2027-backup.json';
      a.click();
    };
    document.getElementById('resetBlankBtn').onclick = () => {
      state = window.petalBlankData(); saveState(); closeModal(); renderAll(); toast('Fresh blank slate ready ✿');
    };
    document.getElementById('loadSampleBtn').onclick = () => {
      state = window.petalDefaultData(); saveState(); closeModal(); renderAll(); toast('Sample 2027 data restored ✨');
    };
  }

  function renderAll() {
    renderNav();
    renderHeaderAndSubtabs();
    renderWorkspace();
  }

  // Boot
  applyTheme(state.settings.theme || 'rose-petal');
  if (IS_DEMO) {
    document.getElementById('demoBanner').classList.remove('hidden');
    document.getElementById('demoInfoBtn').onclick = () => showDemoLockModal({ name: 'Full Petal 2027', pages: Array(58) });
  }

  document.getElementById('brandHomeBtn').onclick = () => { currentArea = 'today'; currentPage = 'my-day'; renderAll(); };
  document.getElementById('guideBtn').onclick = openQuickGuide;
  document.getElementById('settingsBtn').onclick = openSettings;
  document.getElementById('quickThemeBtn').onclick = () => {
    const idx = window.PETAL_THEMES.findIndex(t => t.id === state.settings.theme);
    const next = window.PETAL_THEMES[(idx + 1) % window.PETAL_THEMES.length];
    applyTheme(next.id);
    toast('Theme: ' + next.name);
  };
  document.getElementById('modalCloseBtn').onclick = closeModal;
  document.getElementById('modalBackdrop').onclick = (e) => { if (e.target.id === 'modalBackdrop') closeModal(); };

  if ('serviceWorker' in navigator && location.protocol.startsWith('http')) {
    navigator.serviceWorker.register('./sw.js').catch(() => {});
  }

  renderAll();
})();
