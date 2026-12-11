# SeekMenu — Smart Multi-Engine Right-Click Search Hub

> Highlight any phrase and search it directly on Reddit, YouTube, Wikipedia, GitHub, Maps, Amazon, or custom %s engines in 1 click.

**Manifest V3 (`v1.0.0`)** · Local-First · Zero Login · Zero Tracking

![SeekMenu Preview](docs/preview.png)

## Overview
Highlight text and right-click to search Reddit, YouTube, Wikipedia, GitHub, Maps, Amazon, or custom engines. Built using `Toolbar Action Popup, Background Service Worker` with `chrome.storage.local` persistence and zero external dependencies.

## Features
- 7 curated starter engines + unlimited custom `%s` URL templates
- Engine reordering & Multi-Search bundle selection checkboxes + Restore Default Engines
- Chrome Right-Click Context Menu (`Search "..." with SeekMenu -> ...`)
- 1-click `Search This Site Only` (`site:current-domain`) & Multi-Search Bundle
- Popup Quick-Fire Search Omnibox with `Enter` shortcut & Clear Search

## Reset & Data Controls
Dedicated recovery and reset actions are built into the UI so you can clear state cleanly at any point:

- `Restore Defaults`
- `Clear`

## Permissions & Privacy
**Permissions declared in `manifest.json`:** `contextMenus, storage, tabs`

- **`contextMenus`**: Adds right-click browser context menu actions for quick workflows.
- **`storage`**: Persists user preferences, rules, and local data inside `chrome.storage` without external servers.
- **`tabs`**: Reads/manages open browser tabs, URLs, or titles only when performing user-initiated tab actions.

All data stays inside your browser profile. See [PRIVACY.md](PRIVACY.md).

## Install Locally (Developer Mode)
1. Clone or download this repository:
   ```bash
   git clone https://github.com/parthwagh9999/seekmenu.git
   ```
2. Open Chrome and go to `chrome://extensions`.
3. Enable **Developer mode** in the top-right corner.
4. Click **Load unpacked** and select the cloned `seekmenu` folder.

## Project Structure
```text
seekmenu/
.gitignore
LICENSE.md
PRIVACY.md
README.md
background.js
manifest.json
docs/
  preview.png
icons/
  icon128.png
  icon16.png
  icon48.png
popup/
  popup.css
  popup.html
  popup.js
```

## License
Source-Available for **Personal, Non-Commercial Use Only**. See [LICENSE.md](LICENSE.md).
