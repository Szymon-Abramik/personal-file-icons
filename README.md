# Personal File Icons

Minimal file explorer icons plugin for Obsidian.

## Local release

```powershell
pnpm install
pnpm run release:local
```

Docker:

```powershell
pnpm run release:docker
```

`docker:build` writes only to `output/` and does not overwrite runtime files in the repo.

Release files are prepared in `release/personal-file-icons-<version>/`.

Upload these files to a GitHub Release:
- `manifest.json`
- `main.js`
- `styles.css`
- `versions.json`
