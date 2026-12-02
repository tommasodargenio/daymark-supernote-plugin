# Daymark

Insert today's date as a heading in one tap — a plugin for Supernote (Manta and other devices running Chauvet 3.31.45+).

> Work in progress. Usage, settings and install instructions will follow with the first release.

## Development

Requirements: Node ≥ 18, JDK ≥ 19, Android SDK Platform 35 + Build-Tools 35.0.0, `ANDROID_HOME` set.

```bash
npm ci
npm test            # unit tests (add -- --coverage for the coverage report)
npm run lint
npm run typecheck
```

Build the plugin package (Windows PowerShell):

```powershell
./buildPlugin.ps1   # -> build/outputs/daymark.snplg
```

## License

MIT
