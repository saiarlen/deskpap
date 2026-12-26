# Privacy Policy for deskpap

**Last updated:** December 21, 2026

**deskpap** is designed to keep your notes, checklists, and projects private under your own control.

## Data We Access and Store
- **Your Notes, Projects & Settings:** Stored locally in your browser (`chrome.storage.local`) and optionally synced across your own Chrome browsers via Chrome's built-in Google Account Sync (`chrome.storage.sync`).
- **Chrome Account Email (`identity.email`):** Read locally only to display which signed-in Chrome profile is syncing your notebook in the extension's Settings view. It is never transmitted to any third-party server.
- **Open Tab Titles & URLs (`tabs`):** Accessed **only** when you explicitly click **Wrap Up** with *"Include open browser tabs"* checked, or when switching between Popup, Side Panel, and Full Desk views. No browsing history is tracked or collected in the background.
- **Selected Page Text (`contextMenus`):** Accessed **only** when you highlight text and explicitly choose *"Save note to deskpap"* or *"Add as todo in deskpap"* from the right-click menu.
- **Optional Google Drive Sync (`identity` + `googleapis.com`):** When enabled with Google OAuth, backups are written solely to your own private Google Drive `appDataFolder` (`deskpap-backup.json`).
- **Optional Voice Typing (Microphone):** Accessed **only** when you explicitly click the Mic button or press `Alt+V` to dictate a note or todo via Chrome's built-in Web Speech API. Audio is never recorded, stored, or sent to any deskpap server.

## Data Sharing & Third Parties
- **deskpap** has no backend servers, no analytics, no telemetry, no ads, and does not sell, share, or transfer user data to any third party.

## Contact
For questions or data removal requests, open an issue at: https://github.com/saiarlen/deskpap/issues
