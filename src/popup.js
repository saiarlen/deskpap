/* deskpap v2 Popup — Sleek Quick Desk with Project Switcher */
(function () {
  'use strict';

  const Store = window.DeskpapStore;
  const Drive = window.DeskpapDrive;
  const Voice = window.DeskpapVoice;
  const root = document.getElementById('popup-app');

  let data = null;
  let captureType = 'todo'; // todo | text
  let addingProject = false;
  let hideDone = false;
  let syncState = 'idle'; // idle | syncing | error
  let syncLabel = 'Synced';

  const ICONS = {
    logo: '<svg class="brand-logo-svg" viewBox="0 0 24 24" fill="none" aria-hidden="true"><rect x="3.5" y="2.5" width="17" height="19" rx="3" fill="var(--accent)"/><line x1="8.5" y1="2.5" x2="8.5" y2="21.5" stroke="var(--accent-ink)" stroke-width="1.5" stroke-opacity="0.32"/><path d="M14 2.5h3.5v6.8l-1.75-1.35L14 9.3V2.5Z" fill="var(--accent-ink)"/></svg>',
    sun: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M4.93 4.93l1.41 1.41m11.32 11.32 1.41 1.41M2 12h2m16 0h2M4.93 19.07l1.41-1.41m11.32-11.32 1.41-1.41"/></svg>',
    moon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8Z"/></svg>',
    panel: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="4" width="18" height="16" rx="2"/><path d="M15 4v16"/></svg>',
    expand: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M15 3h6v6M9 21H3v-6M21 3l-7 7M3 21l7-7"/></svg>',
    plus: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M12 5v14M5 12h14"/></svg>',
    mic: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="2" width="6" height="12" rx="3"/><path d="M5 10v2a7 7 0 0 0 14 0v-2M12 19v3M8 22h8"/></svg>',
    sync: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12a9 9 0 0 0-9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/><path d="M3 3v5h5"/><path d="M3 12a9 9 0 0 0 9 9 9.75 9.75 0 0 0 6.74-2.74L21 16"/><path d="M16 16h5v5"/></svg>'
  };

  const voice = Voice && Voice.isSupported()
    ? Voice.createSession({
        getTarget: () => document.getElementById('quick-input'),
        onUpdate: (el) => { el.focus(); },
        onStateChange: (on) => {
          const btn = root.querySelector('[data-action="toggle-voice"]');
          if (btn) {
            btn.classList.toggle('listening', on);
            btn.setAttribute('aria-pressed', on ? 'true' : 'false');
            btn.title = on ? 'Stop voice typing (Alt+V)' : 'Voice type (Alt+V)';
          }
        },
        onNeedTabSetup: async () => {
          if (chrome.tabs) {
            const micUrl = chrome.runtime.getURL('fullpage.html?mic=1');
            const existing = await chrome.tabs.query({ url: chrome.runtime.getURL('fullpage.html*') });
            if (existing && existing[0]) {
              await chrome.tabs.update(existing[0].id, { active: true, url: micUrl });
            } else if (chrome.tabs.create) {
              await chrome.tabs.create({ url: micUrl });
            }
            window.close();
          }
        },
        onError: (msg) => {
          const inp = document.getElementById('quick-input');
          if (inp) inp.placeholder = msg;
        }
      })
    : null;

  function esc(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function activeProjectId() {
    return (data && data.settings && data.settings.activeProjectId) || 'all';
  }

  function applyTheme() {
    if (!data) return;
    document.documentElement.setAttribute('data-theme', data.settings.theme === 'obsidian' ? 'obsidian' : 'paper');
    document.documentElement.setAttribute('data-accent', data.settings.accent || 'indigo');
  }

  function getFilteredTodos() {
    const pid = activeProjectId();
    const today = Store.todayIso();
    const list = [];
    for (const n of data.notes) {
      if (n.archived) continue;
      if (pid !== 'all' && n.projectId !== pid) continue;
      // Show today's todos and any open todos from the active project
      const isToday = n.date === today;
      for (const b of n.blocks) {
        if (b.type === 'todo' && b.text.trim() && (isToday || !b.done)) {
          list.push({
            noteId: n.id,
            blockId: b.id,
            text: b.text,
            done: b.done,
            priority: Boolean(b.priority),
            date: n.date,
            projectId: n.projectId
          });
        }
      }
    }
    list.sort((a, b) => Number(b.priority) - Number(a.priority));
    return list;
  }

  async function runSync() {
    syncState = 'syncing';
    syncLabel = 'Syncing…';
    const inp0 = document.getElementById('quick-input');
    const draft0 = inp0 ? inp0.value : '';
    const hadFocus = document.activeElement === inp0;
    render();
    if (draft0) { const n = document.getElementById('quick-input'); if (n) n.value = draft0; }
    if (hadFocus) document.getElementById('quick-input')?.focus();
    try {
      const { data: merged } = await Store.syncWithChrome(data);
      data = merged;
      if (Drive && Drive.isConfigured() && (await Drive.isConnected())) {
        data = await Drive.syncNow(data, false);
      }
      syncState = 'idle';
      syncLabel = 'Synced';
    } catch (e) {
      syncState = 'error';
      syncLabel = 'Offline';
    }
    const inp1 = document.getElementById('quick-input');
    const draft1 = inp1 ? inp1.value : draft0;
    const hadFocus1 = document.activeElement === inp1 || hadFocus;
    render();
    if (draft1) { const n = document.getElementById('quick-input'); if (n) n.value = draft1; }
    if (hadFocus1) document.getElementById('quick-input')?.focus();
  }

  let ignoreLocalChange = false;
  let syncPending = false;

  async function saveAndSync() {
    syncState = 'syncing';
    syncLabel = 'Syncing…';
    syncPending = true;
    ignoreLocalChange = true;
    await Store.saveLocal(data);
    setTimeout(() => { ignoreLocalChange = false; }, 120);
    Store.syncWithChrome(data)
      .then(({ data: merged }) => {
        data = merged;
        syncPending = false;
        syncState = 'idle';
        syncLabel = 'Synced';
        const btns = root.querySelectorAll('[data-action="sync-now"]');
        btns.forEach((btn) => {
          btn.classList.remove('syncing');
          const dot = btn.querySelector('.sync-dot');
          const txt = btn.querySelector('[data-sync-label]');
          if (dot) dot.className = 'sync-dot';
          if (txt) txt.textContent = 'Synced';
        });
      })
      .catch(() => {
        syncPending = false;
        syncState = 'error';
        syncLabel = 'Offline';
      });
  }

  window.addEventListener('pagehide', () => {
    if (voice) voice.stop();
    if (syncPending && chrome.runtime && chrome.runtime.sendMessage) {
      chrome.runtime.sendMessage({ type: 'deskpap-sync' }).catch(() => {});
    }
  });

  async function quickAdd(rawText) {
    if (voice) voice.stop();
    const text = rawText.trim();
    if (!text) return;
    const today = Store.todayIso();
    const now = Date.now();
    const targetProject = activeProjectId() !== 'all' ? activeProjectId() : 'general';

    if (captureType === 'todo') {
      const target = Store.getOrCreateChecklist(data, targetProject, today);
      target.blocks.unshift({ id: Store.makeId('b'), type: 'todo', text, done: false, priority: false, kind: 'idea', lang: 'text' });
      target.updatedAt = now;
    } else {
      data.notes.unshift({
        id: Store.makeId('n'),
        projectId: targetProject,
        section: 'daily',
        date: today,
        title: '',
        blocks: [{ id: Store.makeId('b'), type: 'text', text, done: false, priority: false, kind: 'idea', lang: 'text' }],
        tags: [],
        sourceUrl: null,
        pinned: false,
        archived: false,
        updatedAt: now
      });
    }

    await saveAndSync();
    render();
    document.getElementById('quick-input')?.focus();
  }

  async function addProject(rawName) {
    const name = rawName.trim().slice(0, 32);
    if (!name) { addingProject = false; render(); return; }
    const proj = {
      id: Store.makeId('p'),
      name,
      color: Store.PROJECT_COLORS[data.projects.length % Store.PROJECT_COLORS.length],
      links: [],
      updatedAt: Date.now()
    };
    data.projects.push(proj);
    data.settings.activeProjectId = proj.id;
    data.settings.updatedAt = Date.now();
    addingProject = false;
    await saveAndSync();
    render();
    document.getElementById('quick-input')?.focus();
  }

  function render() {
    const prevList = root.querySelector('.popup-todo-list');
    const prevScroll = prevList ? prevList.scrollTop : 0;
    const prevProjBar = root.querySelector('.popup-proj-scroll');
    const prevProjScroll = prevProjBar ? prevProjBar.scrollLeft : 0;
    applyTheme();
    const pid = activeProjectId();
    const today = Store.todayIso();
    const todos = getFilteredTodos();
    const openCount = todos.filter((t) => !t.done).length;
    const totalCount = todos.length;
    const doneCount = totalCount - openCount;
    const visibleTodos = hideDone ? todos.filter((t) => !t.done) : todos;
    const pct = totalCount ? Math.round((doneCount / totalCount) * 100) : 0;

    const activeProjObj = pid !== 'all' ? Store.getProjectById(data, pid) : null;
    const ho = data.handoff;
    const hasHandoff = ho && ho.note && ho.dismissedAt !== ho.updatedAt;
    const themeIcon = data.settings.theme === 'obsidian' ? ICONS.sun : ICONS.moon;

    const projChips = `
      <button class="proj-chip ${pid === 'all' ? 'active' : ''}" data-action="select-project" data-project="all">All</button>
      ${data.projects.map((p) => `
        <button class="proj-chip ${pid === p.id ? 'active' : ''}" data-action="select-project" data-project="${p.id}">
          <span class="proj-dot" style="background:${esc(p.color)}"></span>
          <span>${esc(p.name)}</span>
        </button>`).join('')}
    `;

    root.innerHTML = `
      <div class="popup-app">
        <header class="popup-head">
          <div class="brand">
            ${ICONS.logo}
            <span class="brand-name">deskpap</span>
          </div>
          <div style="display:flex;align-items:center;gap:5px">
            <span style="font-size:var(--fs-xs);font-weight:var(--fw-semibold);font-variant-numeric:tabular-nums;color:var(--text-secondary);background:var(--surface-muted);box-shadow:var(--shadow-concave);padding:2px 7px;border-radius:4px">${doneCount}/${totalCount}</span>
            <button class="icon-btn ${syncState === 'syncing' ? 'syncing' : ''}" style="width:28px;height:28px" data-action="sync-now" title="Sync with Google">${ICONS.sync}</button>
            <button class="icon-btn" style="width:28px;height:28px" data-action="toggle-theme" title="Toggle theme">${themeIcon}</button>
          </div>
        </header>

        <nav class="popup-proj-bar" aria-label="Projects">
          <div class="popup-proj-scroll">${projChips}</div>
          <button class="proj-add-sticky ${addingProject ? 'active' : ''}" data-action="toggle-add-proj" title="New project" aria-label="New project">${ICONS.plus}</button>
        </nav>

        ${addingProject ? `
          <div class="popup-inline-proj">
            <input type="text" id="popup-proj-input" placeholder="New project name…" maxlength="32">
            <button class="btn btn-sm btn-primary" data-action="confirm-add-proj">Add</button>
            <button class="btn btn-sm btn-ghost" data-action="cancel-add-proj">&times;</button>
          </div>` : ''}

        <main class="popup-body">
          ${hasHandoff ? `
            <div class="callout-banner" style="padding:9px 11px">
              <div class="callout-banner-title" style="font-size:var(--fs-xs)">Last hand-off</div>
              <div class="callout-banner-body" style="font-size:var(--fs-sm)">${esc(ho.note.slice(0, 110))}</div>
            </div>` : ''}

          <div class="composer" style="padding:9px 11px">
            <input type="text" id="quick-input" class="composer-input" placeholder="${captureType === 'todo' ? `Add todo to ${activeProjObj ? activeProjObj.name : 'General'}…` : `Jot note in ${activeProjObj ? activeProjObj.name : 'General'}…`}">
            <div class="composer-bar" style="padding-top:6px">
              <div class="mode-pills">
                <button class="mode-pill ${captureType === 'todo' ? 'active' : ''}" data-action="mode-todo">Todo</button>
                <button class="mode-pill ${captureType === 'text' ? 'active' : ''}" data-action="mode-text">Note</button>
              </div>
              <div style="display:flex;align-items:center;gap:6px">
                ${voice ? `<button class="voice-btn ${voice.isListening() ? 'listening' : ''}" data-action="toggle-voice" aria-pressed="${voice.isListening() ? 'true' : 'false'}" title="${voice.isListening() ? 'Stop voice typing (Alt+V)' : 'Voice type (Alt+V)'}">${ICONS.mic}</button>` : ''}
                <button class="btn btn-xs btn-primary" data-action="submit-quick">Add</button>
              </div>
            </div>
          </div>

          ${totalCount ? `
            <div class="progress-track" style="height:5px;flex-shrink:0"><div class="progress-fill" style="width:${pct}%"></div></div>` : ''}

          <div style="display:flex;align-items:center;justify-content:space-between;font-size:var(--fs-xs);font-weight:var(--fw-semibold);color:var(--text-muted);text-transform:uppercase;letter-spacing:0.06em;flex-shrink:0">
            <span>${activeProjObj ? esc(activeProjObj.name) : 'All Projects'} Checklist</span>
            <span style="display:inline-flex;align-items:center;gap:6px">
              ${doneCount > 0 ? `<button class="btn btn-xs btn-ghost" style="text-transform:none;letter-spacing:0" data-action="toggle-hide-done">${hideDone ? 'Show done' : 'Hide done'}</button>` : ''}
              <span>${openCount} open</span>
            </span>
          </div>

          <div class="popup-todo-list">
            ${visibleTodos.length ? visibleTodos.map((t) => {
              const p = Store.getProjectById(data, t.projectId);
              return `
                <label class="popup-todo ${t.done ? 'done' : ''} ${t.priority ? 'is-priority' : ''}">
                  <input type="checkbox" class="checkbox" style="width:17px;height:17px;margin-top:1px" data-action="toggle" data-note="${t.noteId}" data-block="${t.blockId}" ${t.done ? 'checked' : ''}>
                  <span class="popup-todo-body">
                    <span class="popup-todo-text">${t.priority && !t.done ? '<span style="color:var(--warn);font-weight:var(--fw-bold);margin-right:4px">!</span>' : ''}${esc(t.text)}</span>
                    ${pid === 'all' || t.date !== today ? `
                      <span class="popup-todo-meta">
                        <span class="proj-dot" style="width:6px;height:6px;background:${esc(p.color)}"></span>
                        <span>${esc(p.name)}</span>
                        ${t.date !== today ? `<span>· ${t.date.slice(5)}</span>` : ''}
                      </span>` : ''}
                  </span>
                </label>`;
            }).join('') : `<div style="text-align:center;font-size:var(--fs-sm);color:var(--text-muted);padding:20px 8px">${hideDone && doneCount > 0 ? 'All open todos done — click "Show done" above.' : `No todos in ${activeProjObj ? esc(activeProjObj.name) : 'this view'} yet.`}</div>`}
          </div>
        </main>

        <footer class="popup-dock">
          <button class="btn btn-sm btn-primary" data-action="open-sidepanel" title="Pin deskpap as Side Panel">${ICONS.panel}<span>Pin Panel</span></button>
          <button class="btn btn-sm btn-soft" data-action="open-fullpage" title="Open Full-Tab Desk">${ICONS.expand}<span>Full Desk</span></button>
          <button class="sync-btn ${syncState === 'syncing' ? 'syncing' : ''}" data-action="sync-now" title="Click to sync with Google">
            <span class="sync-dot ${syncState === 'syncing' ? 'syncing' : syncState === 'error' ? 'error' : ''}"></span>
            ${ICONS.sync}
            <span data-sync-label>${syncLabel}</span>
          </button>
        </footer>
      </div>
    `;
    const nextList = root.querySelector('.popup-todo-list');
    if (nextList && prevScroll > 0) nextList.scrollTop = prevScroll;
    const nextProjBar = root.querySelector('.popup-proj-scroll');
    if (nextProjBar && prevProjScroll > 0) nextProjBar.scrollLeft = prevProjScroll;
  }

  function renderPreserveDraft(focusTarget = 'quick-input') {
    const inp = document.getElementById('quick-input');
    const draft = inp ? inp.value : '';
    render();
    const nextInp = document.getElementById('quick-input');
    if (nextInp && draft) nextInp.value = draft;
    document.getElementById(focusTarget)?.focus();
  }

  root.addEventListener('click', async (e) => {
    const btn = e.target.closest('[data-action]');
    if (!btn) return;
    const action = btn.dataset.action;
    if (voice && action !== 'toggle-voice') voice.stop();

    if (action === 'select-project') {
      data.settings.activeProjectId = btn.dataset.project;
      data.settings.updatedAt = Date.now();
      await saveAndSync();
      renderPreserveDraft();
    } else if (action === 'toggle-add-proj') {
      addingProject = !addingProject;
      renderPreserveDraft(addingProject ? 'popup-proj-input' : 'quick-input');
    } else if (action === 'confirm-add-proj') {
      const inp = document.getElementById('popup-proj-input');
      if (inp) await addProject(inp.value);
    } else if (action === 'cancel-add-proj') {
      addingProject = false;
      renderPreserveDraft();
    } else if (action === 'sync-now') {
      await runSync();
    } else if (action === 'toggle-theme') {
      data.settings.theme = data.settings.theme === 'obsidian' ? 'paper' : 'obsidian';
      data.settings.updatedAt = Date.now();
      await saveAndSync();
      renderPreserveDraft();
    } else if (action === 'toggle-hide-done') {
      hideDone = !hideDone;
      renderPreserveDraft();
    } else if (action === 'mode-todo') {
      captureType = 'todo';
      renderPreserveDraft();
    } else if (action === 'mode-text') {
      captureType = 'text';
      renderPreserveDraft();
    } else if (action === 'toggle-voice') {
      if (voice) voice.toggle(data && data.settings ? data.settings.voiceLang : 'en-US');
    } else if (action === 'submit-quick') {
      const inp = document.getElementById('quick-input');
      if (inp) await quickAdd(inp.value);
    } else if (action === 'open-sidepanel') {
      try {
        const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
        if (tab && chrome.sidePanel && chrome.sidePanel.open) {
          await chrome.sidePanel.open({ windowId: tab.windowId });
          window.close();
          return;
        }
      } catch (err) {}
      chrome.tabs.create({ url: chrome.runtime.getURL('fullpage.html') });
      window.close();
    } else if (action === 'open-fullpage') {
      const fullUrl = chrome.runtime.getURL('fullpage.html');
      const existing = await chrome.tabs.query({ url: fullUrl });
      if (existing && existing[0]) {
        await chrome.tabs.update(existing[0].id, { active: true });
      } else {
        await chrome.tabs.create({ url: fullUrl });
      }
      window.close();
    }
  });

  root.addEventListener('change', async (e) => {
    const el = e.target;
    if (el.dataset && el.dataset.action === 'toggle') {
      const note = data.notes.find((n) => n.id === el.dataset.note);
      const blk = note && note.blocks.find((b) => b.id === el.dataset.block);
      if (blk) {
        blk.done = el.checked;
        note.updatedAt = Date.now();
        await saveAndSync();
        render();
      }
    }
  });

  root.addEventListener('keydown', async (e) => {
    if (e.target.id === 'quick-input' && e.key === 'Enter') {
      e.preventDefault();
      await quickAdd(e.target.value);
    } else if (e.target.id === 'popup-proj-input' && e.key === 'Enter') {
      e.preventDefault();
      await addProject(e.target.value);
    }
  });

  window.addEventListener('keydown', (e) => {
    if (e.altKey && e.key.toLowerCase() === 'v') {
      e.preventDefault();
      if (voice) voice.toggle(data && data.settings ? data.settings.voiceLang : 'en-US');
    }
  });

  if (chrome.storage && chrome.storage.onChanged) {
    chrome.storage.onChanged.addListener((changes, area) => {
      if (ignoreLocalChange) return;
      if (area === 'local' && changes.deskpap_data && changes.deskpap_data.newValue) {
        data = Store.normalizeData(changes.deskpap_data.newValue);
        const ae = document.activeElement;
        const busy = (ae && (ae.tagName === 'INPUT' || ae.tagName === 'TEXTAREA')) || (voice && voice.isListening());
        if (!busy) {
          render();
        }
      }
    });
  }

  (async function init() {
    data = await Store.loadLocal();
    render();
    document.getElementById('quick-input')?.focus();
    // Preserve typed input across silent background sync
    Store.syncWithChrome(data).then(({ data: merged }) => {
      const inp = document.getElementById('quick-input');
      const typed = inp ? inp.value : '';
      const hadFocus = document.activeElement === inp;
      const selStart = inp ? inp.selectionStart : 0;
      const selEnd = inp ? inp.selectionEnd : 0;
      data = merged;
      if (!addingProject && !(voice && voice.isListening())) {
        render();
        const nextInp = document.getElementById('quick-input');
        if (nextInp && typed) {
          nextInp.value = typed;
          if (hadFocus) { nextInp.focus(); nextInp.setSelectionRange(selStart, selEnd); }
        } else if (nextInp && hadFocus) {
          nextInp.focus();
        }
      }
    }).catch(() => {});
  })();
})();
