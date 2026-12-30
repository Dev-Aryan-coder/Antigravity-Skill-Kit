# Pack: desktop programs, browser extensions, editor extensions

## Desktop: which one
| Need | Take |
|---|---|
| Web team, many ready functions, same look everywhere | Electron |
| Small file, little memory, some Rust | Tauri |
| Only Windows, company software | WPF or WinUI, see `references/dotnet.md` |
| Existing C++ or measuring devices | Qt |
| A tool for Python users | PySide, packed with PyInstaller |

## Electron
**Truth:** electronjs.org/docs
**Start:** `npx create-electron-app@latest my-app --template vite --typescript`
- Leave context isolation and the sandbox on, node integration off. The preload file offers a few exact functions, never the whole `ipcRenderer`.
- The main process checks every message: who sent it, are the values allowed, is the path inside the allowed folder.
- Do not load foreign pages. Block new windows and navigation, open links in the normal browser after checking `https:`.
- Upgrade often. Old versions contain an old browser with known holes.
- Heavy work in a utility process, or the window freezes.

## Tauri
**Truth:** v2.tauri.app. Pages about version 1 do not fit version 2.
**Start:** `npm create tauri-app@latest my-app -- --template react-ts --manager npm --yes`. Needs Rust and the system's build tools.
- Each window gets only the rights it needs in `src-tauri/capabilities`. "Not allowed" errors usually mean a missing right there.
- Commands return `Result`, and check their input like a public API.
- It uses the browser part of the system: test on Windows, macOS and Linux.

**Desktop release:** signing for Windows and macOS, signed updates, install, update and remove on a clean computer, no admin rights if possible, data in the system's folder for app data.

## Browser extension
**Truth:** developer.chrome.com/docs/extensions, extensionworkshop.com for Firefox, wxt.dev
**Start:** `npx wxt@latest init my-ext --template vanilla --pm npm`, or plain files with Manifest V3
- The background script sleeps. Keep nothing in variables, use `chrome.storage`. Timers become `chrome.alarms`. Register listeners at the top level at once.
- Content scripts live in foreign pages: own names for styles, or a shadow root. The page can change at any time.
- Messages from pages are not trustworthy. Never `innerHTML` with page text.
- As few permissions as possible. Prefer `activeTab`. A new permission in an update can switch the extension off until the user agrees.
- No code loaded from the internet. The stores refuse it.
**Checks:** load the built folder, test after the background has slept, a strict page, an incognito window, an update from the old version.

## Extension for VS Code, Antigravity and other relatives
**Truth:** code.visualstudio.com/api. Relatives often use the Open VSX store, so publish there too.
**Start:** `npx --package yo --package generator-code -- yo code`
- `engines.vscode` and `@types/vscode` name the **oldest** version you support. The relatives are often behind the original.
- Start late: exact activation events. No slow work in `activate`.
- Put everything into `context.subscriptions`, so it is cleaned up.
- Webview: content security policy with a nonce, `asWebviewUri`, colours from the theme variables, checked messages in both directions, state kept with `setState`.
- Secrets in `context.secrets`. Respect untrusted workspaces: run nothing from the project there.
- Paths with spaces, several workspace folders, no folder open, remote and WSL.
- Bundle with esbuild. Look into the package before publishing: `npx @vscode/vsce ls`. `.vscodeignore` keeps out sources, tests and `.agents`.
**Checks:** rules tested without the editor, a short test inside the real editor, and the packed file installed by hand.
