# Generators and tooling

Generators change their flags between versions. Run `<generator> --help` first and adapt.

| Stack | Official generator |
|---|---|
| Next.js | `npx create-next-app@latest <name>` (has `--yes`, `--skip-install`, `--disable-git`) |
| Astro | `npm create astro@latest <name>` |
| SvelteKit | `npx sv create <name>` |
| Vite (React or other SPA) | `npm create vite@latest <name> -- --template react-ts` |
| Expo (React Native) | `npx create-expo-app@latest <name>` |
| Hono | `npm create hono@latest <name>` |
| WXT browser extension | `npx wxt@latest init <name>` |
| Phaser | `npm create @phaserjs/game@latest` |
| Python app or API (FastAPI) | `uv init --app <name>`, then `uv add "fastapi[standard]"` |
| Python package or CLI | `uv init --package <name>` |
| Data or ML notebook | `uv init <name>`, then `uv add pandas scikit-learn jupyter` |
| Fastify, Node CLI, Go, Godot | No generator: write the minimal files by hand from the framework's getting-started guide |

## Generate into a temporary folder, then copy in

The project folder already holds `docs/`, and some generators refuse a non-empty folder or offer to delete its contents. Never accept an option that removes existing files.

```bash
tmp="$(mktemp -d)"
(cd "$tmp" && npx create-next-app@latest my-app --yes --skip-install --disable-git)
rsync -a --ignore-existing "$tmp/my-app/" ./   # copies without overwriting anything
rm -rf "$tmp"
```

On Windows PowerShell, `mktemp` and `rsync` do not exist. Use the equivalent:

```powershell
$tmp = Join-Path ([IO.Path]::GetTempPath()) ([IO.Path]::GetRandomFileName())
New-Item -ItemType Directory -Path $tmp | Out-Null
Push-Location $tmp; npx create-next-app@latest my-app --yes --skip-install --disable-git; Pop-Location
# Copy without overwriting: -Recurse, and skip any file that already exists
Get-ChildItem "$tmp/my-app" -Recurse -File -Force | ForEach-Object {
  $dest = Join-Path (Get-Location) $_.FullName.Substring("$tmp/my-app".Length + 1)
  if (-not (Test-Path $dest)) { New-Item -ItemType File -Path $dest -Force | Out-Null; Copy-Item $_.FullName $dest -Force }
}
Remove-Item $tmp -Recurse -Force
```

If neither shell fits, use your own file tools to copy the generated files across, skipping any path that already exists.

Use the project's real slug from the PRD as the folder name so the package name is right. Skip the generator's own install and git steps if it has flags for that; install once at the end. After copying, list the files that already existed and were skipped, and merge them by hand (usually `.gitignore` and `README.md`).

## Lint, format, typecheck, test defaults

- **TypeScript:** ESLint (usually from the generator), Prettier with `eslint-config-prettier`, Vitest. Scripts: `dev`, `build`, `lint`, `typecheck` (`tsc --noEmit`), `test` (`vitest run`), `format` (`prettier --write .`). Add dev dependencies with the package manager, never by hand-editing versions.
- **Python:** `uv add --dev ruff mypy pytest`, configured in `pyproject.toml`. Commands: `uv run ruff check .`, `uv run ruff format .`, `uv run mypy .`, `uv run pytest`.
- **Other:** the language's standard formatter, linter and test runner (for example `gofmt`, `go vet`, `go test`).
