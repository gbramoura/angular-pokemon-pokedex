---
name: "tauri-app"
description: "Use when creating a Tauri desktop app wrapping the Angular Pokemon Pokedex - covers Tauri init, config, dev/build scripts, and packaging"
---

# Tauri App Skill - Angular Pokemon Pokedex

This skill walks you through wrapping the Angular Pokemon Pokedex (Angular 22, standalone components) as a Tauri desktop application.

## Prerequisites

Install the Rust toolchain and Tauri CLI:

```bash
# Rust
curl --proto '=https' --tlsv1.2 -sSf https://sh.rustup.rs | sh -s -- -y
source "$HOME/.cargo/env"

# Tauri CLI (cargo)
cargo install tauri-cli --version ^2
```

Verify:

```bash
rustc --version
cargo --version
tauri --version
```

Node.js >= 18 is also required (already present for the Angular app).

---

## 1. Initialize Tauri in the project

From the project root (`angular-pokemon-pokedex/`), run:

```bash
cargo tauri init
```

This creates:

```
src-tauri/
├── Cargo.toml            # Rust manifest (app name, version, deps)
├── src/
│   ├── main.rs           # Tauri entry point
│   └── lib.rs            # (optional) commands
├── tauri.conf.json       # Tauri configuration
└── icons/                # App icons (png, icns, ico)
```

By default `cargo tauri init` detects a frontend dev command. For this Angular project you'll override it (see step 3).

---

## 2. Add Tauri frontend dependencies

```bash
npm install @tauri-apps/api
npm install -D @tauri-apps/cli
```

The `@tauri-apps/api` lets your Angular components call Rust-side commands (e.g., open external URLs, show dialogs, read clipboard).

---

## 3. Configure tauri.conf.json

Edit `src-tauri/tauri.conf.json`. Key settings for this Angular project:

```json
{
  "productName": "Pokemon Pokedex",
  "version": "0.1.0",
  "identifier": "com.pokedex.app",
  "build": {
    "frontendDist": "dist/angular-pokemon-pokedex",
    "devUrl": "http://localhost:4200",
    "devCommand": "npm run start",
    "beforeDevCommand": "npm run build",
    "beforeBuildCommand": "npm run build",
    "frontendBuildCommand": null
  },
  "app": {
    "windows": [
      {
        "title": "Pokemon Pokedex",
        "width": 1200,
        "height": 800,
        "resizable": true,
        "fullscreen": false
      }
    ],
    "security": {
      "csp": "default-src 'self'; img-src 'self' data: https:; connect-src 'self' https://pokeapi.co;"
    }
  },
  "bundle": {
    "active": true,
    "targets": "all",
    "icon": [
      "icons/32x32.png",
      "icons/128x128.png",
      "icons/128x128@2x.png",
      "icons/icon.icns",
      "icons/icon.ico"
    ]
  }
}
```

### Important notes

- **`frontendDist`**: Angular builds to `dist/angular-pokemon-pokedex/` (see `angular.json` `outputPath`). Point Tauri there so production builds are bundled.
- **`devUrl`**: While developing, `npm run start` serves Angular on `:4200`. Tauri loads that URL.
- **`devCommand` / `beforeBuildCommand`**: `npm run build` compiles Angular before Tauri bundles it.
- **CSP**: The app calls PokeAPI directly in production (no Angular dev proxy), so `connect-src` must allow `https://pokeapi.co`. Images come from PokeAPI too, so `img-src` allows `https:`.

---

## 4. Update Angular environments for Tauri

The dev proxy (`proxy.conf.json`) only works under `ng serve`. In a Tauri desktop app there is no Angular dev server proxy, so production must call PokeAPI directly.

`src/environments/environment.prod.ts` should already point to the live API:

```ts
export const environment = {
  production: true,
  url: 'https://pokeapi.co/api/v2/',
};
```

`src/environments/environment.ts` (dev) can stay as `/api/` since `ng serve` handles the proxy during Tauri dev mode.

If you want a dedicated Tauri dev environment that bypasses the proxy, create `src/environments/environment.tauri.ts` pointing to `https://pokeapi.co/api/v2/` and add a build configuration, but usually the prod env suffices for packaged apps.

---

## 5. Add npm scripts

Add Tauri shortcuts to `package.json`:

```json
"scripts": {
  "ng": "ng",
  "start": "ng serve",
  "build": "ng build",
  "watch": "ng build --watch --configuration development",
  "test": "ng test",
  "tauri": "tauri",
  "tauri:dev": "cargo tauri dev",
  "tauri:build": "cargo tauri build"
}
```

Now you can run:

```bash
# Dev mode: builds Angular, starts ng serve, opens Tauri window
npm run tauri:dev

# Production build: builds Angular, bundles into desktop installer
npm run tauri:build
```

---

## 6. Calling Tauri from Angular (example)

In any Angular component:

```ts
import { invoke } from '@tauri-apps/api/tauri';

public async openExternal(url: string): Promise<void> {
  await invoke('open_url', { url });
}
```

Then register a matching command in `src-tauri/src/main.rs` if you need Rust-side logic. For a pure read-only Pokedex you may not need custom commands at all—Tauri just hosts the Angular frontend.

---

## 7. Build and package

```bash
# Debug build
cargo tauri build

# Release build (smaller, optimized)
cargo tauri build --release
```

Output installers appear in:

```
src-tauri/target/release/bundle/
# e.g. .msi, .appx, .deb, .rpm, .dmg, .app
```

---

## 8. Troubleshooting / Gotchas

| Issue | Fix |
|-------|-----|
| `frontendDist` not found | Run `npm run build` first, or set `beforeBuildCommand` to `npm run build` |
| Dev window blank / not loading | Ensure `ng serve` is running on `:4200` and `devUrl` matches |
| CORS / network errors in production | Confirm `environment.prod.url` is `https://pokeapi.co/api/v2/` and CSP `connect-src` allows it |
| Images not loading | Add `https:` to `img-src` in CSP (PokeAPI sprite URLs) |
| `cargo tauri init` picks wrong dist | Manually edit `build.frontendDist` in `tauri.conf.json` |

---

## Related project files

- `angular.json` — Angular build output path: `dist/angular-pokemon-pokedex`
- `src/environments/environment.prod.ts` — production API base URL
- `proxy.conf.json` — dev proxy (only for `ng serve`, not Tauri prod)
- `package.json` — add `tauri:dev` / `tauri:build` scripts here