# Contributing to deskpap

Thank you for helping make **deskpap** better! Bug reports, UI polish, documentation improvements, and focused feature PRs are always welcome.

## Getting Started

1. Fork and clone the repository:
   ```bash
   git clone https://github.com/<your-username>/deskpap.git
   ```
2. Open `chrome://extensions` in Chrome and enable **Developer mode**.
3. Click **Load unpacked** and select the cloned `deskpap` directory.
4. Edit files under `src/` and reload the extension in `chrome://extensions` to test changes immediately.

## Architecture Overview

| File | Responsibility |
|---|---|
| `manifest.json` | Manifest V3 config, permissions, keyboard commands |
| `src/store.js` | Data model (`v3`), URL sanitization, UTF-8 chunked `chrome.storage.sync`, LWW merge & tombstones |
| `src/drive-sync.js` | Optional OAuth Google Drive `appDataFolder` backup |
| `src/voice.js` | Shared Web Speech API helper (`Alt+V`) and mic setup fallback |
| `src/ui.js` | Side Panel (`sidepanel.html`) and Full Desk (`fullpage.html`) controller |
| `src/popup.js` | Quick Capture Popup (`popup.html`, `400x560`) controller |
| `src/background.js` | Lightweight MV3 service worker for context menus, toolbar mode, and deferred sync |
| `src/styles.css` | Kindle Light & Kindle Dark design tokens and responsive layout |

## Design & Engineering Guidelines

- **Zero dependencies / zero bloat:** Keep everything vanilla HTML/CSS/JS with no build step or bundled frameworks.
- **Kindle Paper & Dark design rules:**
  - Use existing CSS custom properties (`--fs-*`, `--fw-*`, `--r-*`, `--shadow-*`).
  - Zero CSS gradients, zero `text-shadow`, and no `#000000` pure black.
  - Keep transitions smooth with zero layout jumping on hover or toggle.
- **Security & permissions:**
  - Avoid adding new permissions to `manifest.json` unless strictly necessary.
  - Escape user-provided text cleanly via `esc()` and validate external URLs with `isSafeHttpUrl()`.
  - Never add inline event handlers (`onclick=`, etc.) — MV3 CSP forbids them.

## Before Opening a Pull Request

1. Verify all JS files pass syntax checking:
   ```bash
   node --check src/store.js src/drive-sync.js src/background.js src/voice.js src/popup.js src/ui.js
   ```
2. Test your changes unpacked in Chrome across all three views (**Popup**, **Side Panel**, and **Full Desk**) in both **Kindle Light** and **Kindle Dark** modes.
3. Exclude `assets/` and `.github/` if building a Chrome Web Store zip locally.
4. Open a concise PR explaining what changed and why.
