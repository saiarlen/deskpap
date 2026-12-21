# deskpap

A lightweight, zero-dependency Chrome extension (Manifest V3) built to replace your physical office notebook — with a tactile **Kindle Paper & Kindle Dark** UI, **Daily spreads**, **Projects**, **office-to-home Hand-off**, and **hybrid Google Sync**.

## Features
- **Three Switchable Views (Vice Versa):**
  - **Popup (`400×560`):** Instant quick capture, scrollable Project Switcher chips with sticky `+`, filtered checklist, live Sync button, and 1-click view switchers.
  - **Pin Panel (Side Panel):** Stays pinned beside your code/docs (`Cmd+Shift+K` on Mac / `Alt+Shift+D` on Windows/Linux) with **Today**, **Projects**, and **All Notes** tabs.
  - **Full Desk (`>= 780px`):** Responsive 2-column notebook workspace with project sidebar, open-todo badges, search, and full editor.
  - **Toolbar Icon Preference:** Choose in Settings whether clicking Chrome's toolbar icon opens **Popup** or **Pin Panel**.
- **Kindle E-Ink Design:** Soft paper-elevation shadows, ruled note lines, left margin rule, **Kindle Light** & **Kindle Dark** themes, and 5 ink accents (**Kindle Ink B&W**, **Indigo**, **Sage**, **Terracotta**, **Amber**).
- **Blocks & Organization:** Interactive checklists, notes, code snippets with 1-click copy, callouts (`idea` / `bug` / `reminder`), `#tags`, and auto carry-over for unfinished todos.
- **Office → Home Hand-off:** Use **Wrap Up** before leaving the office to save a *"Where I left off"* summary and optional open tabs.

## Install (Load Unpacked)
1. Clone this repository:
   ```bash
   git clone https://github.com/saiarlen/deskpap.git
   ```
2. Open `chrome://extensions` in Chrome and enable **Developer mode**.
3. Click **Load unpacked** and select the cloned `deskpap` folder.

## Google Sync
- **Automatic Chrome Google Account Sync (Active immediately):** Uses your signed-in Chrome profile with zero keys or setup, merging notes, projects, hand-offs, and settings across office and home (~100 KB quota).
- **One-Click Google Drive Backup (Optional, Unlimited):** Uses Chrome's native `chrome.identity.getAuthToken` (`Continue with Google`). For unpublished unpacked extensions, add an `oauth2.client_id` block to `manifest.json` once if you want Drive `appDataFolder` backups:
  ```json
  "oauth2": {
    "client_id": "YOUR_CHROME_APP_CLIENT_ID.apps.googleusercontent.com",
    "scopes": ["https://www.googleapis.com/auth/drive.appdata"]
  }
  ```

## Shortcuts
- `Cmd/Ctrl + K` — Instant search across all notes, todos, code, and `#tags`.
- `Enter` in quick composer — Add todo/note to the active project.
- `Enter` inside a todo — Adds the next todo underneath; `Backspace` on an empty todo removes it.
- Right-click selected text on any page → *Save note to deskpap* or *Add as todo in deskpap*.
