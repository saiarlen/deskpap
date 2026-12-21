/* deskpap background service worker — ultra-lightweight event-driven */
importScripts('store.js');

const MENU_CLIP_ID = 'deskpap-clip-selection';
const MENU_CLIP_TODO_ID = 'deskpap-clip-todo';

function todayIso() {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

function makeId(prefix = 'n') {
  return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`;
}

function setupMenus() {
  chrome.contextMenus.removeAll(() => {
    chrome.contextMenus.create({
      id: MENU_CLIP_ID,
      title: 'Save note to deskpap',
      contexts: ['selection']
    });
    chrome.contextMenus.create({
      id: MENU_CLIP_TODO_ID,
      title: 'Add as todo in deskpap',
      contexts: ['selection']
    });
  });
}

async function applyPanelBehavior() {
  if (!chrome.sidePanel || !chrome.sidePanel.setPanelBehavior) return;
  try {
    const data = await self.DeskpapStore.loadLocal();
    const openSidePanel = Boolean(data.settings && data.settings.toolbarMode === 'sidepanel');
    await chrome.sidePanel.setPanelBehavior({ openPanelOnActionClick: openSidePanel });
  } catch (e) {}
}

chrome.runtime.onInstalled.addListener(() => {
  setupMenus();
  applyPanelBehavior();
});

chrome.runtime.onStartup.addListener(() => {
  setupMenus();
  applyPanelBehavior();
});

chrome.storage.onChanged.addListener((changes, area) => {
  if (area === 'local' && changes.deskpap_data && changes.deskpap_data.newValue) {
    const mode = changes.deskpap_data.newValue.settings && changes.deskpap_data.newValue.settings.toolbarMode;
    if (chrome.sidePanel && chrome.sidePanel.setPanelBehavior) {
      chrome.sidePanel.setPanelBehavior({ openPanelOnActionClick: mode === 'sidepanel' }).catch(() => {});
    }
  }
});

chrome.contextMenus.onClicked.addListener(async (info, tab) => {
  if (!info.selectionText) return;
  const text = info.selectionText.trim();
  if (!text) return;

  const isTodo = info.menuItemId === MENU_CLIP_TODO_ID;
  const now = Date.now();
  const date = todayIso();

  try {
    const data = await self.DeskpapStore.loadLocal();

    const noteTitle = tab && tab.title ? tab.title.slice(0, 72) : 'Web Clip';
    const sourceUrl = tab && tab.url && /^https?:\/\//i.test(tab.url) ? tab.url : null;

    const targetProject = data.settings && data.settings.activeProjectId && data.settings.activeProjectId !== 'all'
      ? data.settings.activeProjectId
      : 'general';

    const note = {
      id: makeId('n'),
      projectId: targetProject,
      section: 'daily',
      date,
      title: isTodo ? '' : noteTitle,
      blocks: [
        isTodo
          ? { id: makeId('b'), type: 'todo', text, done: false, kind: 'idea', lang: 'text' }
          : { id: makeId('b'), type: 'text', text, done: false, kind: 'idea', lang: 'text' }
      ],
      tags: isTodo ? ['clipped'] : ['clip'],
      sourceUrl,
      pinned: false,
      updatedAt: now
    };

    data.notes.unshift(note);
    await self.DeskpapStore.saveLocal(data);
    // Push directly to Chrome Sync so closing Chrome after clipping won't lose the note
    self.DeskpapStore.syncWithChrome(data).catch(() => {});

    // Badge flash confirmation
    chrome.action.setBadgeText({ text: '+1' });
    chrome.action.setBadgeBackgroundColor({ color: '#4f46e5' });
    setTimeout(() => {
      chrome.action.setBadgeText({ text: '' });
    }, 1800);
  } catch (err) {
    console.error('deskpap clip failed:', err);
  }
});

chrome.commands.onCommand.addListener(async (command) => {
  if (command === 'open-sidepanel') {
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
    if (tab && chrome.sidePanel && chrome.sidePanel.open) {
      try {
        await chrome.sidePanel.open({ windowId: tab.windowId });
      } catch (e) {
        // Fallback: open full-page tab
        chrome.tabs.create({ url: chrome.runtime.getURL('fullpage.html') });
      }
    }
  }
});

// Ensure Chrome Sync still finishes if popup or side panel closes immediately after an edit
chrome.runtime.onMessage.addListener((msg, _sender, sendResponse) => {
  if (msg && msg.type === 'deskpap-sync') {
    self.DeskpapStore.loadLocal()
      .then((data) => self.DeskpapStore.syncWithChrome(data))
      .then(() => sendResponse({ ok: true }))
      .catch(() => sendResponse({ ok: false }));
    return true;
  }
});
