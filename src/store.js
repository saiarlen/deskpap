/* deskpap Hybrid Store v1.1: local cache + chunked Chrome Sync + projects/links + templates + priority + archive */
(function (global) {
  'use strict';

  const LOCAL_KEY = 'deskpap_data';
  const SYNC_META_KEY = 'dp_meta';
  const SYNC_CHUNK_PREFIX = 'dp_c_';
  const MAX_CHUNK_BYTES = 7000;
  const MAX_SYNC_TOTAL_BYTES = 92000; // Safe headroom under Chrome's 102,400 byte cap
  const TOMBSTONE_TTL_MS = 30 * 24 * 60 * 60 * 1000;

  const encoder = new TextEncoder();
  const decoder = new TextDecoder();

  const PROJECT_COLORS = [
    '#1c1b19', '#3f48cc', '#1d6f63', '#b84a27',
    '#a16207', '#7c3aed', '#0284c7', '#be185d'
  ];

  function byteLength(str) {
    return encoder.encode(str).length;
  }

  function isSafeHttpUrl(raw) {
    return /^https?:\/\//i.test(String(raw || '').trim());
  }

  function todayIso(offsetDays = 0) {
    const d = new Date();
    if (offsetDays) d.setDate(d.getDate() + offsetDays);
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${y}-${m}-${day}`;
  }

  function makeId(prefix = 'n') {
    return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`;
  }

  function defaultProjects() {
    return [
      { id: 'general', name: 'General', color: '#1c1b19', links: [], updatedAt: 1 },
      { id: 'work', name: 'Work', color: '#1d6f63', links: [], updatedAt: 1 }
    ];
  }

  function defaultTemplates() {
    return [
      {
        id: 'tpl_pr',
        name: 'PR Review',
        items: ['Verify edge cases & error handling', 'Run tests locally', 'Check diff for secrets or debug logs'],
        updatedAt: 1
      },
      {
        id: 'tpl_deploy',
        name: 'Deploy Check',
        items: ['Confirm env variables & migrations', 'Smoke test staging build', 'Monitor error logs after rollout'],
        updatedAt: 1
      }
    ];
  }

  function defaultData() {
    const now = Date.now();
    const today = todayIso();
    return {
      version: 3,
      settings: {
        theme: 'paper',
        accent: 'indigo',
        autoCarryOver: true,
        activeProjectId: 'all',
        toolbarMode: 'popup',
        voiceLang: 'en-US',
        updatedAt: now
      },
      projects: defaultProjects(),
      deletedProjectIds: {},
      templates: defaultTemplates(),
      deletedTemplateIds: {},
      handoff: {
        note: '',
        updatedAt: null,
        savedTabs: [],
        dismissedAt: null
      },
      notes: [
        {
          id: makeId('welcome'),
          projectId: 'general',
          section: 'daily',
          date: today,
          title: 'Welcome to deskpap',
          blocks: [
            { id: makeId('b'), type: 'todo', text: 'Create a project and pin your repo/staging links', done: false, priority: false, kind: 'idea', lang: 'text' },
            { id: makeId('b'), type: 'todo', text: 'Click Wrap Up before leaving office to hand off to home', done: false, priority: false, kind: 'idea', lang: 'text' },
            { id: makeId('b'), type: 'callout', kind: 'idea', text: 'Your notes sync automatically with your Chrome Google Account — zero setup required.', done: false, priority: false, lang: 'text' }
          ],
          tags: ['start'],
          sourceUrl: null,
          pinned: true,
          archived: false,
          updatedAt: now
        }
      ],
      deletedIds: {},
      meta: {
        lastLocalUpdate: now,
        lastChromeSync: null,
        lastDriveSync: null,
        lastCarriedDate: null,
        syncTrimmed: false
      }
    };
  }

  function normalizeLinks(rawLinks) {
    if (!Array.isArray(rawLinks)) return [];
    const out = [];
    for (const l of rawLinks) {
      if (!l || typeof l !== 'object') continue;
      const url = String(l.url || '').trim();
      if (!isSafeHttpUrl(url)) continue;
      const title = String(l.title || '').trim().slice(0, 36) || url.replace(/^https?:\/\/(www\.)?/i, '').slice(0, 28);
      out.push({ id: String(l.id || makeId('l')), title, url });
      if (out.length >= 8) break;
    }
    return out;
  }

  function normalizeProjects(rawProjects) {
    if (!Array.isArray(rawProjects) || !rawProjects.length) {
      return defaultProjects();
    }
    const seen = new Set();
    const list = [];
    for (const p of rawProjects) {
      if (!p || typeof p !== 'object') continue;
      const id = String(p.id || '').trim() || makeId('p');
      if (seen.has(id)) continue;
      seen.add(id);
      const name = String(p.name || '').trim().slice(0, 32) || 'Untitled';
      const color = /^#[0-9a-f]{3,8}$/i.test(p.color || '') ? p.color : PROJECT_COLORS[list.length % PROJECT_COLORS.length];
      list.push({ id, name, color, links: normalizeLinks(p.links), updatedAt: Number(p.updatedAt) || 0 });
    }
    if (!seen.has('general')) {
      list.unshift({ id: 'general', name: 'General', color: '#1c1b19', links: [], updatedAt: 0 });
    }
    return list;
  }

  function normalizeTemplates(rawTemplates) {
    if (rawTemplates === undefined) return defaultTemplates();
    if (!Array.isArray(rawTemplates)) return [];
    const seen = new Set();
    const list = [];
    for (const t of rawTemplates) {
      if (!t || typeof t !== 'object') continue;
      const id = String(t.id || '').trim() || makeId('tpl');
      if (seen.has(id)) continue;
      seen.add(id);
      const name = String(t.name || '').trim().slice(0, 36) || 'Template';
      const items = Array.isArray(t.items)
        ? t.items.map((x) => String(x || '').trim()).filter(Boolean).slice(0, 25)
        : [];
      if (items.length) {
        list.push({ id, name, items, updatedAt: Number(t.updatedAt) || 0 });
      }
    }
    return list;
  }

  function normalizeData(raw) {
    if (!raw || typeof raw !== 'object') return defaultData();
    const rawSettings = raw.settings || {};
    const rawHandoff = raw.handoff || {};
    const rawMeta = raw.meta || {};

    const projects = normalizeProjects(raw.projects);
    const validProjectIds = new Set(projects.map((p) => p.id));
    const templates = normalizeTemplates(raw.templates);

    const merged = {
      version: 3,
      settings: {
        theme: rawSettings.theme === 'obsidian' ? 'obsidian' : 'paper',
        accent: ['indigo', 'sage', 'terra', 'amber', 'mono'].includes(rawSettings.accent) ? rawSettings.accent : 'indigo',
        autoCarryOver: rawSettings.autoCarryOver !== undefined ? Boolean(rawSettings.autoCarryOver) : true,
        activeProjectId: typeof rawSettings.activeProjectId === 'string' &&
          (rawSettings.activeProjectId === 'all' || validProjectIds.has(rawSettings.activeProjectId))
          ? rawSettings.activeProjectId
          : 'all',
        toolbarMode: rawSettings.toolbarMode === 'sidepanel' ? 'sidepanel' : 'popup',
        voiceLang: typeof rawSettings.voiceLang === 'string' && /^[a-z]{2,3}(-[A-Z0-9]{2,4})?$/.test(rawSettings.voiceLang) ? rawSettings.voiceLang : 'en-US',
        updatedAt: Number(rawSettings.updatedAt) || 0
      },
      projects,
      deletedProjectIds: raw.deletedProjectIds && typeof raw.deletedProjectIds === 'object' ? Object.assign({}, raw.deletedProjectIds) : {},
      templates,
      deletedTemplateIds: raw.deletedTemplateIds && typeof raw.deletedTemplateIds === 'object' ? Object.assign({}, raw.deletedTemplateIds) : {},
      handoff: {
        note: typeof rawHandoff.note === 'string' ? rawHandoff.note : '',
        updatedAt: Number(rawHandoff.updatedAt) || null,
        savedTabs: Array.isArray(rawHandoff.savedTabs)
          ? rawHandoff.savedTabs
              .filter((t) => t && isSafeHttpUrl(t.url))
              .slice(0, 6)
              .map((t) => ({ title: String(t.title || '').slice(0, 64), url: String(t.url).trim() }))
          : [],
        dismissedAt: Number(rawHandoff.dismissedAt) || null
      },
      notes: Array.isArray(raw.notes) ? raw.notes : [],
      deletedIds: raw.deletedIds && typeof raw.deletedIds === 'object' ? Object.assign({}, raw.deletedIds) : {},
      meta: {
        lastLocalUpdate: Number(rawMeta.lastLocalUpdate) || 0,
        lastChromeSync: Number(rawMeta.lastChromeSync) || null,
        lastDriveSync: Number(rawMeta.lastDriveSync) || null,
        lastCarriedDate: rawMeta.lastCarriedDate || null,
        syncTrimmed: Boolean(rawMeta.syncTrimmed)
      }
    };

    merged.notes = merged.notes.map((n) => {
      const legacySection = ['daily', 'projects', 'bugs', 'scratch'].includes(n.section) ? n.section : 'daily';
      const fallbackProject = legacySection === 'projects' && validProjectIds.has('work') ? 'work' : 'general';
      const projectId = n.projectId && validProjectIds.has(n.projectId) ? n.projectId : fallbackProject;

      const tags = Array.isArray(n.tags) ? n.tags.filter(Boolean).map(String) : [];
      if (legacySection === 'bugs' && !tags.includes('bug')) tags.push('bug');

      return {
        id: n.id || makeId('n'),
        projectId,
        section: legacySection,
        date: /^\d{4}-\d{2}-\d{2}$/.test(n.date || '') ? n.date : todayIso(),
        title: typeof n.title === 'string' ? n.title : '',
        blocks: Array.isArray(n.blocks) ? n.blocks.map((b) => ({
          id: b.id || makeId('b'),
          type: ['todo', 'text', 'code', 'callout'].includes(b.type) ? b.type : 'text',
          text: typeof b.text === 'string' ? b.text : '',
          done: Boolean(b.done),
          priority: Boolean(b.priority),
          kind: ['idea', 'bug', 'reminder'].includes(b.kind) ? b.kind : 'idea',
          lang: typeof b.lang === 'string' ? b.lang : 'text'
        })) : [],
        tags: [...new Set(tags)],
        sourceUrl: isSafeHttpUrl(n.sourceUrl) ? String(n.sourceUrl).trim() : null,
        pinned: Boolean(n.pinned),
        archived: Boolean(n.archived),
        updatedAt: Number(n.updatedAt) || 0
      };
    });

    const cutoff = Date.now() - TOMBSTONE_TTL_MS;
    for (const mapObj of [merged.deletedIds, merged.deletedProjectIds, merged.deletedTemplateIds]) {
      for (const id of Object.keys(mapObj)) {
        if ((Number(mapObj[id]) || 0) < cutoff) delete mapObj[id];
      }
    }
    return merged;
  }

  function mergeStates(localRaw, remoteRaw) {
    const local = normalizeData(localRaw);
    const remote = normalizeData(remoteRaw);

    const deletedProjectIds = {};
    for (const id of new Set([...Object.keys(local.deletedProjectIds), ...Object.keys(remote.deletedProjectIds)])) {
      deletedProjectIds[id] = Math.max(Number(local.deletedProjectIds[id]) || 0, Number(remote.deletedProjectIds[id]) || 0);
    }

    const projMap = new Map();
    for (const p of local.projects) projMap.set(p.id, p);
    for (const r of remote.projects) {
      const ex = projMap.get(r.id);
      if (!ex || (Number(r.updatedAt) || 0) > (Number(ex.updatedAt) || 0)) {
        projMap.set(r.id, r);
      }
    }
    const projects = [];
    for (const p of projMap.values()) {
      const delTs = deletedProjectIds[p.id] || 0;
      if (p.id !== 'general' && delTs >= (Number(p.updatedAt) || 0)) continue;
      projects.push(p);
    }

    const deletedTemplateIds = {};
    for (const id of new Set([...Object.keys(local.deletedTemplateIds), ...Object.keys(remote.deletedTemplateIds)])) {
      deletedTemplateIds[id] = Math.max(Number(local.deletedTemplateIds[id]) || 0, Number(remote.deletedTemplateIds[id]) || 0);
    }
    const tplMap = new Map();
    for (const t of local.templates) tplMap.set(t.id, t);
    for (const r of remote.templates) {
      const ex = tplMap.get(r.id);
      if (!ex || (Number(r.updatedAt) || 0) > (Number(ex.updatedAt) || 0)) {
        tplMap.set(r.id, r);
      }
    }
    const templates = [];
    for (const t of tplMap.values()) {
      const delTs = deletedTemplateIds[t.id] || 0;
      if (delTs >= (Number(t.updatedAt) || 0)) continue;
      templates.push(t);
    }

    const deletedIds = {};
    for (const id of new Set([...Object.keys(local.deletedIds), ...Object.keys(remote.deletedIds)])) {
      deletedIds[id] = Math.max(Number(local.deletedIds[id]) || 0, Number(remote.deletedIds[id]) || 0);
    }

    const noteMap = new Map();
    for (const n of local.notes) noteMap.set(n.id, n);
    for (const r of remote.notes) {
      const existing = noteMap.get(r.id);
      if (!existing || (Number(r.updatedAt) || 0) > (Number(existing.updatedAt) || 0)) {
        noteMap.set(r.id, r);
      }
    }

    const notes = [];
    for (const n of noteMap.values()) {
      const delTs = deletedIds[n.id] || 0;
      if (delTs >= (Number(n.updatedAt) || 0)) continue;
      notes.push(n);
    }

    notes.sort((a, b) => {
      if (a.pinned !== b.pinned) return a.pinned ? -1 : 1;
      return (b.updatedAt || 0) - (a.updatedAt || 0);
    });

    const localHoTs = Number(local.handoff.updatedAt) || 0;
    const remoteHoTs = Number(remote.handoff.updatedAt) || 0;
    let handoff = remoteHoTs > localHoTs ? Object.assign({}, remote.handoff) : Object.assign({}, local.handoff);
    if (remoteHoTs === localHoTs && localHoTs > 0) {
      const dis = Math.max(Number(local.handoff.dismissedAt) || 0, Number(remote.handoff.dismissedAt) || 0);
      if (dis) handoff.dismissedAt = dis;
    }

    const localSetTs = Number(local.settings.updatedAt) || 0;
    const remoteSetTs = Number(remote.settings.updatedAt) || 0;
    const mergedSettings = remoteSetTs > localSetTs
      ? Object.assign({}, local.settings, remote.settings)
      : Object.assign({}, remote.settings, local.settings);

    return normalizeData({
      version: 3,
      settings: mergedSettings,
      projects,
      deletedProjectIds,
      templates,
      deletedTemplateIds,
      handoff,
      notes,
      deletedIds,
      meta: {
        lastLocalUpdate: Math.max(local.meta.lastLocalUpdate || 0, remote.meta.lastLocalUpdate || 0),
        lastChromeSync: Math.max(local.meta.lastChromeSync || 0, remote.meta.lastChromeSync || 0) || null,
        lastDriveSync: Math.max(local.meta.lastDriveSync || 0, remote.meta.lastDriveSync || 0) || null,
        lastCarriedDate: local.meta.lastCarriedDate || remote.meta.lastCarriedDate || null,
        syncTrimmed: Boolean(local.meta.syncTrimmed)
      }
    });
  }

  function splitIntoUtf8Chunks(str, maxBytes) {
    const bytes = encoder.encode(str);
    const chunks = [];
    let offset = 0;
    const itemLimit = 7600; // Leave headroom for key prefix + quotes under Chrome's 8,192 byte item cap
    while (offset < bytes.length) {
      let end = Math.min(offset + maxBytes, bytes.length);
      let pushed = false;
      while (end > offset) {
        if (end < bytes.length) {
          while (end > offset && (bytes[end] & 0b11000000) === 0b10000000) {
            end--;
          }
        }
        const candidate = decoder.decode(bytes.subarray(offset, end));
        if (byteLength(JSON.stringify(candidate)) <= itemLimit) {
          chunks.push(candidate);
          offset = end;
          pushed = true;
          break;
        }
        // Shrink proportionally if JSON escaping expanded the byte size past Chrome's item limit
        const excessRatio = itemLimit / byteLength(JSON.stringify(candidate));
        end = Math.max(offset + 1, offset + Math.floor((end - offset) * excessRatio * 0.92));
      }
      if (!pushed) {
        // Fallback guard if a single scalar could not fit (cannot occur within 7600 bytes)
        offset++;
      }
    }
    return chunks;
  }

  function buildSyncPayload(data) {
    const basePayload = {
      version: 3,
      settings: {
        theme: data.settings.theme,
        accent: data.settings.accent,
        autoCarryOver: data.settings.autoCarryOver,
        activeProjectId: data.settings.activeProjectId,
        toolbarMode: data.settings.toolbarMode === 'sidepanel' ? 'sidepanel' : 'popup',
        voiceLang: data.settings.voiceLang || 'en-US',
        updatedAt: Number(data.settings.updatedAt) || 0
      },
      projects: data.projects,
      deletedProjectIds: data.deletedProjectIds,
      templates: data.templates,
      deletedTemplateIds: data.deletedTemplateIds,
      handoff: data.handoff,
      deletedIds: data.deletedIds,
      notes: data.notes,
      meta: { lastLocalUpdate: data.meta.lastLocalUpdate }
    };

    let json = JSON.stringify(basePayload);
    let trimmed = false;

    if (byteLength(json) > MAX_SYNC_TOTAL_BYTES) {
      trimmed = true;
      // Prioritize active (non-archived) -> pinned -> newest
      const prioritized = [...data.notes].sort((a, b) => {
        if (Boolean(a.archived) !== Boolean(b.archived)) return a.archived ? 1 : -1;
        if (a.pinned !== b.pinned) return a.pinned ? -1 : 1;
        return (b.updatedAt || 0) - (a.updatedAt || 0);
      });
      const kept = [];
      for (const note of prioritized) {
        kept.push(note);
        basePayload.notes = kept;
        const candidate = JSON.stringify(basePayload);
        if (byteLength(candidate) > MAX_SYNC_TOTAL_BYTES) {
          kept.pop();
          break;
        }
      }
      basePayload.notes = kept;
      json = JSON.stringify(basePayload);
    }

    return { json, trimmed };
  }

  let syncChain = Promise.resolve();

  const Store = {
    PROJECT_COLORS,
    todayIso,
    makeId,
    isSafeHttpUrl,
    defaultData,
    normalizeData,
    mergeStates,

    async loadLocal() {
      const res = await chrome.storage.local.get(LOCAL_KEY);
      if (!res[LOCAL_KEY]) {
        const fresh = defaultData();
        await chrome.storage.local.set({ [LOCAL_KEY]: fresh });
        return fresh;
      }
      return normalizeData(res[LOCAL_KEY]);
    },

    async saveLocal(data) {
      data.meta = data.meta || {};
      data.meta.lastLocalUpdate = Date.now();
      await chrome.storage.local.set({ [LOCAL_KEY]: data });
      return data;
    },

    async pushChromeSync(data) {
      if (!chrome.storage || !chrome.storage.sync) {
        return { ok: false, error: 'Chrome Sync unavailable', bytes: 0, trimmed: false };
      }
      const { json, trimmed } = buildSyncPayload(data);
      const chunks = splitIntoUtf8Chunks(json, MAX_CHUNK_BYTES);

      const existingMetaRes = await chrome.storage.sync.get(SYNC_META_KEY);
      const oldCount = (existingMetaRes[SYNC_META_KEY] && existingMetaRes[SYNC_META_KEY].count) || 0;

      const toSet = {
        [SYNC_META_KEY]: {
          count: chunks.length,
          updatedAt: data.meta.lastLocalUpdate || Date.now(),
          trimmed
        }
      };
      chunks.forEach((chunk, i) => {
        toSet[`${SYNC_CHUNK_PREFIX}${i}`] = chunk;
      });

      await chrome.storage.sync.set(toSet);

      if (oldCount > chunks.length) {
        const stale = [];
        for (let i = chunks.length; i < oldCount; i++) stale.push(`${SYNC_CHUNK_PREFIX}${i}`);
        await chrome.storage.sync.remove(stale);
      }

      data.meta.lastChromeSync = Date.now();
      data.meta.syncTrimmed = trimmed;
      await chrome.storage.local.set({ [LOCAL_KEY]: data });

      return { ok: true, bytes: byteLength(json), maxBytes: MAX_SYNC_TOTAL_BYTES, trimmed };
    },

    async pullChromeSync() {
      if (!chrome.storage || !chrome.storage.sync) return null;
      const metaRes = await chrome.storage.sync.get(SYNC_META_KEY);
      const meta = metaRes[SYNC_META_KEY];
      if (!meta || !meta.count) return null;

      const keys = [];
      for (let i = 0; i < meta.count; i++) keys.push(`${SYNC_CHUNK_PREFIX}${i}`);
      const chunkRes = await chrome.storage.sync.get(keys);
      const parts = [];
      for (let i = 0; i < meta.count; i++) {
        if (typeof chunkRes[`${SYNC_CHUNK_PREFIX}${i}`] !== 'string') return null;
        parts.push(chunkRes[`${SYNC_CHUNK_PREFIX}${i}`]);
      }
      try {
        return normalizeData(JSON.parse(parts.join('')));
      } catch (e) {
        return null;
      }
    },

    async getChromeSyncUsage() {
      if (!chrome.storage || !chrome.storage.sync || !chrome.storage.sync.getBytesInUse) {
        return { used: 0, max: 102400 };
      }
      return new Promise((resolve) => {
        chrome.storage.sync.getBytesInUse(null, (bytes) => {
          if (chrome.runtime && chrome.runtime.lastError) {
            resolve({ used: 0, max: 102400 });
            return;
          }
          resolve({ used: bytes || 0, max: 102400 });
        });
      });
    },

    syncWithChrome(currentData) {
      const run = syncChain.then(async () => {
        const remote = await this.pullChromeSync();
        const merged = remote ? mergeStates(currentData, remote) : currentData;
        const pushRes = await this.pushChromeSync(merged);
        return { data: merged, pushRes };
      });
      syncChain = run.catch(() => {});
      return run;
    },

    getProjectById(data, id) {
      return (data.projects || []).find((p) => p.id === id) || (data.projects && data.projects[0]) || { id: 'general', name: 'General', color: '#1c1b19', links: [] };
    },

    getProjectOpenTodos(data, projectId) {
      let count = 0;
      for (const n of data.notes) {
        if (n.archived) continue;
        if (projectId !== 'all' && n.projectId !== projectId) continue;
        for (const b of n.blocks) {
          if (b.type === 'todo' && !b.done && b.text.trim()) count++;
        }
      }
      return count;
    },

    getOrCreateChecklist(data, projectId = 'general', targetDate = todayIso()) {
      const now = Date.now();
      const isChecklistCard = (n) => {
        if (n.archived || n.projectId !== projectId) return false;
        const normTitle = (n.title || '').trim().toLowerCase().replace(/\s+/g, '');
        return normTitle === 'checklist' || (String(n.id || '').startsWith('cl_') && n.blocks.every((b) => b.type === 'todo'));
      };
      let card = data.notes.find((n) => n.date === targetDate && isChecklistCard(n));
      if (!card && targetDate === todayIso()) {
        // Reuse an existing all-open checklist (even if renamed like "Check List") instead of splitting cards
        card = data.notes.find(
          (n) => isChecklistCard(n) && n.blocks.length > 0 && n.blocks.every((b) => b.type === 'todo' && !b.done)
        );
        if (card) {
          card.date = targetDate;
          card.updatedAt = now;
        }
      }
      if (!card) {
        card = {
          id: makeId('cl'),
          projectId,
          section: 'daily',
          date: targetDate,
          title: 'Checklist',
          blocks: [],
          tags: [],
          sourceUrl: null,
          pinned: false,
          archived: false,
          updatedAt: now
        };
        data.notes.unshift(card);
      }
      return card;
    },

    cleanupEmptyNote(data, note, now = Date.now()) {
      if (!note) return false;
      if (note.blocks.every((b) => !b.text.trim())) {
        data.notes = data.notes.filter((n) => n.id !== note.id);
        data.deletedIds[note.id] = now;
        return true;
      }
      note.updatedAt = now;
      return false;
    },

    moveBlockToNote(data, srcNoteId, blockId, dstNoteId, dstIdx = 0) {
      const srcNote = data.notes.find((n) => n.id === srcNoteId);
      const dstNote = data.notes.find((n) => n.id === dstNoteId);
      if (!srcNote || !dstNote || srcNote === dstNote) return { moved: false };
      const srcIdx = srcNote.blocks.findIndex((b) => b.id === blockId);
      if (srcIdx < 0 || dstIdx < 0 || dstIdx > dstNote.blocks.length) return { moved: false };

      const now = Date.now();
      const [blk] = srcNote.blocks.splice(srcIdx, 1);
      dstNote.blocks.splice(dstIdx, 0, blk);
      dstNote.updatedAt = now;
      const sourceDeleted = this.cleanupEmptyNote(data, srcNote, now);
      return { moved: true, sourceDeleted, destCardId: dstNote.id };
    },

    moveTodoToProject(data, sourceNoteId, blockId, targetProjectId) {
      if (!targetProjectId || !data.projects.some((p) => p.id === targetProjectId)) {
        return { moved: false };
      }
      const sourceNote = data.notes.find((n) => n.id === sourceNoteId);
      if (!sourceNote || sourceNote.projectId === targetProjectId) return { moved: false };
      const blkIdx = sourceNote.blocks.findIndex((b) => b.id === blockId);
      if (blkIdx < 0) return { moved: false };

      const now = Date.now();
      const [blk] = sourceNote.blocks.splice(blkIdx, 1);
      const destCard = this.getOrCreateChecklist(data, targetProjectId, todayIso());
      destCard.blocks.push(blk);
      destCard.updatedAt = now;

      const sourceDeleted = this.cleanupEmptyNote(data, sourceNote, now);
      return { moved: true, sourceDeleted, destCardId: destCard.id };
    },

    toStandupReport(data, date = todayIso(), projectId = 'all') {
      const done = [];
      const nextPriority = [];
      const nextNormal = [];
      const bugs = [];
      const today = todayIso();
      const includeOpenPast = date === today && Boolean(data.settings && data.settings.autoCarryOver);
      for (const n of data.notes) {
        if (n.archived) continue;
        if (projectId !== 'all' && n.projectId !== projectId) continue;
        const isTargetDate = n.date === date;
        const isOpenPast = includeOpenPast && n.date < date;
        if (!isTargetDate && !isOpenPast) continue;
        const proj = this.getProjectById(data, n.projectId);
        const prefix = projectId === 'all' ? `[${proj.name}] ` : '';
        for (const b of n.blocks) {
          const txt = (b.text || '').trim();
          if (!txt) continue;
          if (b.type === 'todo') {
            if (b.done && isTargetDate) done.push(`- ${prefix}${txt}`);
            else if (!b.done && b.priority) nextPriority.push(`- ${prefix}[!] ${txt}`);
            else if (!b.done) nextNormal.push(`- ${prefix}${txt}`);
          } else if (isTargetDate && b.type === 'callout' && b.kind === 'bug') {
            bugs.push(`- ${prefix}${txt}`);
          }
        }
      }
      const next = [...nextPriority, ...nextNormal];
      const lines = [`**Standup / EOD (${date})**`];
      lines.push('', '**Done:**', ...(done.length ? done : ['- (none yet)']));
      lines.push('', '**Next:**', ...(next.length ? next : ['- (all clear)']));
      if (bugs.length) lines.push('', '**Blockers / Bugs:**', ...bugs);
      return lines.join('\n');
    },

    archiveCompleted(data, today = todayIso()) {
      const now = Date.now();
      let count = 0;
      for (const n of data.notes) {
        if (n.archived || n.pinned) continue;
        if (n.date >= today) continue;
        const todos = n.blocks.filter((b) => b.type === 'todo' && b.text.trim());
        const hasOther = n.blocks.some((b) => b.type !== 'todo' && b.text.trim());
        if (todos.length > 0 && !hasOther && todos.every((b) => b.done)) {
          n.archived = true;
          n.updatedAt = now;
          count++;
        }
      }
      return count;
    },

    toMarkdown(data, filterDate = null) {
      const lines = [filterDate ? `# deskpap — ${filterDate}` : '# deskpap Notebook Export', ''];
      if (data.handoff && data.handoff.note && (!filterDate || filterDate === todayIso())) {
        lines.push('## Hand-off Note', data.handoff.note, '');
        if (data.handoff.savedTabs && data.handoff.savedTabs.length) {
          lines.push('### Saved Tabs');
          data.handoff.savedTabs.forEach((t) => {
            if (isSafeHttpUrl(t.url)) lines.push(`- [${t.title || t.url}](${t.url})`);
          });
          lines.push('');
        }
      }
      const notes = filterDate ? data.notes.filter((n) => n.date === filterDate && !n.archived) : data.notes;
      if (!notes.length) {
        lines.push('_No notes recorded._');
        return lines.join('\n');
      }
      for (const n of notes) {
        const proj = this.getProjectById(data, n.projectId);
        lines.push(`## ${n.title || proj.name} (${n.date})${n.archived ? ' [Archived]' : ''}`);
        lines.push(`Project: ${proj.name}`);
        if (n.tags.length) lines.push(`Tags: ${n.tags.map((t) => `#${t}`).join(' ')}`);
        if (n.sourceUrl && isSafeHttpUrl(n.sourceUrl)) lines.push(`Source: ${n.sourceUrl}`);
        lines.push('');
        for (const b of n.blocks) {
          if (b.type === 'todo') lines.push(`- [${b.done ? 'x' : ' '}] ${b.priority ? '[!] ' : ''}${b.text}`);
          else if (b.type === 'code') lines.push(`\`\`\`${b.lang || ''}`, b.text, '```');
          else if (b.type === 'callout') lines.push(`> **${(b.kind || 'note').toUpperCase()}:** ${b.text}`);
          else lines.push(b.text);
        }
        lines.push('');
      }
      return lines.join('\n');
    },

    getUnfinishedFromPast(data, today = todayIso(), projectId = 'all') {
      const items = [];
      for (const n of data.notes) {
        if (n.archived || n.date >= today) continue;
        if (projectId !== 'all' && n.projectId !== projectId) continue;
        for (const b of n.blocks) {
          if (b.type === 'todo' && !b.done && b.text.trim()) {
            items.push({ noteId: n.id, blockId: b.id, text: b.text, priority: Boolean(b.priority), fromDate: n.date, projectId: n.projectId });
          }
        }
      }
      return items;
    },

    getStats(data, { date = null, projectId = 'all' } = {}) {
      let total = 0;
      let done = 0;
      let notesCount = 0;
      for (const n of data.notes) {
        if (n.archived) continue;
        if (date && n.date !== date) continue;
        if (projectId !== 'all' && n.projectId !== projectId) continue;
        notesCount++;
        for (const b of n.blocks) {
          if (b.type === 'todo' && b.text.trim()) {
            total++;
            if (b.done) done++;
          }
        }
      }
      return { total, done, notesCount };
    }
  };

  global.DeskpapStore = Store;
})(typeof window !== 'undefined' ? window : self);
