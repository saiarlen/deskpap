/* deskpap v2 — Responsive Shared Controller (Side Panel + Full-Tab Desk) */
(function () {
  'use strict';

  const Store = window.DeskpapStore;
  const Drive = window.DeskpapDrive;
  const Voice = window.DeskpapVoice;
  const isFullPage = document.body.classList.contains('view-fullpage');

  const ICONS = {
    logo: '<svg class="brand-logo-svg" viewBox="0 0 24 24" fill="none" aria-hidden="true"><rect x="3.5" y="2.5" width="17" height="19" rx="3" fill="var(--accent)"/><line x1="8.5" y1="2.5" x2="8.5" y2="21.5" stroke="var(--accent-ink)" stroke-width="1.5" stroke-opacity="0.32"/><path d="M14 2.5h3.5v6.8l-1.75-1.35L14 9.3V2.5Z" fill="var(--accent-ink)"/></svg>',
    today: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="4" width="18" height="18" rx="3"/><path d="M16 2v4M8 2v4M3 10h18"/></svg>',
    folder: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2Z"/></svg>',
    layers: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 6h16M4 12h16M4 18h10"/></svg>',
    pin: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 17v5M9 10.76a2 2 0 0 1-1.11 1.79l-1.78.9A2 2 0 0 0 5 15.24V16h14v-.76a2 2 0 0 0-1.11-1.79l-1.78-.9A2 2 0 0 1 15 10.76V6h1a2 2 0 0 0 0-4H8a2 2 0 0 0 0 4h1v4.76Z"/></svg>',
    search: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>',
    sun: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M4.93 4.93l1.41 1.41m11.32 11.32 1.41 1.41M2 12h2m16 0h2M4.93 19.07l1.41-1.41m11.32-11.32 1.41-1.41"/></svg>',
    moon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8Z"/></svg>',
    expand: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M15 3h6v6M9 21H3v-6M21 3l-7 7M3 21l7-7"/></svg>',
    panel: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="4" width="18" height="16" rx="2"/><path d="M15 4v16"/></svg>',
    popup: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="4" y="4" width="16" height="16" rx="2"/><path d="M4 9h16"/></svg>',
    settings: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9c.26.6.85 1 1.51 1H21a2 2 0 1 1 0 4h-.09c-.66 0-1.25.4-1.51 1Z"/></svg>',
    trash: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 6h18M8 6V4h8v2m3 0-1 14H6L5 6"/></svg>',
    plus: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><path d="M12 5v14M5 12h14"/></svg>',
    chevL: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="m15 18-6-6 6-6"/></svg>',
    chevR: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="m9 18 6-6-6-6"/></svg>',
    handoff: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M5 12h14M13 5l7 7-7 7"/></svg>',
    sync: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12a9 9 0 0 0-9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/><path d="M3 3v5h5"/><path d="M3 12a9 9 0 0 0 9 9 9.75 9.75 0 0 0 6.74-2.74L21 16"/><path d="M16 16h5v5"/></svg>',
    mic: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="2" width="6" height="12" rx="3"/><path d="M5 10v2a7 7 0 0 0 14 0v-2M12 19v3M8 22h8"/></svg>',
    google: '<svg viewBox="0 0 24 24"><path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/><path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/><path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l3.66-2.84z"/><path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/></svg>'
  };

  let state = {
    data: null,
    view: 'today', // today | projects | all | pinned
    activeDate: Store.todayIso(),
    activeTag: null,
    allFilter: 'all', // all | todos | code | bugs | pinned | archived
    inlineSearch: '',
    composerType: 'todo', // todo | text | code | callout
    syncStatus: 'idle',
    syncMessage: 'Synced',
    modal: null, // null | 'search' | 'wrapup' | 'settings' | 'new-project' | 'add-link' | 'templates'
    searchQuery: '',
    newProjColor: Store.PROJECT_COLORS[0],
    chromeUsage: { used: 0, max: 102400 },
    chromeEmail: '',
    driveConnected: false
  };

  let saveTimer = null;
  let syncTimer = null;
  let toastTimer = null;
  let remoteSyncPullTimer = null;
  let ignoreStorageEvent = false;
  let dragInfo = null;
  const sessionVisibleNotes = new Set();

  const root = document.getElementById('app');

  function esc(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function safeUrl(raw) {
    try {
      const u = new URL(String(raw || ''));
      if (u.protocol === 'http:' || u.protocol === 'https:') return u.href;
    } catch (e) {}
    return '';
  }

  function isUserTyping() {
    const ae = document.activeElement;
    return Boolean((ae && (ae.tagName === 'TEXTAREA' || ae.tagName === 'INPUT')) || (voice && voice.isListening()));
  }

  const voice = Voice && Voice.isSupported()
    ? Voice.createSession({
        getTarget: () => document.getElementById('composer-input'),
        onUpdate: (el) => { autoResize(el); el.focus(); },
        onStateChange: (on) => {
          const btn = root.querySelector('[data-action="toggle-voice"]');
          if (btn) {
            btn.classList.toggle('listening', on);
            btn.setAttribute('aria-pressed', on ? 'true' : 'false');
            btn.title = on ? 'Stop voice typing (Alt+V)' : 'Voice type (Alt+V)';
          }
          if (on) showToast('Listening… speak now (Alt+V to stop)');
        },
        onNeedTabSetup: async () => {
          if (isFullPage) {
            showToast('Enable Microphone in Chrome site settings for deskpap');
            return;
          }
          if (chrome.tabs) {
            const micUrl = chrome.runtime.getURL('fullpage.html?mic=1');
            const existing = await chrome.tabs.query({ url: chrome.runtime.getURL('fullpage.html*') });
            if (existing && existing[0]) {
              await chrome.tabs.update(existing[0].id, { active: true, url: micUrl });
            } else if (chrome.tabs.create) {
              await chrome.tabs.create({ url: micUrl });
            }
          }
          showToast('Click Allow Microphone in the Full Desk tab');
        },
        onError: (msg) => showToast(msg)
      })
    : null;

  function activeProjectId() {
    return (state.data && state.data.settings && state.data.settings.activeProjectId) || 'all';
  }

  function applyTheme() {
    if (!state.data) return;
    document.documentElement.setAttribute('data-theme', state.data.settings.theme === 'obsidian' ? 'obsidian' : 'paper');
    document.documentElement.setAttribute('data-accent', state.data.settings.accent || 'indigo');
  }

  function showToast(msg) {
    let el = document.getElementById('deskpap-toast');
    if (!el) {
      el = document.createElement('div');
      el.id = 'deskpap-toast';
      el.className = 'toast';
      document.body.appendChild(el);
    }
    el.textContent = msg;
    el.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove('show'), 2200);
  }

  function formatRelTime(ts) {
    if (!ts) return 'just now';
    const sec = Math.floor((Date.now() - ts) / 1000);
    if (sec < 10) return 'just now';
    if (sec < 60) return `${sec}s ago`;
    const min = Math.floor(sec / 60);
    if (min < 60) return `${min}m ago`;
    const hr = Math.floor(min / 60);
    if (hr < 24) return `${hr}h ago`;
    return new Date(ts).toLocaleDateString();
  }

  function formatDateHeading(iso) {
    const today = Store.todayIso();
    if (iso === today) return 'Today';
    if (iso === Store.todayIso(-1)) return 'Yesterday';
    if (iso === Store.todayIso(1)) return 'Tomorrow';
    const d = new Date(iso + 'T12:00:00');
    return d.toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' });
  }

  function shiftDate(iso, delta) {
    const d = new Date(iso + 'T12:00:00');
    d.setDate(d.getDate() + delta);
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  }

  function updateStatusBars() {
    root.querySelectorAll('[data-sync-dot]').forEach((dot) => {
      dot.className = 'sync-dot' + (state.syncStatus === 'syncing' ? ' syncing' : state.syncStatus === 'error' ? ' error' : '');
    });
    root.querySelectorAll('[data-sync-text]').forEach((txt) => {
      txt.textContent = state.syncMessage;
    });
    root.querySelectorAll('[data-action="force-sync"].icon-btn').forEach((btn) => {
      btn.classList.toggle('syncing', state.syncStatus === 'syncing');
    });
  }

  function setSyncState(status, message) {
    state.syncStatus = status;
    state.syncMessage = message;
    updateStatusBars();
  }

  function flushPendingSave() {
    const hadPending = Boolean(saveTimer || syncTimer);
    if (!hadPending || !state.data) return;
    if (saveTimer) {
      clearTimeout(saveTimer);
      saveTimer = null;
      Store.saveLocal(state.data).catch(() => {});
    }
    if (syncTimer) {
      clearTimeout(syncTimer);
      syncTimer = null;
      if (chrome.runtime && chrome.runtime.sendMessage) {
        chrome.runtime.sendMessage({ type: 'deskpap-sync' }).catch(() => {});
      }
    }
  }

  function scheduleSaveAndSync() {
    clearTimeout(saveTimer);
    setSyncState('syncing', 'Saving…');
    saveTimer = setTimeout(async () => {
      saveTimer = null;
      try {
        ignoreStorageEvent = true;
        await Store.saveLocal(state.data);
        setTimeout(() => { ignoreStorageEvent = false; }, 120);
        setSyncState('idle', `Saved · ${formatRelTime(Date.now())}`);
      } catch (e) {
        ignoreStorageEvent = false;
        setSyncState('error', 'Save failed');
      }
    }, 200);

    clearTimeout(syncTimer);
    syncTimer = setTimeout(() => {
      syncTimer = null;
      runSyncCycle(false);
    }, 1300);
  }

  function stateSignature(d) {
    if (!d) return '';
    return JSON.stringify([
      (d.notes || []).map((n) => `${n.id}:${n.updatedAt}:${n.projectId}:${n.pinned}:${Boolean(n.archived)}`),
      (d.projects || []).map((p) => `${p.id}:${p.name}:${(p.links || []).length}:${p.updatedAt}`),
      (d.templates || []).map((t) => `${t.id}:${t.updatedAt}`),
      d.handoff ? d.handoff.updatedAt : 0,
      d.settings ? `${d.settings.theme}:${d.settings.accent}:${d.settings.updatedAt}` : ''
    ]);
  }

  async function runSyncCycle(interactiveDrive = false) {
    if (saveTimer) {
      clearTimeout(saveTimer);
      saveTimer = null;
      await Store.saveLocal(state.data).catch(() => {});
    }
    if (syncTimer) {
      clearTimeout(syncTimer);
      syncTimer = null;
    }
    const beforeSig = stateSignature(state.data);
    setSyncState('syncing', 'Syncing…');
    try {
      ignoreStorageEvent = true;
      const { data, pushRes } = await Store.syncWithChrome(state.data);
      state.data = data;
      state.chromeUsage = await Store.getChromeSyncUsage();

      if (Drive.isConfigured() && (interactiveDrive || (await Drive.isConnected()))) {
        try {
          state.data = await Drive.syncNow(state.data, interactiveDrive);
          state.driveConnected = true;
          setSyncState('idle', `Drive + Chrome synced`);
        } catch (driveErr) {
          if (interactiveDrive) throw driveErr;
          state.driveConnected = false;
          setSyncState('idle', `Synced · ${formatRelTime(Date.now())}`);
        }
      } else {
        const suffix = pushRes && pushRes.trimmed ? ' (recent)' : '';
        setSyncState('idle', `Synced${suffix} · ${formatRelTime(Date.now())}`);
      }
      setTimeout(() => { ignoreStorageEvent = false; }, 150);

      if (stateSignature(state.data) !== beforeSig && !isUserTyping()) {
        render();
      }
    } catch (err) {
      ignoreStorageEvent = false;
      setSyncState('error', 'Offline — saved locally');
    }
  }

  function autoResize(el) {
    if (!el) return;
    el.style.height = 'auto';
    el.style.height = Math.max(22, el.scrollHeight) + 'px';
  }

  function getFilteredNotes() {
    const pid = activeProjectId();
    const q = state.inlineSearch.trim().toLowerCase();
    const wantArchived = state.view === 'all' && state.allFilter === 'archived';

    return state.data.notes.filter((n) => {
      if (Boolean(n.archived) !== wantArchived) return false;
      if (pid !== 'all' && n.projectId !== pid) return false;
      if (state.activeTag && !n.tags.includes(state.activeTag)) return false;

      if (state.view === 'today') {
        const today = Store.todayIso();
        const isTodayDate = n.date === state.activeDate;
        const hasOpenTodos = state.activeDate === today &&
          state.data.settings.autoCarryOver &&
          n.date < today &&
          n.blocks.some((b) => b.type === 'todo' && !b.done && b.text.trim());
        const touchedToday = state.activeDate === today && sessionVisibleNotes.has(n.id);
        if (!isTodayDate && !hasOpenTodos && !touchedToday) return false;
      } else if (state.view === 'pinned') {
        if (!n.pinned) return false;
      } else if (state.view === 'all') {
        if (state.allFilter === 'pinned' && !n.pinned) return false;
        if (state.allFilter === 'todos' && !n.blocks.some((b) => b.type === 'todo')) return false;
        if (state.allFilter === 'code' && !n.blocks.some((b) => b.type === 'code')) return false;
        if (state.allFilter === 'bugs' && !(n.tags.includes('bug') || n.blocks.some((b) => b.type === 'callout' && b.kind === 'bug'))) return false;
      }

      if (q && state.view === 'all') {
        const hitTitle = n.title.toLowerCase().includes(q);
        const hitTag = n.tags.some((t) => t.toLowerCase().includes(q));
        const hitBlock = n.blocks.some((b) => b.text.toLowerCase().includes(q));
        if (!hitTitle && !hitTag && !hitBlock) return false;
      }
      return true;
    });
  }

  function submitComposer(rawText, chosenProjectId) {
    if (voice) voice.stop();
    const text = rawText.trim();
    if (!text) return;
    const now = Date.now();
    const pid = chosenProjectId && chosenProjectId !== 'all' ? chosenProjectId : (activeProjectId() !== 'all' ? activeProjectId() : 'general');
    const targetDate = state.view === 'today' ? state.activeDate : Store.todayIso();

    if (state.composerType === 'todo') {
      // Group quick todos cleanly into one active Checklist per project
      const card = Store.getOrCreateChecklist(state.data, pid, targetDate);
      card.blocks.unshift({
        id: Store.makeId('b'),
        type: 'todo',
        text,
        done: false,
        priority: false,
        kind: 'idea',
        lang: 'text'
      });
      card.updatedAt = now;
    } else {
      const isBug = state.composerType === 'callout';
      const note = {
        id: Store.makeId('n'),
        projectId: pid,
        section: 'daily',
        date: targetDate,
        title: isBug ? 'Key Point / Bug' : (state.composerType === 'code' ? 'Code Snippet' : ''),
        blocks: [
          {
            id: Store.makeId('b'),
            type: state.composerType,
            text,
            done: false,
            priority: false,
            kind: isBug ? 'bug' : 'idea',
            lang: 'text'
          }
        ],
        tags: isBug ? ['bug'] : [],
        sourceUrl: null,
        pinned: false,
        archived: false,
        updatedAt: now
      };
      state.data.notes.unshift(note);
    }

    scheduleSaveAndSync();
    render();
    showToast('Added');
    document.getElementById('composer-input')?.focus();
  }

  function createProject(name, color) {
    const clean = name.trim().slice(0, 32);
    if (!clean) return;
    const now = Date.now();
    const proj = {
      id: Store.makeId('p'),
      name: clean,
      color: color || Store.PROJECT_COLORS[state.data.projects.length % Store.PROJECT_COLORS.length],
      links: [],
      updatedAt: now
    };
    state.data.projects.push(proj);
    state.data.settings.activeProjectId = proj.id;
    state.data.settings.updatedAt = now;
    state.modal = null;
    scheduleSaveAndSync();
    render();
    showToast(`Created "${clean}"`);
  }

  function deleteProject(projId) {
    if (projId === 'general') return;
    const now = Date.now();
    state.data.projects = state.data.projects.filter((p) => p.id !== projId);
    state.data.deletedProjectIds[projId] = now;
    // Move orphaned notes to General safely (no data loss!)
    for (const n of state.data.notes) {
      if (n.projectId === projId) {
        n.projectId = 'general';
        n.updatedAt = now;
      }
    }
    if (state.data.settings.activeProjectId === projId) {
      state.data.settings.activeProjectId = 'all';
      state.data.settings.updatedAt = now;
    }
    scheduleSaveAndSync();
    render();
    showToast('Project removed (notes moved to General)');
  }

  function moveBlockInNote(note, blockId, targetIdx, focusInfo = null) {
    if (!note) return false;
    const idx = note.blocks.findIndex((b) => b.id === blockId);
    if (idx < 0 || targetIdx < 0 || targetIdx >= note.blocks.length || idx === targetIdx) return false;
    const [moved] = note.blocks.splice(idx, 1);
    note.blocks.splice(targetIdx, 0, moved);
    note.updatedAt = Date.now();
    scheduleSaveAndSync();
    render();
    if (focusInfo) {
      const movedEl = document.querySelector(`[data-block-id="${moved.id}"]`);
      if (movedEl) {
        movedEl.focus();
        try { movedEl.setSelectionRange(focusInfo.selStart, focusInfo.selEnd); } catch (err) {}
      }
    }
    return true;
  }

  function renderNoteCard(note) {
    const proj = Store.getProjectById(state.data, note.projectId);
    const moveProjOptions = state.data.projects
      .filter((p) => p.id !== note.projectId)
      .map((p) => `<option value="${p.id}">Move to ${esc(p.name)}</option>`)
      .join('');
    const blocksHtml = note.blocks.map((b, bIdx) => {
      if (b.type === 'todo') {
        return `
          <div class="block-row todo-row ${b.priority ? 'is-priority' : ''}" data-note="${note.id}" data-block="${b.id}">
            <span class="todo-drag-handle" draggable="true" data-note="${note.id}" data-block="${b.id}" title="Drag to reorder or drop on a project">⋮⋮</span>
            <input type="checkbox" class="checkbox" data-action="toggle-todo" data-note="${note.id}" data-block="${b.id}" ${b.done ? 'checked' : ''}>
            ${b.priority && !b.done ? '<span class="todo-prio-mark" title="Priority">!</span>' : ''}
            <textarea rows="1" class="block-text ${b.done ? 'done' : ''}" data-note="${note.id}" data-block="${b.id}" data-block-id="${b.id}" data-type="todo" placeholder="Todo item… (Alt+↑/↓ to reorder)">${esc(b.text)}</textarea>
            <div class="todo-row-tools">
              ${note.blocks.length > 1 ? `
                <button class="todo-tool-btn" data-action="move-block-up" data-note="${note.id}" data-block="${b.id}" title="Move up (Alt+↑)" ${bIdx === 0 ? 'disabled' : ''}>&uarr;</button>
                <button class="todo-tool-btn" data-action="move-block-down" data-note="${note.id}" data-block="${b.id}" title="Move down (Alt+↓)" ${bIdx === note.blocks.length - 1 ? 'disabled' : ''}>&darr;</button>` : ''}
              ${moveProjOptions ? `
                <select class="todo-move-sel" data-action="move-todo-project" data-note="${note.id}" data-block="${b.id}" title="Move todo to another project" aria-label="Move todo to another project">
                  <option value="" selected disabled>&nearr;</option>
                  ${moveProjOptions}
                </select>` : ''}
              <button class="todo-tool-btn ${b.priority ? 'active' : ''}" title="${b.priority ? 'Clear priority' : 'Mark urgent (!)'}" data-action="toggle-priority" data-note="${note.id}" data-block="${b.id}">!</button>
              <button class="todo-tool-btn danger" title="Remove" data-action="del-block" data-note="${note.id}" data-block="${b.id}">&times;</button>
            </div>
          </div>`;
      }
      if (b.type === 'code') {
        return `
          <div class="block-row">
            <div class="code-block">
              <div class="code-bar">
                <span>snippet</span>
                <div style="display:flex;align-items:center;gap:4px">
                  <button class="btn btn-xs btn-ghost" style="color:#d8e0ef" data-action="copy-code" data-note="${note.id}" data-block="${b.id}">Copy</button>
                  <button class="btn btn-xs btn-ghost" style="color:#9ba6bc" title="Remove" data-action="del-block" data-note="${note.id}" data-block="${b.id}">&times;</button>
                </div>
              </div>
              <textarea rows="2" class="code-input" data-note="${note.id}" data-block="${b.id}" data-block-id="${b.id}" data-type="code" placeholder="Paste code or command…">${esc(b.text)}</textarea>
            </div>
          </div>`;
      }
      if (b.type === 'callout') {
        const k = ['idea', 'bug', 'reminder'].includes(b.kind) ? b.kind : 'idea';
        return `
          <div class="block-row">
            <div class="callout-block kind-${k}">
              <button class="callout-tag" title="Click to cycle label" data-action="cycle-callout" data-note="${note.id}" data-block="${b.id}">${k}</button>
              <textarea rows="1" class="block-text" data-note="${note.id}" data-block="${b.id}" data-block-id="${b.id}" data-type="callout" placeholder="Key point…">${esc(b.text)}</textarea>
            </div>
            <button class="block-rm" title="Remove" data-action="del-block" data-note="${note.id}" data-block="${b.id}">&times;</button>
          </div>`;
      }
      return `
        <div class="block-row">
          <textarea rows="1" class="block-text" data-note="${note.id}" data-block="${b.id}" data-block-id="${b.id}" data-type="text" placeholder="Write note…">${esc(b.text)}</textarea>
          <button class="block-rm" title="Remove" data-action="del-block" data-note="${note.id}" data-block="${b.id}">&times;</button>
        </div>`;
    }).join('');

    const projectOptions = state.data.projects.map((p) =>
      `<option value="${p.id}" ${note.projectId === p.id ? 'selected' : ''}>${esc(p.name)}</option>`
    ).join('');

    const cleanSrc = safeUrl(note.sourceUrl);
    const sourceHtml = cleanSrc
      ? `<a class="source-link" href="${esc(cleanSrc)}" target="_blank" rel="noopener noreferrer">↗ ${esc(cleanSrc.replace(/^https?:\/\/(www\.)?/, ''))}</a>`
      : '';

    const tagsHtml = note.tags.map((t) =>
      `<button class="tag-chip" data-action="rm-tag" data-note="${note.id}" data-tag="${esc(t)}" title="Remove tag">#${esc(t)} &times;</button>`
    ).join('');

    const hasTodos = note.blocks.some((b) => b.type === 'todo' && b.text.trim());

    return `
      <article class="note-card ${note.pinned ? 'pinned' : ''} ${note.archived ? 'archived' : ''}">
        <div class="note-head">
          <span class="proj-dot" style="background:${esc(proj.color)}" title="${esc(proj.name)}"></span>
          <input type="text" class="note-title" data-action="edit-title" data-note="${note.id}" value="${esc(note.title)}" placeholder="Untitled note…">
          <div class="note-actions">
            ${note.archived ? `<button class="btn btn-xs btn-soft" data-action="unarchive-note" data-note="${note.id}">Restore</button>` : ''}
            <select class="proj-select" data-action="change-project" data-note="${note.id}" title="Move to project">${projectOptions}</select>
            <button class="icon-btn ${note.pinned ? 'active' : ''}" data-action="toggle-pin" data-note="${note.id}" title="${note.pinned ? 'Unpin' : 'Pin'}">${ICONS.pin}</button>
            <button class="icon-btn" data-action="del-note" data-note="${note.id}" title="Delete">${ICONS.trash}</button>
          </div>
        </div>
        <div class="blocks">${blocksHtml}</div>
        <div class="note-foot">
          <div class="note-add-row">
            <button class="btn btn-xs btn-ghost" data-action="add-block" data-note="${note.id}" data-btype="todo">+ Todo</button>
            <button class="btn btn-xs btn-ghost" data-action="add-block" data-note="${note.id}" data-btype="text">+ Note</button>
            <button class="btn btn-xs btn-ghost" data-action="add-block" data-note="${note.id}" data-btype="code">+ Code</button>
            <button class="btn btn-xs btn-ghost" data-action="add-block" data-note="${note.id}" data-btype="callout">+ Point</button>
            ${hasTodos ? `<button class="btn btn-xs btn-ghost" data-action="save-note-template" data-note="${note.id}" title="Save checklist as template">Save tpl</button>` : ''}
          </div>
          <div class="tag-row">
            ${sourceHtml}
            ${tagsHtml}
            <input type="text" class="tag-add-input" data-action="add-tag" data-note="${note.id}" placeholder="+ tag">
          </div>
        </div>
      </article>`;
  }

  function renderComposer() {
    const pid = activeProjectId();
    const defaultTarget = pid !== 'all' ? pid : 'general';
    const projOpts = state.data.projects.map((p) =>
      `<option value="${p.id}" ${p.id === defaultTarget ? 'selected' : ''}>${esc(p.name)}</option>`
    ).join('');

    const placeholders = {
      todo: 'Add a todo… (press Enter)',
      text: 'Write a quick note… (press Enter)',
      code: 'Paste a code snippet or command…',
      callout: 'Log a bug or important dev point…'
    };

    return `
      <div class="composer">
        <textarea id="composer-input" rows="1" class="composer-input" placeholder="${placeholders[state.composerType]}"></textarea>
        <div class="composer-bar">
          <div class="mode-pills">
            <button class="mode-pill ${state.composerType === 'todo' ? 'active' : ''}" data-action="set-comp" data-type="todo">Todo</button>
            <button class="mode-pill ${state.composerType === 'text' ? 'active' : ''}" data-action="set-comp" data-type="text">Note</button>
            <button class="mode-pill ${state.composerType === 'code' ? 'active' : ''}" data-action="set-comp" data-type="code">Code</button>
            <button class="mode-pill ${state.composerType === 'callout' ? 'active' : ''}" data-action="set-comp" data-type="callout">Bug</button>
          </div>
          <div class="composer-right">
            <button class="btn btn-xs btn-ghost" data-action="open-templates" title="Checklist templates">Templates</button>
            ${voice ? `<button class="voice-btn ${voice.isListening() ? 'listening' : ''}" data-action="toggle-voice" aria-pressed="${voice.isListening() ? 'true' : 'false'}" title="${voice.isListening() ? 'Stop voice typing (Alt+V)' : 'Voice type (Alt+V)'}">${ICONS.mic}</button>` : ''}
            <select id="composer-project" class="proj-select" title="Save to project">${projOpts}</select>
            <button class="btn btn-sm btn-primary" data-action="submit-composer">Add</button>
          </div>
        </div>
      </div>`;
  }

  function renderModal() {
    if (!state.modal) return '';

    if (state.modal === 'new-project') {
      const swatches = Store.PROJECT_COLORS.map((c) =>
        `<button class="swatch ${state.newProjColor === c ? 'active' : ''}" style="background:${c}" data-action="pick-proj-color" data-color="${c}"></button>`
      ).join('');
      return `
        <div class="backdrop" id="modal-backdrop">
          <div class="modal" style="max-width:360px">
            <div class="modal-head">
              <span>New Project</span>
              <button class="icon-btn" data-action="close-modal">&times;</button>
            </div>
            <div class="modal-body">
              <div class="field">
                <label>Project name</label>
                <input type="text" id="new-proj-name" placeholder="e.g. Auth API, Portfolio, Client App" maxlength="32">
              </div>
              <div class="field">
                <label>Color</label>
                <div class="swatch-row">${swatches}</div>
              </div>
            </div>
            <div class="modal-foot">
              <button class="btn btn-soft" data-action="close-modal">Cancel</button>
              <button class="btn btn-primary" data-action="confirm-new-project">Create Project</button>
            </div>
          </div>
        </div>`;
    }

    if (state.modal === 'search') {
      const q = state.searchQuery.trim().toLowerCase();
      const matches = state.data.notes.filter((n) => {
        if (!q) return true;
        if (n.title.toLowerCase().includes(q)) return true;
        if (n.tags.some((t) => t.toLowerCase().includes(q))) return true;
        return n.blocks.some((b) => b.text.toLowerCase().includes(q));
      }).slice(0, 25);

      const listHtml = matches.length ? matches.map((n) => {
        const proj = Store.getProjectById(state.data, n.projectId);
        const snippet = (n.blocks.find((b) => b.text.trim()) || {}).text || '';
        return `
          <button class="palette-item" data-action="jump-note" data-note="${n.id}">
            <span class="palette-title">${esc(n.title || proj.name)} <span style="font-weight:var(--fw-regular);color:var(--text-muted);font-size:var(--fs-xs)">· ${esc(proj.name)} · ${n.date}${n.archived ? ' · Archived' : ''}</span></span>
            <span class="palette-sub">${esc(snippet.slice(0, 95))}</span>
          </button>`;
      }).join('') : '<div style="padding:22px;text-align:center;color:var(--text-muted)">No matching notes</div>';

      return `
        <div class="backdrop" id="modal-backdrop">
          <div class="modal" style="max-width:460px">
            <input type="text" id="palette-input" class="palette-input" placeholder="Search notes, todos, code, #tags…" value="${esc(state.searchQuery)}">
            <div class="palette-list">${listHtml}</div>
          </div>
        </div>`;
    }

    if (state.modal === 'add-link') {
      const curProj = Store.getProjectById(state.data, activeProjectId());
      return `
        <div class="backdrop" id="modal-backdrop">
          <div class="modal" style="max-width:390px">
            <div class="modal-head">
              <span>Pin Link to ${esc(curProj.name)}</span>
              <button class="icon-btn" data-action="close-modal">&times;</button>
            </div>
            <div class="modal-body">
              <button class="btn btn-sm btn-soft" style="align-self:flex-start" data-action="fill-current-tab">Use current browser tab</button>
              <div class="field">
                <label>Title</label>
                <input type="text" id="link-title-input" placeholder="e.g. GitHub Repo, Staging, Jira" maxlength="36">
              </div>
              <div class="field">
                <label>URL (https://...)</label>
                <input type="text" id="link-url-input" placeholder="https://github.com/...">
              </div>
            </div>
            <div class="modal-foot">
              <button class="btn btn-soft" data-action="close-modal">Cancel</button>
              <button class="btn btn-primary" data-action="save-project-link">Save Link</button>
            </div>
          </div>
        </div>`;
    }

    if (state.modal === 'templates') {
      const tpls = state.data.templates || [];
      const listHtml = tpls.length ? tpls.map((t) => `
        <div class="tpl-item">
          <div class="tpl-item-info">
            <span class="tpl-item-name">${esc(t.name)}</span>
            <span class="tpl-item-sub">${t.items.length} item${t.items.length === 1 ? '' : 's'}</span>
          </div>
          <div style="display:flex;gap:5px">
            <button class="btn btn-xs btn-primary" data-action="insert-template" data-tpl="${t.id}">Insert</button>
            <button class="btn btn-xs btn-ghost" data-action="del-template" data-tpl="${t.id}" title="Delete">&times;</button>
          </div>
        </div>`).join('') : '<div style="font-size:var(--fs-sm);color:var(--text-muted)">No templates yet. Create one below or click "Save tpl" on any checklist.</div>';

      return `
        <div class="backdrop" id="modal-backdrop">
          <div class="modal">
            <div class="modal-head">
              <span>Checklist Templates</span>
              <button class="icon-btn" data-action="close-modal">&times;</button>
            </div>
            <div class="modal-body">
              ${listHtml}
              <div class="panel">
                <strong style="font-size:var(--fs-sm)">New Template</strong>
                <div class="field">
                  <label>Name</label>
                  <input type="text" id="tpl-name-input" placeholder="e.g. Morning Routine, Release Checklist" maxlength="36">
                </div>
                <div class="field">
                  <label>Checklist items (one per line)</label>
                  <textarea id="tpl-items-input" rows="3" placeholder="Check open PRs\nRun test suite\nVerify staging"></textarea>
                </div>
                <button class="btn btn-sm btn-soft" style="align-self:flex-start" data-action="create-template">Save Template</button>
              </div>
            </div>
          </div>
        </div>`;
    }

    if (state.modal === 'wrapup') {
      const stats = Store.getStats(state.data, { date: Store.todayIso() });
      return `
        <div class="backdrop" id="modal-backdrop">
          <div class="modal">
            <div class="modal-head">
              <span>Wrap Up — Leave off note</span>
              <button class="icon-btn" data-action="close-modal">&times;</button>
            </div>
            <div class="modal-body">
              <div class="panel" style="font-size:var(--fs-sm)">
                <strong>Today:</strong> ${stats.done} of ${stats.total} todos completed.
              </div>
              <div class="field">
                <label>Where should you resume next?</label>
                <textarea id="wrapup-note" rows="3" placeholder="e.g. Fixed login bug; next: review PR #42 and deploy staging…">${esc(state.data.handoff.note || '')}</textarea>
              </div>
              <label style="display:flex;align-items:center;gap:8px;font-size:var(--fs-sm);font-weight:var(--fw-medium);cursor:pointer">
                <input type="checkbox" id="wrapup-tabs" checked>
                <span>Include open browser tabs from this window</span>
              </label>
            </div>
            <div class="modal-foot">
              <button class="btn btn-soft" style="margin-right:auto" data-action="copy-standup">Copy Standup</button>
              <button class="btn btn-soft" data-action="close-modal">Cancel</button>
              <button class="btn btn-primary" data-action="save-wrapup">Save & Sync</button>
            </div>
          </div>
        </div>`;
    }

    if (state.modal === 'settings') {
      const usedKb = (state.chromeUsage.used / 1024).toFixed(1);
      const maxKb = (state.chromeUsage.max / 1024).toFixed(0);
      const pct = Math.min(100, Math.round((state.chromeUsage.used / state.chromeUsage.max) * 100));
      const s = state.data.settings;
      const driveReady = Drive.isConfigured();

      return `
        <div class="backdrop" id="modal-backdrop">
          <div class="modal">
            <div class="modal-head">
              <span>Settings & Google Sync</span>
              <button class="icon-btn" data-action="close-modal">&times;</button>
            </div>
            <div class="modal-body">
              <div class="panel">
                <div class="panel-row">
                  <div>
                    <strong style="font-size:var(--fs-base);font-weight:var(--fw-semibold)">Google Account Sync</strong>
                    <div style="font-size:var(--fs-xs);color:var(--text-muted)">${state.chromeEmail ? esc(state.chromeEmail) : 'Active via your signed-in Chrome profile'}</div>
                  </div>
                  <span style="font-size:var(--fs-xs);font-weight:var(--fw-semibold);color:var(--ok);background:var(--ok-soft);padding:2px 7px;border-radius:4px">Active</span>
                </div>
                <div class="progress-track"><div class="progress-fill" style="width:${pct}%"></div></div>
                <div class="panel-row" style="font-size:var(--fs-xs);color:var(--text-muted)">
                  <span>${usedKb} KB of ${maxKb} KB used</span>
                  <button class="btn btn-xs btn-soft" data-action="force-sync">Sync Now</button>
                </div>
              </div>

              <div class="panel">
                <div class="panel-row">
                  <strong style="font-size:var(--fs-base);font-weight:var(--fw-semibold)">Google Drive Backup</strong>
                  <span style="font-size:var(--fs-xs);font-weight:var(--fw-semibold);color:${state.driveConnected ? 'var(--ok)' : 'var(--text-muted)'}">${state.driveConnected ? 'Connected' : 'Optional'}</span>
                </div>
                <div style="font-size:var(--fs-sm);color:var(--text-secondary)">
                  One-click sign-in to store unlimited history privately in your Google Drive.
                </div>
                ${state.driveConnected
                  ? `<div style="display:flex;gap:8px">
                       <button class="btn btn-sm btn-primary" data-action="sync-drive">Sync Drive Now</button>
                       <button class="btn btn-sm btn-danger" data-action="disconnect-drive">Disconnect</button>
                     </div>`
                  : `<button class="google-btn" data-action="connect-drive">${ICONS.google}<span>Continue with Google</span></button>`}
                ${!driveReady ? `
                  <details class="dev-note">
                    <summary>One-time setup info (for unpublished unpacked extensions)</summary>
                    <p>Chrome only shows the native one-click Google popup when an extension declares an <code>oauth2.client_id</code> in <code>manifest.json</code> (or is published on the Chrome Web Store). Until then, your built-in <strong>Google Account Sync</strong> above already syncs office &harr; home automatically with zero keys.</p>
                  </details>` : ''}
              </div>

              <div class="panel">
                <div class="panel-row">
                  <strong>Theme</strong>
                  <div style="display:flex;gap:5px">
                    <button class="btn btn-sm ${s.theme === 'paper' ? 'btn-primary' : 'btn-soft'}" data-action="set-theme" data-theme="paper">Kindle Light</button>
                    <button class="btn btn-sm ${s.theme === 'obsidian' ? 'btn-primary' : 'btn-soft'}" data-action="set-theme" data-theme="obsidian">Kindle Dark</button>
                  </div>
                </div>
                <div class="panel-row">
                  <span style="font-size:var(--fs-sm);font-weight:var(--fw-medium);color:var(--text-secondary)">Toolbar icon opens</span>
                  <div style="display:flex;gap:5px">
                    <button class="btn btn-sm ${s.toolbarMode !== 'sidepanel' ? 'btn-primary' : 'btn-soft'}" data-action="set-toolbar-mode" data-mode="popup">Popup</button>
                    <button class="btn btn-sm ${s.toolbarMode === 'sidepanel' ? 'btn-primary' : 'btn-soft'}" data-action="set-toolbar-mode" data-mode="sidepanel">Pin Panel</button>
                  </div>
                </div>
                <div class="panel-row">
                  <span style="font-size:var(--fs-sm);font-weight:var(--fw-medium);color:var(--text-secondary)">Accent color</span>
                  <div class="swatch-row">
                    <button class="swatch ${s.accent === 'mono' ? 'active' : ''}" style="background:#2c2a27" data-action="set-accent" data-accent="mono" title="Kindle Ink (B&W)"></button>
                    <button class="swatch ${s.accent === 'indigo' ? 'active' : ''}" style="background:#3f48cc" data-action="set-accent" data-accent="indigo" title="Indigo"></button>
                    <button class="swatch ${s.accent === 'sage' ? 'active' : ''}" style="background:#1d6f63" data-action="set-accent" data-accent="sage" title="Sage"></button>
                    <button class="swatch ${s.accent === 'terra' ? 'active' : ''}" style="background:#b84a27" data-action="set-accent" data-accent="terra" title="Terracotta"></button>
                    <button class="swatch ${s.accent === 'amber' ? 'active' : ''}" style="background:#a16207" data-action="set-accent" data-accent="amber" title="Amber"></button>
                  </div>
                </div>
                <label class="panel-row" style="font-size:var(--fs-sm);font-weight:var(--fw-medium);cursor:pointer">
                  <span>Keep unfinished todos visible in Today</span>
                  <input type="checkbox" id="setting-carryover" ${s.autoCarryOver ? 'checked' : ''}>
                </label>
                <div class="panel-row">
                  <span style="font-size:var(--fs-sm);font-weight:var(--fw-medium);color:var(--text-secondary)">Voice typing language</span>
                  <select id="setting-voice-lang" class="proj-select">
                    ${[
                      ['en-US', 'English (US)'],
                      ['en-IN', 'English (India)'],
                      ['en-GB', 'English (UK)'],
                      ['es-ES', 'Español'],
                      ['fr-FR', 'Français'],
                      ['de-DE', 'Deutsch'],
                      ['pt-BR', 'Português'],
                      ['hi-IN', 'हिन्दी'],
                      ['ja-JP', '日本語'],
                      ['zh-CN', '中文']
                    ].map(([code, label]) => `<option value="${code}" ${(s.voiceLang || 'en-US') === code ? 'selected' : ''}>${label}</option>`).join('')}
                  </select>
                </div>
              </div>

              <div class="panel">
                <strong>Export, Restore & Cleanup</strong>
                <div style="display:flex;gap:6px;flex-wrap:wrap">
                  <button class="btn btn-sm btn-soft" data-action="export-md-today">Today (.md)</button>
                  <button class="btn btn-sm btn-soft" data-action="export-md-all">All (.md)</button>
                  <button class="btn btn-sm btn-soft" data-action="export-json">Backup (.json)</button>
                  <label class="btn btn-sm btn-soft" style="cursor:pointer">
                    Restore (.json)
                    <input type="file" id="import-json-input" accept=".json" class="hidden">
                  </label>
                  <button class="btn btn-sm btn-soft" data-action="archive-done" title="Archive completed checklists from earlier days">Archive Done</button>
                </div>
              </div>
            </div>
          </div>
        </div>`;
    }

    return '';
  }

  function render() {
    if (!state.data) return;
    const prevScrollEl = root.querySelector('.scroll-area');
    const prevScroll = prevScrollEl ? prevScrollEl.scrollTop : 0;
    const prevProjBar = root.querySelector('.proj-strip');
    const prevProjScroll = prevProjBar ? prevProjBar.scrollLeft : 0;
    applyTheme();

    const today = Store.todayIso();
    const pid = activeProjectId();
    const notes = getFilteredNotes();
    const stats = state.view === 'today'
      ? notes.reduce((acc, n) => {
          for (const b of n.blocks) {
            if (b.type === 'todo' && b.text.trim()) {
              acc.total++;
              if (b.done) acc.done++;
            }
          }
          return acc;
        }, { total: 0, done: 0 })
      : Store.getStats(state.data, { date: null, projectId: pid });
    const pct = stats.total ? Math.round((stats.done / stats.total) * 100) : 0;
    const themeIcon = state.data.settings.theme === 'obsidian' ? ICONS.sun : ICONS.moon;

    // Project chips (Side panel horizontal bar)
    const projChipsHtml = `
      <button class="proj-chip ${pid === 'all' ? 'active' : ''}" data-action="select-project" data-project="all">All</button>
      ${state.data.projects.map((p) => `
        <button class="proj-chip ${pid === p.id ? 'active' : ''}" data-action="select-project" data-project="${p.id}">
          <span class="proj-dot" style="background:${esc(p.color)}"></span>
          <span>${esc(p.name)}</span>
        </button>`).join('')}
    `;

    // Desktop Sidebar items
    const sidebarProjectsHtml = state.data.projects.map((p) => {
      const open = Store.getProjectOpenTodos(state.data, p.id);
      return `
        <button class="nav-item ${pid === p.id ? 'active' : ''}" data-action="select-project" data-project="${p.id}">
          <span class="proj-dot" style="background:${esc(p.color)}"></span>
          <span class="nav-item-label">${esc(p.name)}</span>
          ${open ? `<span class="nav-badge">${open}</span>` : ''}
        </button>`;
    }).join('');

    // Banners
    const ho = state.data.handoff;
    const showHandoff = state.view === 'today' && ho && (ho.note || (ho.savedTabs && ho.savedTabs.length)) && ho.updatedAt && ho.dismissedAt !== ho.updatedAt;
    const handoffHtml = showHandoff ? `
      <section class="callout-banner">
        <div class="callout-banner-head">
          <span class="callout-banner-title">Resume from last session · ${formatRelTime(ho.updatedAt)}</span>
          <button class="btn btn-xs btn-ghost" data-action="dismiss-handoff">Dismiss</button>
        </div>
        ${ho.note ? `<div class="callout-banner-body">${esc(ho.note)}</div>` : ''}
        ${ho.savedTabs && ho.savedTabs.length ? `
          <div class="tab-links">
            ${ho.savedTabs.map((t) => {
              const u = safeUrl(t.url);
              return u ? `<a class="tab-link" href="${esc(u)}" target="_blank" rel="noopener noreferrer">↗ ${esc(t.title || u)}</a>` : '';
            }).join('')}
          </div>` : ''}
      </section>` : '';

    const carryHtml = '';

    // Main Content by View
    let mainBody = '';

    if (state.view === 'projects') {
      const gridHtml = state.data.projects.map((p) => {
        const pStats = Store.getStats(state.data, { projectId: p.id });
        const open = pStats.total - pStats.done;
        return `
          <div class="project-card ${pid === p.id ? 'active' : ''}" data-action="open-project-notes" data-project="${p.id}" style="cursor:pointer">
            <div class="project-card-top">
              <div class="project-card-name">
                <span class="proj-dot" style="background:${esc(p.color)};width:10px;height:10px"></span>
                <span>${esc(p.name)}</span>
              </div>
              ${p.id !== 'general' ? `<button class="icon-btn" style="width:24px;height:24px" title="Delete project" data-action="del-project" data-project="${p.id}">${ICONS.trash}</button>` : ''}
            </div>
            <div class="project-card-meta">${pStats.notesCount} note${pStats.notesCount === 1 ? '' : 's'} · ${open} open todo${open === 1 ? '' : 's'}</div>
          </div>`;
      }).join('');

      mainBody = `
        <div class="page-head">
          <div class="page-title-block">
            <h1 class="page-title">Projects</h1>
            <span class="page-sub">Organize notes & checklists by repo, client, or feature</span>
          </div>
          <button class="btn btn-sm btn-primary" data-action="open-new-project">${ICONS.plus}<span>New Project</span></button>
        </div>
        <div class="projects-grid">${gridHtml}</div>
      `;
    } else {
      const curProj = pid !== 'all' ? Store.getProjectById(state.data, pid) : null;
      const heading = state.view === 'today'
        ? formatDateHeading(state.activeDate)
        : (state.view === 'pinned' ? 'Pinned Notes' : 'All Notes');
      const sub = curProj
        ? `Project: ${curProj.name}`
        : (state.view === 'today' ? state.activeDate : `${notes.length} note${notes.length === 1 ? '' : 's'}`);

      const headerRight = state.view === 'today' ? `
        <div style="display:flex;align-items:center;gap:6px">
          <button class="btn btn-xs btn-soft" data-action="copy-standup" title="Copy Today's Standup / EOD Report">Standup</button>
          <div class="date-controls">
            <button class="icon-btn" data-action="prev-day" title="Previous day">${ICONS.chevL}</button>
            <span class="date-icon-wrap" title="Jump to date">
              ${ICONS.today}
              <input type="date" class="date-picker-native" id="date-picker" value="${state.activeDate}" title="Jump to date">
            </span>
            <button class="icon-btn" data-action="next-day" title="Next day">${ICONS.chevR}</button>
            ${state.activeDate !== today ? '<button class="btn btn-xs btn-ghost" data-action="go-today">Today</button>' : ''}
          </div>
        </div>` : '';

      const projLinks = curProj && Array.isArray(curProj.links) ? curProj.links : [];
      const projLinksHtml = curProj ? `
        <div class="proj-links-strip">
          ${projLinks.map((l) => {
            const u = safeUrl(l.url);
            if (!u) return '';
            return `
              <span class="proj-link-chip">
                <a href="${esc(u)}" target="_blank" rel="noopener noreferrer" title="${esc(u)}">↗ ${esc(l.title || u)}</a>
                <button class="proj-link-del" data-action="del-project-link" data-project="${curProj.id}" data-link="${l.id}" title="Remove link">&times;</button>
              </span>`;
          }).join('')}
          ${projLinks.length < 8 ? `<button class="btn btn-xs btn-ghost" data-action="open-add-link" title="Pin a project link">+ Link</button>` : ''}
        </div>` : '';

      const progressHtml = stats.total ? `
        <div class="progress-card">
          <div class="progress-track"><div class="progress-fill" style="width:${pct}%"></div></div>
          <span class="progress-text">${stats.done} / ${stats.total} done</span>
        </div>` : '';

      const allFilterBar = state.view === 'all' ? `
        <div class="filter-bar">
          <div class="search-inline">
            ${ICONS.search}
            <input type="text" id="inline-search" placeholder="Filter notes…" value="${esc(state.inlineSearch)}">
          </div>
          <div style="display:flex;gap:4px;flex-wrap:wrap">
            ${['all', 'todos', 'code', 'bugs', 'pinned', 'archived'].map((f) =>
              `<button class="tag-chip ${state.allFilter === f ? 'active' : ''}" data-action="set-all-filter" data-filter="${f}">${f === 'all' ? 'All' : f.charAt(0).toUpperCase() + f.slice(1)}</button>`
            ).join('')}
          </div>
        </div>` : '';

      const emptyTitle = state.view === 'all' && state.allFilter === 'archived'
        ? 'No archived notes'
        : (state.view === 'pinned' ? 'No pinned notes' : 'Nothing here yet');
      const emptyDesc = state.view === 'all' && state.allFilter === 'archived'
        ? 'Completed checklists from past days can be archived from Settings -> Archive Done.'
        : (state.view === 'pinned'
            ? 'Click the pin icon on any note card to keep it handy here.'
            : 'Use the quick box above to add a todo, note, code snippet, or bug point.');

      const cardsHtml = notes.length
        ? `<div class="notes-stack">${notes.map(renderNoteCard).join('')}</div>`
        : `<div class="empty-state">
             <h3>${emptyTitle}</h3>
             <p>${emptyDesc}</p>
           </div>`;

      mainBody = `
        <div class="page-head">
          <div class="page-title-block">
            <h1 class="page-title">${esc(heading)}</h1>
            <span class="page-sub">${esc(sub)}</span>
          </div>
          ${headerRight}
        </div>
        ${projLinksHtml}
        ${handoffHtml}
        ${carryHtml}
        ${progressHtml}
        ${renderComposer()}
        ${allFilterBar}
        ${cardsHtml}
      `;
    }

    root.innerHTML = `
      <div class="app">
        <!-- Desktop Full-Tab Sidebar (>= 780px) -->
        <aside class="sidebar">
          <div class="sidebar-top">
            <div class="brand">${ICONS.logo}<span class="brand-name">deskpap</span></div>
            <button class="icon-btn" data-action="open-search" title="Search (Cmd/Ctrl+K)">${ICONS.search}</button>
          </div>

          <div class="nav-group">
            <button class="nav-item ${state.view === 'today' ? 'active' : ''}" data-action="set-view" data-view="today">
              ${ICONS.today}<span class="nav-item-label">Today</span>
            </button>
            <button class="nav-item ${state.view === 'all' ? 'active' : ''}" data-action="set-view" data-view="all">
              ${ICONS.layers}<span class="nav-item-label">All Notes</span>
            </button>
            <button class="nav-item ${state.view === 'pinned' ? 'active' : ''}" data-action="set-view" data-view="pinned">
              ${ICONS.pin}<span class="nav-item-label">Pinned</span>
            </button>
          </div>

          <div class="nav-group">
            <div class="nav-group-head">
              <span>Projects</span>
              <button class="icon-btn" style="width:22px;height:22px" data-action="open-new-project" title="New Project">${ICONS.plus}</button>
            </div>
            <button class="nav-item ${pid === 'all' ? 'active' : ''}" data-action="select-project" data-project="all">
              ${ICONS.folder}<span class="nav-item-label">All Projects</span>
            </button>
            ${sidebarProjectsHtml}
            <button class="btn btn-xs btn-ghost" style="justify-content:flex-start;padding:6px 10px" data-action="set-view" data-view="projects">Manage projects…</button>
          </div>

          <div class="sidebar-foot">
            <button class="btn btn-sm btn-soft" style="width:100%" data-action="open-wrapup">${ICONS.handoff}<span>Wrap Up Session</span></button>
            <button class="sync-status" style="width:100%;justify-content:space-between" data-action="open-settings">
              <span style="display:inline-flex;align-items:center;gap:6px">
                <span data-sync-dot class="sync-dot ${state.syncStatus === 'syncing' ? 'syncing' : state.syncStatus === 'error' ? 'error' : ''}"></span>
                <span data-sync-text>${esc(state.syncMessage)}</span>
              </span>
            </button>
          </div>
        </aside>

        <div class="main-col">
          <!-- Compact Side Panel Header (< 780px) -->
          <header class="compact-header">
            <div class="header-row">
              <div class="brand">${ICONS.logo}<span class="brand-name">deskpap</span></div>
              <div class="header-actions">
                <button class="btn btn-xs btn-soft" data-action="open-wrapup" title="Leave-off summary">Wrap Up</button>
                <button class="icon-btn" data-action="open-search" title="Search (Cmd/Ctrl+K)">${ICONS.search}</button>
                <button class="icon-btn" data-action="toggle-theme" title="Toggle theme">${themeIcon}</button>
                ${!isFullPage
                  ? `<button class="icon-btn" data-action="open-popup" title="Switch to Popup">${ICONS.popup}</button>
                     <button class="icon-btn" data-action="open-fullpage" title="Switch to Full Desk">${ICONS.expand}</button>`
                  : `<button class="icon-btn" data-action="open-sidepanel" title="Switch to Pin Panel">${ICONS.panel}</button>
                     <button class="icon-btn" data-action="open-popup" title="Switch to Popup">${ICONS.popup}</button>`}
                <button class="icon-btn" data-action="open-settings" title="Settings & Sync">${ICONS.settings}</button>
              </div>
            </div>
            <div class="segmented">
              <button class="seg-btn ${state.view === 'today' ? 'active' : ''}" data-action="set-view" data-view="today">${ICONS.today}<span>Today</span></button>
              <button class="seg-btn ${state.view === 'projects' ? 'active' : ''}" data-action="set-view" data-view="projects">${ICONS.folder}<span>Projects</span></button>
              <button class="seg-btn ${state.view === 'all' || state.view === 'pinned' ? 'active' : ''}" data-action="set-view" data-view="all">${ICONS.layers}<span>All Notes</span></button>
            </div>
            ${state.view !== 'projects' ? `
              <div class="proj-bar-wrap">
                <div class="proj-strip">${projChipsHtml}</div>
                <button class="proj-add-sticky" data-action="open-new-project" title="New project" aria-label="New project">${ICONS.plus}</button>
              </div>` : ''}
          </header>

          <!-- Desktop Top Actions (>= 780px) -->
          <div class="desktop-topbar">
            ${isFullPage
              ? `<button class="btn btn-xs btn-soft" data-action="open-sidepanel" title="Switch to Pinned Side Panel">${ICONS.panel}<span>Pin Panel</span></button>
                 <button class="btn btn-xs btn-soft" data-action="open-popup" title="Switch to Popup">${ICONS.popup}<span>Popup</span></button>`
              : `<button class="btn btn-xs btn-soft" data-action="open-fullpage" title="Switch to Full Desk">${ICONS.expand}<span>Full Desk</span></button>`}
            <button class="icon-btn ${state.syncStatus === 'syncing' ? 'syncing' : ''}" data-action="force-sync" title="Sync now">${ICONS.sync}</button>
            <button class="icon-btn" data-action="toggle-theme" title="Toggle Kindle / Obsidian">${themeIcon}</button>
            <button class="icon-btn" data-action="open-settings" title="Settings & Sync">${ICONS.settings}</button>
          </div>

          <main class="scroll-area">
            <div class="page-wrap">${mainBody}</div>
          </main>

          <!-- Compact Footer Bar (< 780px) -->
          <footer class="bottom-bar">
            <div style="display:flex;align-items:center;gap:4px">
              <button class="sync-status" data-action="open-settings" title="Sync settings">
                <span data-sync-dot class="sync-dot ${state.syncStatus === 'syncing' ? 'syncing' : state.syncStatus === 'error' ? 'error' : ''}"></span>
                <span data-sync-text>${esc(state.syncMessage)}</span>
              </button>
              <button class="icon-btn ${state.syncStatus === 'syncing' ? 'syncing' : ''}" style="width:24px;height:24px" data-action="force-sync" title="Sync now">${ICONS.sync}</button>
            </div>
            <span>${state.data.notes.length} notes · Cmd+K</span>
          </footer>
        </div>
      </div>
      ${renderModal()}
    `;

    root.querySelectorAll('textarea').forEach(autoResize);
    const nextScrollEl = root.querySelector('.scroll-area');
    if (nextScrollEl && prevScroll > 0) nextScrollEl.scrollTop = prevScroll;
    const nextProjBar = root.querySelector('.proj-strip');
    if (nextProjBar && prevProjScroll > 0) nextProjBar.scrollLeft = prevProjScroll;
  }

  function downloadFile(filename, content, mime) {
    const blob = new Blob([content], { type: mime });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  function upsertTemplate(name, items) {
    state.data.templates = Array.isArray(state.data.templates) ? state.data.templates : [];
    const existing = state.data.templates.find((t) => t.name.toLowerCase() === name.toLowerCase());
    if (existing) {
      existing.name = name;
      existing.items = items;
      existing.updatedAt = Date.now();
    } else {
      state.data.templates.unshift({ id: Store.makeId('tpl'), name, items, updatedAt: Date.now() });
      state.data.templates = state.data.templates.slice(0, 24);
    }
  }

  root.addEventListener('click', async (e) => {
    if (e.target.id === 'modal-backdrop') {
      state.modal = null;
      render();
      return;
    }
    const el = e.target.closest('[data-action]');
    if (!el) return;
    const action = el.dataset.action;
    if (voice && action !== 'toggle-voice') voice.stop();
    const noteId = el.dataset.note;
    const blockId = el.dataset.block;

    if (action === 'set-view') {
      state.view = el.dataset.view;
      state.activeTag = null;
      render();
    } else if (action === 'select-project') {
      state.data.settings.activeProjectId = el.dataset.project;
      state.data.settings.updatedAt = Date.now();
      scheduleSaveAndSync();
      render();
    } else if (action === 'open-project-notes') {
      state.data.settings.activeProjectId = el.dataset.project;
      state.data.settings.updatedAt = Date.now();
      state.view = 'all';
      state.allFilter = 'all';
      scheduleSaveAndSync();
      render();
    } else if (action === 'open-new-project') {
      state.newProjColor = Store.PROJECT_COLORS[state.data.projects.length % Store.PROJECT_COLORS.length];
      state.modal = 'new-project';
      render();
      setTimeout(() => document.getElementById('new-proj-name')?.focus(), 20);
    } else if (action === 'pick-proj-color') {
      state.newProjColor = el.dataset.color;
      render();
      document.getElementById('new-proj-name')?.focus();
    } else if (action === 'confirm-new-project') {
      const inp = document.getElementById('new-proj-name');
      createProject(inp ? inp.value : '', state.newProjColor);
    } else if (action === 'del-project') {
      e.stopPropagation();
      deleteProject(el.dataset.project);
    } else if (action === 'set-comp') {
      const prevInp = document.getElementById('composer-input');
      const prevSel = document.getElementById('composer-project');
      const draft = prevInp ? prevInp.value : '';
      const chosenProj = prevSel ? prevSel.value : '';
      state.composerType = el.dataset.type;
      render();
      const nextInp = document.getElementById('composer-input');
      const nextSel = document.getElementById('composer-project');
      if (nextSel && chosenProj) nextSel.value = chosenProj;
      if (nextInp) {
        if (draft) {
          nextInp.value = draft;
          autoResize(nextInp);
        }
        nextInp.focus();
      }
    } else if (action === 'submit-composer') {
      const inp = document.getElementById('composer-input');
      const sel = document.getElementById('composer-project');
      if (inp) submitComposer(inp.value, sel ? sel.value : 'general');
    } else if (action === 'set-all-filter') {
      state.allFilter = el.dataset.filter;
      render();
    } else if (action === 'prev-day') {
      state.activeDate = shiftDate(state.activeDate, -1);
      render();
    } else if (action === 'next-day') {
      state.activeDate = shiftDate(state.activeDate, 1);
      render();
    } else if (action === 'go-today') {
      state.activeDate = Store.todayIso();
      render();
    } else if (action === 'toggle-theme') {
      state.data.settings.theme = state.data.settings.theme === 'obsidian' ? 'paper' : 'obsidian';
      state.data.settings.updatedAt = Date.now();
      scheduleSaveAndSync();
      render();
    } else if (action === 'set-theme') {
      state.data.settings.theme = el.dataset.theme;
      state.data.settings.updatedAt = Date.now();
      scheduleSaveAndSync();
      render();
    } else if (action === 'set-accent') {
      state.data.settings.accent = el.dataset.accent;
      state.data.settings.updatedAt = Date.now();
      scheduleSaveAndSync();
      render();
    } else if (action === 'set-toolbar-mode') {
      state.data.settings.toolbarMode = el.dataset.mode === 'sidepanel' ? 'sidepanel' : 'popup';
      state.data.settings.updatedAt = Date.now();
      scheduleSaveAndSync();
      render();
      showToast(state.data.settings.toolbarMode === 'sidepanel' ? 'Toolbar icon opens Pin Panel' : 'Toolbar icon opens Popup');
    } else if (action === 'open-fullpage') {
      flushPendingSave();
      const fullUrl = chrome.runtime.getURL('fullpage.html');
      const existing = await chrome.tabs.query({ url: fullUrl });
      if (existing && existing[0]) {
        await chrome.tabs.update(existing[0].id, { active: true });
        if (existing[0].windowId) chrome.windows?.update?.(existing[0].windowId, { focused: true }).catch(() => {});
      } else {
        await chrome.tabs.create({ url: fullUrl });
      }
      if (!isFullPage) window.close();
    } else if (action === 'open-sidepanel') {
      flushPendingSave();
      try {
        const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
        if (tab && chrome.sidePanel && chrome.sidePanel.open) {
          await chrome.sidePanel.open({ windowId: tab.windowId });
          if (isFullPage) window.close();
          return;
        }
      } catch (err) {}
      showToast('Could not open Side Panel here');
    } else if (action === 'open-popup') {
      flushPendingSave();
      try {
        if (chrome.action && chrome.action.openPopup) {
          const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
          await chrome.action.openPopup(tab ? { windowId: tab.windowId } : undefined);
          window.close();
          return;
        }
      } catch (err) {}
      showToast('Click the deskpap toolbar icon for Popup');
    } else if (action === 'open-search') {
      state.modal = 'search';
      state.searchQuery = '';
      render();
      setTimeout(() => document.getElementById('palette-input')?.focus(), 20);
    } else if (action === 'open-wrapup') {
      state.modal = 'wrapup';
      render();
      setTimeout(() => document.getElementById('wrapup-note')?.focus(), 20);
    } else if (action === 'open-settings') {
      state.chromeUsage = await Store.getChromeSyncUsage();
      state.chromeEmail = await Drive.getChromeEmail();
      state.driveConnected = await Drive.isConnected();
      state.modal = 'settings';
      render();
    } else if (action === 'close-modal') {
      state.modal = null;
      render();
    } else if (action === 'save-wrapup') {
      const noteText = (document.getElementById('wrapup-note')?.value || '').trim();
      const capTabs = Boolean(document.getElementById('wrapup-tabs')?.checked);
      let savedTabs = [];
      if (capTabs && chrome.tabs && chrome.tabs.query) {
        const tabs = await chrome.tabs.query({ currentWindow: true });
        savedTabs = tabs
          .filter((t) => t.url && /^https?:\/\//i.test(t.url))
          .slice(0, 6)
          .map((t) => ({ title: (t.title || '').slice(0, 64), url: t.url }));
      }
      state.data.handoff = { note: noteText, updatedAt: Date.now(), savedTabs, dismissedAt: null };
      state.modal = null;
      scheduleSaveAndSync();
      render();
      showToast('Hand-off saved');
    } else if (action === 'dismiss-handoff') {
      state.data.handoff.dismissedAt = state.data.handoff.updatedAt;
      scheduleSaveAndSync();
      render();
    } else if (action === 'toggle-pin') {
      const note = state.data.notes.find((n) => n.id === noteId);
      if (note) { note.pinned = !note.pinned; note.updatedAt = Date.now(); scheduleSaveAndSync(); render(); }
    } else if (action === 'del-note') {
      sessionVisibleNotes.delete(noteId);
      state.data.notes = state.data.notes.filter((n) => n.id !== noteId);
      state.data.deletedIds[noteId] = Date.now();
      scheduleSaveAndSync();
      render();
      showToast('Note deleted');
    } else if (action === 'add-block') {
      const note = state.data.notes.find((n) => n.id === noteId);
      if (note) {
        const nb = { id: Store.makeId('b'), type: el.dataset.btype, text: '', done: false, priority: false, kind: 'idea', lang: 'text' };
        note.blocks.push(nb);
        note.updatedAt = Date.now();
        scheduleSaveAndSync();
        render();
        document.querySelector(`[data-block-id="${nb.id}"]`)?.focus();
      }
    } else if (action === 'del-block') {
      const note = state.data.notes.find((n) => n.id === noteId);
      if (note) {
        note.blocks = note.blocks.filter((b) => b.id !== blockId);
        note.updatedAt = Date.now();
        scheduleSaveAndSync();
        render();
      }
    } else if (action === 'copy-code') {
      const note = state.data.notes.find((n) => n.id === noteId);
      const blk = note && note.blocks.find((b) => b.id === blockId);
      if (blk) navigator.clipboard.writeText(blk.text || '').then(() => showToast('Snippet copied'));
    } else if (action === 'cycle-callout') {
      const note = state.data.notes.find((n) => n.id === noteId);
      const blk = note && note.blocks.find((b) => b.id === blockId);
      if (blk) {
        const order = ['idea', 'bug', 'reminder'];
        blk.kind = order[(order.indexOf(blk.kind) + 1) % order.length];
        note.updatedAt = Date.now();
        scheduleSaveAndSync();
        render();
      }
    } else if (action === 'rm-tag') {
      const note = state.data.notes.find((n) => n.id === noteId);
      if (note) { note.tags = note.tags.filter((t) => t !== el.dataset.tag); note.updatedAt = Date.now(); scheduleSaveAndSync(); render(); }
    } else if (action === 'jump-note') {
      const note = state.data.notes.find((n) => n.id === noteId);
      if (note) {
        if (note.archived) {
          state.view = 'all';
          state.allFilter = 'archived';
        } else {
          state.view = 'today';
          state.activeDate = note.date;
        }
        state.data.settings.activeProjectId = note.projectId;
        state.modal = null;
        render();
      }
    } else if (action === 'force-sync') {
      await runSyncCycle(false);
      state.chromeUsage = await Store.getChromeSyncUsage();
      render();
      showToast(state.syncStatus === 'error' ? state.syncMessage : 'Synced');
    } else if (action === 'connect-drive' || action === 'sync-drive') {
      if (!Drive.isConfigured()) {
        showToast('Chrome Google Sync is already active — Drive needs one-time OAuth in manifest');
        return;
      }
      try {
        setSyncState('syncing', 'Connecting Google Drive…');
        state.data = await Drive.syncNow(state.data, action === 'connect-drive');
        state.driveConnected = true;
        setSyncState('idle', 'Drive + Chrome synced');
        render();
        showToast('Google Drive synced');
      } catch (err) {
        setSyncState('error', 'Drive sign-in failed');
        showToast(err.message || 'Sign-in cancelled');
      }
    } else if (action === 'disconnect-drive') {
      await Drive.disconnect();
      state.driveConnected = false;
      render();
      showToast('Google Drive disconnected');
    } else if (action === 'export-md-today') {
      downloadFile(`deskpap-${Store.todayIso()}.md`, Store.toMarkdown(state.data, Store.todayIso()), 'text/markdown');
    } else if (action === 'export-md-all') {
      downloadFile(`deskpap-all-${Store.todayIso()}.md`, Store.toMarkdown(state.data, null), 'text/markdown');
    } else if (action === 'export-json') {
      downloadFile(`deskpap-backup-${Store.todayIso()}.json`, JSON.stringify(state.data, null, 2), 'application/json');
    } else if (action === 'copy-standup') {
      const targetDate = state.view === 'today' ? state.activeDate : Store.todayIso();
      const report = Store.toStandupReport(state.data, targetDate, activeProjectId());
      navigator.clipboard.writeText(report).then(
        () => showToast('Standup report copied'),
        () => showToast('Clipboard permission denied')
      );
    } else if (action === 'open-add-link') {
      if (activeProjectId() === 'all') { showToast('Select a project first'); return; }
      state.modal = 'add-link';
      render();
      setTimeout(() => document.getElementById('link-title-input')?.focus(), 20);
    } else if (action === 'fill-current-tab') {
      if (chrome.tabs && chrome.tabs.query) {
        const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
        if (tab && Store.isSafeHttpUrl(tab.url)) {
          const titleInp = document.getElementById('link-title-input');
          const urlInp = document.getElementById('link-url-input');
          if (titleInp && !titleInp.value.trim()) titleInp.value = (tab.title || '').slice(0, 36);
          if (urlInp) urlInp.value = tab.url;
        } else {
          showToast('Active tab has no http(s) URL');
        }
      }
    } else if (action === 'save-project-link') {
      const curProj = activeProjectId() !== 'all' ? state.data.projects.find((p) => p.id === activeProjectId()) : null;
      if (!curProj) { state.modal = null; render(); return; }
      curProj.links = Array.isArray(curProj.links) ? curProj.links : [];
      if (curProj.links.length >= 8) { showToast('Max 8 links per project'); return; }
      const rawTitle = (document.getElementById('link-title-input')?.value || '').trim().slice(0, 36);
      let rawUrl = (document.getElementById('link-url-input')?.value || '').trim();
      if (rawUrl && !/^[a-zA-Z][a-zA-Z\d+\-.]*:/.test(rawUrl)) rawUrl = `https://${rawUrl}`;
      const cleanUrl = safeUrl(rawUrl);
      if (!cleanUrl) { showToast('Enter a valid http(s) URL'); return; }
      let fallbackHost = 'Link';
      try { fallbackHost = new URL(cleanUrl).hostname.slice(0, 36); } catch (err) {}
      curProj.links.push({ id: Store.makeId('lnk'), title: rawTitle || fallbackHost, url: cleanUrl });
      curProj.updatedAt = Date.now();
      state.modal = null;
      scheduleSaveAndSync();
      render();
      showToast('Project link pinned');
    } else if (action === 'del-project-link') {
      const proj = state.data.projects.find((p) => p.id === el.dataset.project);
      if (proj && Array.isArray(proj.links)) {
        proj.links = proj.links.filter((l) => l.id !== el.dataset.link);
        proj.updatedAt = Date.now();
        scheduleSaveAndSync();
        render();
      }
    } else if (action === 'open-templates') {
      state.modal = 'templates';
      render();
      setTimeout(() => document.getElementById('tpl-name-input')?.focus(), 20);
    } else if (action === 'create-template') {
      const name = (document.getElementById('tpl-name-input')?.value || '').trim().slice(0, 36);
      const items = (document.getElementById('tpl-items-input')?.value || '')
        .split(/\r?\n/)
        .map((s) => s.trim())
        .filter(Boolean)
        .slice(0, 25);
      if (!name || !items.length) { showToast('Enter template name and at least 1 item'); return; }
      upsertTemplate(name, items);
      scheduleSaveAndSync();
      render();
      showToast('Template saved');
    } else if (action === 'insert-template') {
      const tpl = (state.data.templates || []).find((t) => t.id === el.dataset.tpl);
      if (!tpl || !tpl.items.length) return;
      const pid = activeProjectId() !== 'all' ? activeProjectId() : 'general';
      const targetDate = state.view === 'today' ? state.activeDate : Store.todayIso();
      state.data.notes.unshift({
        id: Store.makeId('n'),
        projectId: pid,
        section: 'daily',
        date: targetDate,
        title: tpl.name,
        blocks: tpl.items.map((text) => ({
          id: Store.makeId('b'), type: 'todo', text, done: false, priority: false, kind: 'idea', lang: 'text'
        })),
        tags: [],
        sourceUrl: null,
        pinned: false,
        archived: false,
        updatedAt: Date.now()
      });
      state.modal = null;
      scheduleSaveAndSync();
      render();
      showToast(`Inserted "${tpl.name}"`);
    } else if (action === 'del-template') {
      state.data.templates = (state.data.templates || []).filter((t) => t.id !== el.dataset.tpl);
      state.data.deletedTemplateIds = state.data.deletedTemplateIds || {};
      state.data.deletedTemplateIds[el.dataset.tpl] = Date.now();
      scheduleSaveAndSync();
      render();
    } else if (action === 'save-note-template') {
      const note = state.data.notes.find((n) => n.id === noteId);
      if (!note) return;
      const items = note.blocks.filter((b) => b.type === 'todo' && b.text.trim()).map((b) => b.text.trim()).slice(0, 25);
      if (!items.length) { showToast('Checklist has no todos'); return; }
      const proj = Store.getProjectById(state.data, note.projectId);
      const name = (note.title || `${proj.name} Checklist`).trim().slice(0, 36);
      upsertTemplate(name, items);
      scheduleSaveAndSync();
      showToast(`Saved template "${name}"`);
    } else if (action === 'move-block-up' || action === 'move-block-down') {
      const note = state.data.notes.find((n) => n.id === noteId);
      if (note) {
        const idx = note.blocks.findIndex((b) => b.id === blockId);
        const nextIdx = action === 'move-block-up' ? idx - 1 : idx + 1;
        moveBlockInNote(note, blockId, nextIdx);
      }
    } else if (action === 'toggle-priority') {
      const note = state.data.notes.find((n) => n.id === noteId);
      const blk = note && note.blocks.find((b) => b.id === blockId);
      if (blk) {
        blk.priority = !blk.priority;
        note.updatedAt = Date.now();
        scheduleSaveAndSync();
        render();
      }
    } else if (action === 'unarchive-note') {
      const note = state.data.notes.find((n) => n.id === noteId);
      if (note) {
        note.archived = false;
        note.updatedAt = Date.now();
        scheduleSaveAndSync();
        render();
        showToast('Note restored');
      }
    } else if (action === 'toggle-voice') {
      if (voice) voice.toggle(state.data.settings.voiceLang);
    } else if (action === 'archive-done') {
      const count = Store.archiveCompleted(state.data, Store.todayIso());
      if (count > 0) {
        scheduleSaveAndSync();
        render();
        showToast(`Archived ${count} completed note${count === 1 ? '' : 's'}`);
      } else {
        showToast('No completed past notes to archive');
      }
    }
  });

  root.addEventListener('change', async (e) => {
    const el = e.target;
    if (el.id === 'date-picker' && el.value) {
      state.activeDate = el.value;
      render();
    } else if (el.id === 'setting-carryover') {
      state.data.settings.autoCarryOver = el.checked;
      state.data.settings.updatedAt = Date.now();
      scheduleSaveAndSync();
    } else if (el.id === 'setting-voice-lang') {
      state.data.settings.voiceLang = el.value;
      state.data.settings.updatedAt = Date.now();
      if (voice) voice.setLang(el.value);
      scheduleSaveAndSync();
    } else if (el.id === 'import-json-input' && el.files && el.files[0]) {
      try {
        const parsed = JSON.parse(await el.files[0].text());
        state.data = Store.mergeStates(state.data, parsed);
        await Store.saveLocal(state.data);
        runSyncCycle(false);
        state.modal = null;
        render();
        showToast('Backup restored & merged');
      } catch (err) {
        showToast('Invalid JSON backup');
      } finally {
        el.value = '';
      }
    } else if (el.dataset.action === 'toggle-todo') {
      const note = state.data.notes.find((n) => n.id === el.dataset.note);
      const blk = note && note.blocks.find((b) => b.id === el.dataset.block);
      if (blk) {
        if (state.view === 'today') sessionVisibleNotes.add(note.id);
        blk.done = el.checked;
        note.updatedAt = Date.now();
        scheduleSaveAndSync();
        render();
      }
    } else if (el.dataset.action === 'change-project') {
      const note = state.data.notes.find((n) => n.id === el.dataset.note);
      if (note) { note.projectId = el.value; note.updatedAt = Date.now(); scheduleSaveAndSync(); render(); }
    } else if (el.dataset.action === 'move-todo-project' && el.value) {
      moveTodoBetweenProjects(el.dataset.note, el.dataset.block, el.value);
    }
  });

  function moveTodoBetweenProjects(srcNoteId, srcBlockId, targetPid) {
    const res = Store.moveTodoToProject(state.data, srcNoteId, srcBlockId, targetPid);
    if (!res.moved) return;
    if (!state.data.notes.some((n) => n.id === srcNoteId)) sessionVisibleNotes.delete(srcNoteId);
    sessionVisibleNotes.add(res.destCardId);
    const proj = Store.getProjectById(state.data, targetPid);
    scheduleSaveAndSync();
    render();
    showToast(`Moved todo to ${proj.name}`);
  }

  function clearDragHighlights() {
    root.querySelectorAll('.drag-over').forEach((node) => node.classList.remove('drag-over'));
  }

  root.addEventListener('dragstart', (e) => {
    const handle = e.target.closest('.todo-drag-handle');
    if (!handle) return;
    if (voice) voice.stop();
    dragInfo = { noteId: handle.dataset.note, blockId: handle.dataset.block };
    if (e.dataTransfer) {
      e.dataTransfer.effectAllowed = 'move';
      e.dataTransfer.setData('text/plain', handle.dataset.block);
    }
  });

  root.addEventListener('dragover', (e) => {
    if (!dragInfo) return;
    const row = e.target.closest('.todo-row[data-note][data-block]');
    const projTarget = e.target.closest('[data-action="select-project"][data-project]');
    const validProj = projTarget && projTarget.dataset.project !== 'all' ? projTarget : null;
    clearDragHighlights();
    if (!row && !validProj) return;
    e.preventDefault();
    if (e.dataTransfer) e.dataTransfer.dropEffect = 'move';
    if (row && row.dataset.block !== dragInfo.blockId) row.classList.add('drag-over');
    else if (validProj) validProj.classList.add('drag-over');
  });

  root.addEventListener('drop', (e) => {
    if (!dragInfo) return;
    const row = e.target.closest('.todo-row[data-note][data-block]');
    const projTarget = e.target.closest('[data-action="select-project"][data-project]');
    const validProj = projTarget && projTarget.dataset.project !== 'all' ? projTarget : null;
    clearDragHighlights();

    const { noteId: srcNoteId, blockId: srcBlockId } = dragInfo;
    dragInfo = null;
    if (!row && !validProj) return;
    e.preventDefault();

    if (validProj) {
      moveTodoBetweenProjects(srcNoteId, srcBlockId, validProj.dataset.project);
      return;
    }

    const dstNoteId = row.dataset.note;
    const dstBlockId = row.dataset.block;
    if (srcBlockId === dstBlockId) return;

    const srcNote = state.data.notes.find((n) => n.id === srcNoteId);
    const dstNote = state.data.notes.find((n) => n.id === dstNoteId);
    if (!srcNote || !dstNote) return;

    if (srcNote === dstNote) {
      const dstIdx = dstNote.blocks.findIndex((b) => b.id === dstBlockId);
      moveBlockInNote(dstNote, srcBlockId, dstIdx);
      return;
    }

    const dstIdx = dstNote.blocks.findIndex((b) => b.id === dstBlockId);
    const res = Store.moveBlockToNote(state.data, srcNoteId, srcBlockId, dstNoteId, dstIdx);
    if (!res.moved) return;
    if (res.sourceDeleted) sessionVisibleNotes.delete(srcNoteId);
    sessionVisibleNotes.add(res.destCardId);
    scheduleSaveAndSync();
    render();
  });

  root.addEventListener('dragend', () => {
    dragInfo = null;
    clearDragHighlights();
  });

  root.addEventListener('input', (e) => {
    if (e.isComposing) return;
    const el = e.target;
    if (el.id === 'palette-input') {
      state.searchQuery = el.value;
      render();
      const inp = document.getElementById('palette-input');
      if (inp) { inp.focus(); inp.setSelectionRange(inp.value.length, inp.value.length); }
    } else if (el.id === 'inline-search') {
      state.inlineSearch = el.value;
      const pos = el.selectionStart;
      render();
      const inp = document.getElementById('inline-search');
      if (inp) { inp.focus(); inp.setSelectionRange(pos, pos); }
    } else if (el.id === 'composer-input') {
      autoResize(el);
    } else if (el.dataset.action === 'edit-title') {
      const note = state.data.notes.find((n) => n.id === el.dataset.note);
      if (note) { note.title = el.value; note.updatedAt = Date.now(); scheduleSaveAndSync(); }
    } else if (el.dataset && el.dataset.block && el.dataset.note && el.tagName === 'TEXTAREA') {
      const note = state.data.notes.find((n) => n.id === el.dataset.note);
      const blk = note && note.blocks.find((b) => b.id === el.dataset.block);
      if (blk) { blk.text = el.value; note.updatedAt = Date.now(); autoResize(el); scheduleSaveAndSync(); }
    }
  });

  root.addEventListener('keydown', (e) => {
    const el = e.target;
    if (el.id === 'new-proj-name' && e.key === 'Enter') {
      e.preventDefault();
      createProject(el.value, state.newProjColor);
    } else if (el.id === 'tpl-name-input' && e.key === 'Enter') {
      e.preventDefault();
      document.getElementById('tpl-items-input')?.focus();
    } else if ((el.id === 'link-title-input' || el.id === 'link-url-input') && e.key === 'Enter') {
      e.preventDefault();
      root.querySelector('[data-action="save-project-link"]')?.click();
    } else if (el.tagName === 'TEXTAREA' && el.dataset && el.dataset.block && el.dataset.note && e.altKey && (e.key === 'ArrowUp' || e.key === 'ArrowDown')) {
      e.preventDefault();
      const note = state.data.notes.find((n) => n.id === el.dataset.note);
      if (!note) return;
      const idx = note.blocks.findIndex((b) => b.id === el.dataset.block);
      const nextIdx = e.key === 'ArrowUp' ? idx - 1 : idx + 1;
      moveBlockInNote(note, el.dataset.block, nextIdx, { selStart: el.selectionStart, selEnd: el.selectionEnd });
    } else if (el.id === 'composer-input' && e.key === 'Enter' && !e.shiftKey && state.composerType !== 'code') {
      e.preventDefault();
      const sel = document.getElementById('composer-project');
      submitComposer(el.value, sel ? sel.value : 'general');
    } else if (el.dataset && el.dataset.action === 'add-tag' && e.key === 'Enter') {
      e.preventDefault();
      const tag = el.value.trim().toLowerCase().replace(/^#/, '').replace(/\s+/g, '-');
      const note = state.data.notes.find((n) => n.id === el.dataset.note);
      if (tag && note && !note.tags.includes(tag)) {
        note.tags.push(tag);
        note.updatedAt = Date.now();
        scheduleSaveAndSync();
        render();
      } else {
        el.value = '';
      }
    } else if (el.dataset && el.dataset.type === 'todo' && e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      const note = state.data.notes.find((n) => n.id === el.dataset.note);
      if (!note) return;
      const idx = note.blocks.findIndex((b) => b.id === el.dataset.block);
      const nb = { id: Store.makeId('b'), type: 'todo', text: '', done: false, priority: false, kind: 'idea', lang: 'text' };
      note.blocks.splice(idx + 1, 0, nb);
      note.updatedAt = Date.now();
      scheduleSaveAndSync();
      render();
      document.querySelector(`[data-block-id="${nb.id}"]`)?.focus();
    } else if (el.dataset && el.dataset.type === 'todo' && e.key === 'Backspace' && el.value === '') {
      const note = state.data.notes.find((n) => n.id === el.dataset.note);
      if (note && note.blocks.length > 1) {
        e.preventDefault();
        const idx = note.blocks.findIndex((b) => b.id === el.dataset.block);
        note.blocks.splice(idx, 1);
        note.updatedAt = Date.now();
        scheduleSaveAndSync();
        render();
        const prevBlk = note.blocks[Math.max(0, idx - 1)];
        if (prevBlk) document.querySelector(`[data-block-id="${prevBlk.id}"]`)?.focus();
      }
    }
  });

  window.addEventListener('keydown', (e) => {
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
      e.preventDefault();
      state.modal = state.modal === 'search' ? null : 'search';
      state.searchQuery = '';
      render();
      if (state.modal === 'search') setTimeout(() => document.getElementById('palette-input')?.focus(), 20);
    } else if (e.altKey && e.key.toLowerCase() === 'v') {
      e.preventDefault();
      if (voice) voice.toggle(state.data && state.data.settings ? state.data.settings.voiceLang : 'en-US');
    } else if (e.key === 'Escape' && state.modal) {
      state.modal = null;
      render();
    }
  });

  window.addEventListener('beforeunload', () => {
    if (voice) voice.stop();
    flushPendingSave();
  });
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'hidden') {
      if (voice) voice.stop();
      flushPendingSave();
    }
  });

  if (chrome.storage && chrome.storage.onChanged) {
    chrome.storage.onChanged.addListener((changes, area) => {
      if (ignoreStorageEvent) return;
      if (area === 'local' && changes.deskpap_data && changes.deskpap_data.newValue) {
        state.data = Store.normalizeData(changes.deskpap_data.newValue);
        if (!isUserTyping()) render();
      } else if (area === 'sync') {
        clearTimeout(remoteSyncPullTimer);
        remoteSyncPullTimer = setTimeout(() => runSyncCycle(false), 600);
      }
    });
  }

  (async function init() {
    state.data = await Store.loadLocal();
    state.chromeEmail = await Drive.getChromeEmail();
    state.driveConnected = await Drive.isConnected();
    state.chromeUsage = await Store.getChromeSyncUsage();
    render();
    runSyncCycle(false);
    if (isFullPage && Voice && new URLSearchParams(window.location.search).get('mic') === '1') {
      try { history.replaceState(null, '', 'fullpage.html'); } catch (e) {}
      Voice.requestMicPermission()
        .then(() => {
          showToast('Microphone enabled — click Mic or press Alt+V anytime');
          document.getElementById('composer-input')?.focus();
        })
        .catch(() => {
          showToast('Allow Microphone in Chrome site settings to enable voice typing');
        });
    }
  })();
})();
