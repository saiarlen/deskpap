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
    <a href="https://github.com/saiarlen/deskpap/tags"><img src="https://img.shields.io/github/v/tag/saiarlen/deskpap?label=release&color=3f48cc&style=flat-square" alt="Latest Tag" /></a>
    <a href="./LICENSE"><img src="https://img.shields.io/badge/license-MIT-1f7a4c?style=flat-square" alt="MIT License" /></a>
    <a href="https://github.com/saiarlen/deskpap/stargazers"><img src="https://img.shields.io/github/stars/saiarlen/deskpap?style=flat-square&color=a16207" alt="GitHub Stars" /></a>
    <a href="https://github.com/saiarlen/deskpap/network/members"><img src="https://img.shields.io/github/forks/saiarlen/deskpap?style=flat-square&color=56534c" alt="GitHub Forks" /></a>
    <img src="https://img.shields.io/badge/Manifest-V3-2c2a27?style=flat-square" alt="Manifest V3" />
    <img src="https://img.shields.io/badge/size-~52%20KB-zero%20bloat-1d6f63?style=flat-square" alt="Lightweight ~52 KB" />
    <a href="https://github.com/sponsors/saiarlen"><img src="https://img.shields.io/badge/Sponsor-%E2%9D%A4-b84a27?style=flat-square&logo=githubsponsors&logoColor=white" alt="Sponsor" /></a>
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

## Why deskpap?

- **Three Switchable Views:** Jump smoothly between **Popup (`400×560`)**, **Pinned Side Panel** alongside your docs, meetings, or code (`Cmd+Shift+K` on Mac / `Alt+Shift+D` on Windows/Linux), and **Full Desk** (`>= 780px` two-column workspace). Choose in Settings which view Chrome's toolbar icon opens.
- **Kindle Paper & Kindle Dark UI:** Ruled paper lines, left margin rule, soft paper-elevation shadows, zero gradients, and 5 ink accents (**Kindle Ink B&W**, **Indigo**, **Sage**, **Terracotta**, **Amber**).
- **Automatic Google Sync (Zero Setup):** Syncs automatically through your signed-in Chrome profile from work to home, plus optional one-click **Google Drive (`appDataFolder`)** backup.
- **Built-in Voice Typing (`Alt+V`):** Hands-free speech-to-text dictation directly into notes, todos, and callouts across 10 selectable languages.
- **Focused Productivity Tools:** Interactive priority checklists (`!`), reusable **Checklist Templates**, **Project Quick-Links**, **1-Click Summary / Standup Export**, **Work → Home Wrap Up** (save notes + open tabs), syntax-clean **Code Snippets**, **Callouts** (`idea` / `bug` / `reminder`), **Archive Completed**, right-click web clipper, and `.md`/`.json` backup & restore.

---

## What's New in `v1.1.2`

- **Voice-to-Text (`Mic` / `Alt+V`):** Dictate hands-free in Popup, Side Panel, or Full Desk with a 10-language selector in Settings.
- **1-Click Summary / Standup Report:** Copy a clean Markdown report grouped by *Done*, *Next* (`[!]` priorities first), and *Blockers / Bugs*.
- **Project Quick-Links:** Pin up to 8 links per project (`+ Link` with instant *Use current browser tab*).
- **Checklist Templates:** Save any checklist (`Save tpl`) or insert stock templates (**PR Review**, **Deploy Check**) in one click.
- **Priority (`!`) & `Alt + ↑/↓` Reorder:** Flag urgent todos and move blocks up or down with the keyboard while preserving cursor position.
- **Archive & Sync Priority:** Archive past finished checklists from Settings, browse/restore anytime, and prioritize active/pinned notes under Chrome Sync.

---

## Install

### Option 1 — Chrome Web Store (Recommended)
1. Install [**deskpap on the Chrome Web Store**](https://chromewebstore.google.com/detail/deskpap/mdlapceahcngneoideaiejoaeedlnpfg).
2. Pin the icon to your Chrome toolbar — your signed-in Chrome profile starts syncing automatically.

### Option 2 — Load Unpacked (From Source)
1. Clone this repository (or download a tag from [Releases / Tags](https://github.com/saiarlen/deskpap/tags)):
   ```bash
   git clone https://github.com/saiarlen/deskpap.git
   ```
2. Open `chrome://extensions` and enable **Developer mode**.
3. Click **Load unpacked** and choose the `deskpap` folder.

---

## Keyboard Shortcuts

| Shortcut | Action |
|---|---|
| `Cmd/Ctrl + K` | Instant search across notes, todos, code, `#tags`, and archived cards |
| `Alt + V` | Start or stop **Voice Typing** inside Popup, Side Panel, or Full Desk |
| `Cmd + Shift + K` *(Mac)* / `Alt + Shift + D` *(Win/Linux)* | Toggle pinned **Side Panel** |
| `Alt + ↑ / ↓` | Reorder the active block inside a note card |
| `Enter` *(in composer)* | Add todo or note to the selected project |
| `Enter` / `Backspace` *(in todo)* | Insert next todo below / delete empty todo row |
| **Right-click page selection** | *Save note to deskpap* or *Add as todo in deskpap* |

---

## Privacy & Sync

- **Local + Chrome Account Sync:** Your notes live in `chrome.storage.local` and sync privately across your Chrome browsers via `chrome.storage.sync` (with UTF-8 chunking and tombstone conflict resolution).
- **Optional Google Drive Backup:** Uses Chrome's native `chrome.identity.getAuthToken` (`Continue with Google`) to store `deskpap-backup.json` inside your hidden `appDataFolder`. *(For self-hosted unpacked builds, add an `oauth2.client_id` entry to `manifest.json`.)*
- **Zero Telemetry:** No analytics SDKs, no tracking pixels, no ads, and no third-party servers. See [PRIVACY.md](./PRIVACY.md).

---

## Contributing & Support

Contributions, bug reports, and feature ideas are welcome — read [CONTRIBUTING.md](./CONTRIBUTING.md) to get started.

If **deskpap** saves you time between work and home:
- Give the repo a **Star** on GitHub!
- Leave a quick review on the [**Chrome Web Store**](https://chromewebstore.google.com/detail/deskpap/mdlapceahcngneoideaiejoaeedlnpfg).
- Support ongoing maintenance via [**GitHub Sponsors**](https://github.com/sponsors/saiarlen).

## License

Released under the [MIT License](./LICENSE).
