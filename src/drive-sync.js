/* deskpap Google Sign-In & Drive appDataFolder Sync (One-Click via chrome.identity.getAuthToken) */
(function (global) {
  'use strict';

  const BACKUP_FILE_NAME = 'deskpap-backup.json';

  function isConfigured() {
    try {
      const m = chrome.runtime.getManifest();
      return Boolean(m && m.oauth2 && m.oauth2.client_id && String(m.oauth2.client_id).trim());
    } catch (e) {
      return false;
    }
  }

  function getRedirectUrl() {
    try {
      return chrome.identity && chrome.identity.getRedirectURL ? chrome.identity.getRedirectURL() : '';
    } catch (e) {
      return '';
    }
  }

  function getChromeEmail() {
    return new Promise((resolve) => {
      if (!chrome.identity || !chrome.identity.getProfileUserInfo) {
        resolve('');
        return;
      }
      chrome.identity.getProfileUserInfo({ accountStatus: 'ANY' }, (info) => {
        if (chrome.runtime.lastError || !info) {
          resolve('');
          return;
        }
        resolve(info.email || '');
      });
    });
  }

  function getAuthToken(interactive = true) {
    return new Promise((resolve, reject) => {
      if (!isConfigured()) {
        reject(new Error('Google Drive OAuth is not configured in manifest.json yet.'));
        return;
      }
      if (!chrome.identity || !chrome.identity.getAuthToken) {
        reject(new Error('Chrome Identity API is unavailable.'));
        return;
      }
      chrome.identity.getAuthToken({ interactive }, (token) => {
        if (chrome.runtime.lastError || !token) {
          reject(new Error((chrome.runtime.lastError && chrome.runtime.lastError.message) || 'Google sign-in cancelled.'));
          return;
        }
        resolve(token);
      });
    });
  }

  function removeCachedToken(token) {
    return new Promise((resolve) => {
      if (!token || !chrome.identity || !chrome.identity.removeCachedAuthToken) {
        resolve();
        return;
      }
      chrome.identity.removeCachedAuthToken({ token }, () => resolve());
    });
  }

  async function isConnected() {
    if (!isConfigured()) return false;
    try {
      const token = await getAuthToken(false);
      return Boolean(token);
    } catch (e) {
      return false;
    }
  }

  async function disconnect() {
    try {
      const token = await getAuthToken(false);
      if (token) {
        await removeCachedToken(token);
        fetch(`https://accounts.google.com/o/oauth2/revoke?token=${encodeURIComponent(token)}`).catch(() => {});
      }
    } catch (e) {
      // Already disconnected
    }
  }

  async function findBackupFileId(token) {
    const q = encodeURIComponent(`name='${BACKUP_FILE_NAME}' and trashed=false`);
    const url = `https://www.googleapis.com/drive/v3/files?spaces=appDataFolder&q=${q}&fields=files(id,name,modifiedTime)&pageSize=1`;
    const res = await fetch(url, { headers: { Authorization: `Bearer ${token}` } });
    if (!res.ok) {
      if (res.status === 401) await removeCachedToken(token);
      throw new Error(`Drive search failed (${res.status}).`);
    }
    const json = await res.json();
    return json.files && json.files[0] ? json.files[0].id : null;
  }

  async function downloadBackup(token, fileId) {
    const res = await fetch(`https://www.googleapis.com/drive/v3/files/${fileId}?alt=media`, {
      headers: { Authorization: `Bearer ${token}` }
    });
    if (!res.ok) {
      if (res.status === 401) await removeCachedToken(token);
      throw new Error(`Drive download failed (${res.status}).`);
    }
    return res.json();
  }

  async function uploadBackup(token, fileId, data) {
    const payload = JSON.stringify(data, null, 0);
    if (fileId) {
      const res = await fetch(`https://www.googleapis.com/upload/drive/v3/files/${fileId}?uploadType=media`, {
        method: 'PATCH',
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: payload
      });
      if (res.ok) return res.json();
      if (res.status === 401) {
        await removeCachedToken(token);
        throw new Error('Google session expired. Click Sign in again.');
      }
      if (res.status !== 404) throw new Error(`Drive update failed (${res.status}).`);
    }

    const boundary = 'deskpap_b_' + Date.now().toString(36);
    const metadata = JSON.stringify({
      name: BACKUP_FILE_NAME,
      parents: ['appDataFolder'],
      mimeType: 'application/json'
    });
    const body =
      `--${boundary}\r\nContent-Type: application/json; charset=UTF-8\r\n\r\n${metadata}\r\n` +
      `--${boundary}\r\nContent-Type: application/json\r\n\r\n${payload}\r\n` +
      `--${boundary}--`;

    const res = await fetch('https://www.googleapis.com/upload/drive/v3/files?uploadType=multipart', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': `multipart/related; boundary=${boundary}`
      },
      body
    });
    if (!res.ok) {
      if (res.status === 401) await removeCachedToken(token);
      throw new Error(`Drive upload failed (${res.status}).`);
    }
    return res.json();
  }

  async function syncNow(currentData, interactive = false) {
    const token = await getAuthToken(interactive);
    const fileId = await findBackupFileId(token);
    let merged = currentData;
    if (fileId) {
      const remote = await downloadBackup(token, fileId);
      merged = global.DeskpapStore.mergeStates(currentData, remote);
    }
    merged.meta = merged.meta || {};
    merged.meta.lastDriveSync = Date.now();
    await uploadBackup(token, fileId, merged);
    await global.DeskpapStore.saveLocal(merged);
    return merged;
  }

  global.DeskpapDrive = {
    isConfigured,
    isConnected,
    getRedirectUrl,
    getChromeEmail,
    syncNow,
    disconnect
  };
})(typeof window !== 'undefined' ? window : self);
