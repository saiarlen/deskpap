<div align="center">
  <img src="./icons/icon128.png" width="72" height="72" alt="deskpap logo" />
  <h1>deskpap</h1>
  <p><strong>Stop forgetting office notes, dev checklists, or todo lists when switching to your home computer.</strong><br/>deskpap replaces your paper notebook with a calm, tactile <strong>Kindle Light &amp; Kindle Dark</strong> workspace built directly into Chrome.</p>

  <p>
    <a href="https://chromewebstore.google.com/detail/deskpap/mdlapceahcngneoideaiejoaeedlnpfg">
      <img src="https://img.shields.io/badge/Chrome%20Web%20Store-Add%20to%20Chrome-1d6f63?style=for-the-badge&logo=googlechrome&logoColor=white" alt="Install on Chrome Web Store" />
    </a>
  </p>

  <p>
    <a href="https://github.com/saiarlen/deskpap/tags"><img src="https://img.shields.io/badge/version-v1.1.3-3f48cc?style=flat-square" alt="Version v1.1.3" /></a>
    <a href="./LICENSE"><img src="https://img.shields.io/badge/license-MIT-1f7a4c?style=flat-square" alt="MIT License" /></a>
    <img src="https://img.shields.io/badge/Manifest-V3-2c2a27?style=flat-square" alt="Manifest V3" />
    <img src="https://img.shields.io/badge/size-~54%20KB-1d6f63?style=flat-square" alt="Lightweight ~54 KB" />
    <a href="https://github.com/sponsors/saiarlen"><img src="https://img.shields.io/badge/Sponsor-%E2%9D%A4-b84a27?style=flat-square&logo=githubsponsors&logoColor=white" alt="Sponsor deskpap" /></a>
  </p>
</div>

---

## Preview

<table>
  <tr>
    <td align="center" width="50%">
      <strong>Full Desk — Kindle Light</strong><br/>
      <img src="./assets/screenshot-light.jpg" alt="deskpap Full Desk in Kindle Light mode" />
    </td>
    <td align="center" width="50%">
      <strong>Quick Popup — Kindle Dark</strong><br/>
      <img src="./assets/screenshot-dark.jpg" alt="deskpap Quick Popup in Kindle Dark mode" />
    </td>
  </tr>
</table>

---

## Features

### 1. Three Switchable Workspace Views
- **Quick Popup (`400×560`):** Sticky quick-capture bar, scrollable project switcher chips with sticky `+`, `Hide done` focus toggle, priority checklist, voice typing, and live sync status.
- **Pinned Side Panel:** Keep your notebook pinned beside docs, meetings, articles, or code (`Cmd+Shift+K` on Mac / `Alt+Shift+D` on Windows/Linux).
- **Full Desk:** Responsive 2-column notebook (`>= 780px`) with project sidebar, open-todo counts, quick-links, and full block editor.
- **Toolbar Icon Preference:** Choose in Settings whether clicking Chrome's toolbar icon opens **Popup** or **Pin Panel**.

### 2. Tactile Kindle Paper & Dark UI
- **Eye-Friendly Themes:** Switch anytime between **Kindle Light** (warm ruled paper sheets & soft elevation shadows) and **Kindle Dark** (matte e-ink charcoal).
- **5 Ink Accents:** Customize your desk with **Kindle Ink B&W**, **Indigo**, **Sage**, **Terracotta**, or **Amber**.
- **Zero UI Bloat:** ~54 KB total, vanilla JavaScript, zero external dependencies, and zero layout jumping.

### 3. Voice Typing, Checklists & Templates
- **Built-in Voice-to-Text (`Alt+V`):** Dictate hands-free directly into todos, notes, and callouts with support for 10 languages in Settings.
- **Priority (`!`), Drag/Swap Reorder & Cross-Project Move:** Flag urgent tasks with `!` (pinned to top in Popup), reorder items with hover `↑`/`↓`, drag handles (`⋮⋮`), or `Alt + ↑/↓`, and move individual todos between projects (`↗` or drag onto any project).
- **Reusable Checklist Templates:** Insert checklists (**PR Review**, **Deploy Check**, or custom routines) in one click, or save any checklist with **Save tpl**.
- **Code Snippets, Callouts & Web Clipper:** Syntax-clean code blocks with 1-click Copy, labeled callouts (`idea` / `bug` / `reminder`), `#tags`, and right-click text clipping from any webpage.

### 4. Office ↔ Home Sync, Links & Exports
- **Project Quick-Links:** Pin up to 8 important links per project (`+ Link` with instant *Use current browser tab*).
- **Work → Home Hand-off (`Wrap Up`):** Save a *"Where I left off"* summary and open browser tabs before leaving work so home picks up right where you stopped.
- **1-Click Summary / Standup Export:** Copy a formatted Markdown summary grouped by *Done*, *Next* (`[!]` first), and *Blockers*.
- **Automatic Google Sync + Archive:** Syncs automatically across your Chrome browsers via Google Account Sync (plus optional Google Drive `appDataFolder` backup), with **Archive Done** and Markdown (`.md`) / JSON backup & restore.

---

## Install

### Chrome Web Store (Recommended)
1. Install [**deskpap on the Chrome Web Store**](https://chromewebstore.google.com/detail/deskpap/mdlapceahcngneoideaiejoaeedlnpfg).
2. Pin **deskpap** to your Chrome toolbar — your signed-in Chrome profile syncs automatically.

### Load Unpacked (From Source)
1. Clone this repository:
   ```bash
   git clone https://github.com/saiarlen/deskpap.git
   ```
2. Open `chrome://extensions` in Chrome and enable **Developer mode**.
3. Click **Load unpacked** and select the `deskpap` folder.

---

## Keyboard Shortcuts

| Shortcut | Action |
|---|---|
| `Cmd/Ctrl + K` | Instant search across notes, todos, code, `#tags`, and archived cards |
| `Alt + V` | Start or stop **Voice Typing** inside Popup, Side Panel, or Full Desk |
| `Cmd + Shift + K` *(Mac)* / `Alt + Shift + D` *(Win/Linux)* | Toggle pinned **Side Panel** |
| `Alt + ↑ / ↓` | Reorder the active block inside a note card |
| `Enter` *(in composer)* | Add todo or note to the active project |
| `Enter` / `Backspace` *(in todo)* | Insert next todo below / delete empty todo row |
| **Right-click selected page text** | *Save note to deskpap* or *Add as todo in deskpap* |

---

## Privacy & Sync

- **Local + Chrome Account Sync:** Stored locally (`chrome.storage.local`) and synced privately across your signed-in Chrome browsers via `chrome.storage.sync` with UTF-8 chunking and conflict resolution.
- **Optional Google Drive Backup:** Uses Chrome's native `chrome.identity.getAuthToken` to store `deskpap-backup.json` in your hidden Drive `appDataFolder`. *(For self-hosted unpacked builds, add an `oauth2.client_id` entry to `manifest.json`.)*
- **Zero Telemetry:** No analytics trackers, no ads, and no external servers. See [PRIVACY.md](./PRIVACY.md).

---

## Contributing & Support

Contributions, bug reports, and ideas are always welcome — see [CONTRIBUTING.md](./CONTRIBUTING.md).

If **deskpap** keeps your work and home notes in sync:
- Leave a review on the [**Chrome Web Store**](https://chromewebstore.google.com/detail/deskpap/mdlapceahcngneoideaiejoaeedlnpfg)
- Support development via [**GitHub Sponsors**](https://github.com/sponsors/saiarlen)

## License

Released under the [MIT License](./LICENSE).
