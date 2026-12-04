# Daymark

Insert today's date as a heading in one tap. A plugin for Supernote devices running Chauvet 3.31.45 or later (tested on Manta).

One tap on the toolbar button:

1. adds a text box with today's date (and the time, if you want it) where you chose on the page,
2. makes it a heading in the style you picked, so it shows up in the note's table of contents,
3. leaves it selected, so you can drag it somewhere else straight away.

<p>
  <img src="docs/screenshots/heading-styles.png" alt="Dates inserted in the four heading styles: black, gray-white, gray-black and shadow" width="320">
  <img src="docs/screenshots/toc.png" alt="The inserted dates listed under Headings in the table of contents" width="320">
</p>
<p>
  <img src="docs/screenshots/settings.png" alt="Daymark settings with the defaults" width="320">
  <img src="docs/screenshots/settings-time.png" alt="Daymark settings with the time on, the full month name and the shadow style" width="320">
</p>

## Install

**From InkHub** (once listed): open InkHub on the device, find Daymark, install, then enable it under Settings › Apps › Plugins.

**Sideload:**

1. Download `daymark-<version>.snplg` from the [latest release](https://github.com/tommasodargenio/daymark-supernote-plugin/releases/latest).
2. Copy it to the device's `MyStyle` folder (for example over USB).
3. On the device: Settings › Apps › Plugins › Select Plugin Package › pick the file › Install, then turn it on.

Sideloaded packages skip Supernote's review: only install files from a source you trust.

## Use

- In a note, open the toolbar's plugin menu and tap **Insert date**.
- Headings only work on the main layer. On another layer the date is added as plain text and Daymark tells you to switch layers.
- Settings: Settings › Apps › Plugins › Daymark › settings button. Changes save immediately; the preview shows exactly what will be inserted.

## Settings

| Setting | Options | Default |
|---|---|---|
| Position | 9-point grid (corners, edges, centre) or "Let me drag" (centre, then move it) | top left |
| Order | DD-MM (2-12-2026) · MM-DD (12-2-2026) | DD-MM |
| Year | 2026 · 26 | 2026 |
| Month | number (12) · short (Dec) · long (December) | short |
| Separator | `-` · `/` · space | `-` |
| Size | 36 · 40 · 44 · 49 · 52 · 68 · 72 · 86 (the device's text box sizes) | 36 |
| Font style | bold · italic (each on or off) | both off |
| Time | on · off | off |
| Clock | 24h (9:05) · 12h (9:05 AM) | 24h |
| Seconds | on · off | off |
| Placement | time below or right of the date | right |
| Heading on | none · date · time · both (one box with date and time) | date |
| Style | black · gray-white · gray-black · shadow | gray-white |

Time options appear when Time is on, and so do the Time and Both choices of Heading on. Dates and hours have no leading zeros; month names are English.

## Permissions and privacy

Daymark requests **no permissions**. No data leaves the device: it only reads the clock and the page, and stores its settings in its own plugin folder.

## Requirements

- Supernote firmware Chauvet 3.31.45 or later (plugin support).
- Works in notes (not documents).

## Development

Requirements: Node ≥ 18, JDK ≥ 19 (21 recommended), Android SDK Platform 35 + Build-Tools 35.0.0, `ANDROID_HOME` set.

```bash
npm ci
npm test            # unit tests (add -- --coverage for the coverage report)
npm run lint
npm run typecheck
```

Build the plugin package (Windows PowerShell; `buildPlugin.sh` on macOS/Linux):

```powershell
Remove-Item -Recurse -Force build -ErrorAction SilentlyContinue   # clean build; stale outputs are reused otherwise
./buildPlugin.ps1                   # -> build/outputs/Daymark.snplg
```

Check the build log for `BUILD SUCCESSFUL`: without `ANDROID_HOME` the native part fails but the script still writes a package.

The plugin name must be identical in `package.json`, `app.json` and `PluginConfig.json` (`name` and `pluginKey`); a test enforces it. Bump `versionCode` in `PluginConfig.json` for every release (a test compares it with `release/last-version-code`).

## Contributing

Open an issue before starting on a change. See [CONTRIBUTING.md](CONTRIBUTING.md) for the process and guidelines.

## License

[MIT](LICENSE) © Tommaso D'Argenio
