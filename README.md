# deskpap

**A tactile Kindle-style notebook, daily checklist, and office-to-home hand-off tool inside Chrome — built for work, study, and software projects.**  
Never lose track of meeting notes, tasks, key points, code snippets, or checklists between your office desk and home computer. Zero bloat (~52 KB), zero ads, zero tracking.

[![Install on Chrome Web Store](https://img.shields.io/badge/Chrome%20Web%20Store-Install%20deskpap-1d6f63?style=for-the-badge&logo=googlechrome&logoColor=white)](https://chromewebstore.google.com/detail/deskpap/mdlapceahcngneoideaiejoaeedlnpfg)

---

## Why deskpap?
- **Three Switchable Views:** Jump seamlessly between **Popup (`400×560`)**, **Pinned Side Panel** beside your code/PRs (`Cmd+Shift+K` on Mac / `Alt+Shift+D` on Windows/Linux), and **Full Desk** (`>= 780px` 2-column workspace). Choose in Settings whether the toolbar icon opens Popup or Side Panel.
- **Kindle Paper & Kindle Dark UI:** Ruled paper sheets, red margin line, soft elevation shadows, crisp corners, and 5 ink accents (**Kindle Ink B&W**, **Indigo**, **Sage**, **Terracotta**, **Amber**).
- **Automatic Chrome Google Sync:** Uses your signed-in Chrome profile immediately with zero API keys or setup. Optional one-click **Google Drive (`appDataFolder`)** backup also supported.
- **Built for Everyone Who Works Across Devices:** Interactive checklists, project organization, right-click web clipper, `.md`/`.json` export, plus power tools for tech/product teams (**Code Snippets** with 1-click copy, labeled **Callouts** `idea` / `bug` / `reminder`, `#tags`, and **Standup / EOD** Markdown export).

## What's New in v1.1.2
- **Broad Search & Productivity Positioning:** Clean universal title & summary for work, study, PM, writing, and dev workflows.
- **Voice-to-Text Dictation (`Mic` / `Alt+V`):** Hands-free speech-to-text typing directly into todos, notes, code, and callouts (with 10-language selector in Settings and one-time tab mic setup).
- **1-Click Standup / EOD Report:** Click **Standup** on Today (or inside **Wrap Up**) to copy a formatted Markdown summary grouped by *Done*, *Next* (`[!]` priorities first), and *Blockers / Bugs*.
- **Project Quick-Links:** Pin up to 8 repo, Jira, staging, or PR URLs per project (`+ Link` with instant *Use current browser tab*).
- **Checklist Templates:** Save any reusable checklist (`Save tpl`) or insert stock templates (**PR Review**, **Deploy Check**) in one click.
- **Priority (`!`) & Keyboard Reordering:** Flag urgent todos with `!` (pinned to the top in Popup too) and reorder blocks anytime with `Alt + ↑ / ↓`.
- **Archive Completed Notes:** Clean up past finished checklists via **Settings → Archive Done**, browse/restore under **All Notes → Archived**, and keep active/pinned notes prioritized in sync.

---

## Install

### Option 1 — Chrome Web Store (Recommended)
[**Add deskpap to Chrome**](https://chromewebstore.google.com/detail/deskpap/mdlapceahcngneoideaiejoaeedlnpfg) — automatic updates and zero configuration.

### Option 2 — Load Unpacked (From Source)
1. Clone this repository:
   ```bash
   git clone https://github.com/saiarlen/deskpap.git
   ```
2. Open `chrome://extensions` in Chrome and enable **Developer mode**.
3. Click **Load unpacked** and select the cloned `deskpap` folder.

---

## Keyboard Shortcuts & Tips
- `Cmd/Ctrl + K` — Instant search across notes, todos, code, `#tags`, and archived entries.
- `Alt + V` — Start or stop **Voice Typing** inside Popup, Side Panel, or Full Desk.
- `Cmd+Shift+K` (Mac) / `Alt+Shift+D` (Win/Linux) — Open the pinned Side Panel.
- `Enter` in quick composer — Add todo/note directly to the active project.
- `Enter` inside a todo — Insert next todo below; `Backspace` on an empty todo removes it.
- `Alt + ↑ / ↓` inside any block — Move block up or down while preserving cursor position.
- **Right-click selected text on any page** → *Save note to deskpap* or *Add as todo in deskpap*.
- **Wrap Up Session** — Save a *"Where I left off"* note + open browser tabs before leaving work.

## Google Sync & Privacy
- **Automatic Google Account Sync:** Active immediately via Chrome Sync (prioritizes active & pinned notes within Chrome's quota).
- **Optional Google Drive Backup:** Uses Chrome's native `chrome.identity.getAuthToken` (`Continue with Google`). For unpacked local builds, add an `oauth2.client_id` block in `manifest.json` if you want Drive `appDataFolder` sync.
- Your notes stay strictly in your own browser storage and Google account — see [PRIVACY.md](./PRIVACY.md).
