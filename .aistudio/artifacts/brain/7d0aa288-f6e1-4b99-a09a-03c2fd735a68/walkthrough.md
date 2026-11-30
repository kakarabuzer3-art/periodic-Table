# Phase 4 Walkthrough — Periodic Table Explorer

## Security Summary

1. **Dev Server Host Allowlist Preserved (`vite.config.ts`)**: `server.allowedHosts` remains strictly allowlisted to `localhost`, `127.0.0.1`, and the exact preview hostname `ais-dev-yhix4ndkkxstarhs3utynx-922475401833.asia-northeast1.run.app`, with optional `PREVIEW_ALLOWED_HOST` validated against `^[a-z0-9](?:[a-z0-9-]*[a-z0-9])?(?:\.[a-z0-9](?:[a-z0-9-]*[a-z0-9])?)*$/i`. No wildcard `.run.app` or `allowedHosts: true` is used.
2. **Production WebGL Bypass Gate (`src/features/atom/webglSupport.ts`)**: The `?webgl=off` URL query parameter previously allowed forcing the fallback view in production builds. It is now gated behind `import.meta.env.DEV || import.meta.env.MODE === 'test'` so production builds ignore untrusted URL query overrides while keeping real WebGL 2 detection and accessible 2D fallback intact.
3. **Preview & Canonical URL Safety (`src/lib/siteUrl.ts`, `vite.config.ts`, `index.html`, `src/App.tsx`)**: Removed client-side `window.location.origin` canonical/OG URL injection and replaced placeholder SEO files with a build-time plugin backed by `parseProductionSiteUrl`. Only validated `https:` production domains (rejecting `http:`, credentials, query/hash, `localhost`, placeholder domains, and `*.run.app` / AI Studio preview hostnames) enable `index, follow`, `<link rel="canonical">`, `og:url`, and `sitemap.xml`. Unconfigured/preview builds emit `<meta name="robots" content="noindex, nofollow" />` and `robots.txt` with `Disallow: /`.
4. **Removed Leaked Temporary Upload (`public/assets/aistudio/...`)**: Deleted the stray temporary AI Studio upload file from `public/assets/aistudio/` so it is no longer copied into `dist/assets/aistudio/`.
5. **Production Runtime & Cross-Platform Build (`package.json`, `vite.config.ts`)**: Replaced the POSIX-only `NODE_ENV=production vite build` with `"build": "tsc -b && vite build"` and normalized `process.env.NODE_ENV = 'production'` inside `vite.config.ts` when `command === 'build'`. Verified empirically under `NODE_ENV=development npm run build` that `dist/assets/` contains `0` `jsxDEV` calls and produces the production-optimized React bundle across Windows, macOS, and Linux.
6. **Dependency Audit & Zero Secrets**: `bun audit` verified `0` known vulnerabilities across `215` packages. No API keys, credentials, external tracking scripts, or server-side secrets exist in source or `dist/`. Production HTTP security headers (CSP compatible with WebGL2/Three.js, HSTS, `X-Content-Type-Options`, `Referrer-Policy`, `X-Frame-Options`, `Permissions-Policy`) are documented in `README.md`.

## PoC Verification

- **PoC 1 — Production `?webgl=off` gate**:
  - Navigating headless Chromium to the fresh production build (`http://127.0.0.1:4174/?webgl=off#element=C`) rendered the live WebGL 2 `<canvas>` (`count === 1`) and did NOT activate `data-testid="atom-webgl-fallback"` (`prodIgnoresWebglOff: true`).
  - Navigating to the dev server (`http://127.0.0.1:3000/?webgl=off#element=C`) activated the 2D schematic fallback (`devHonorsWebglOff: true`).
  - Overriding `HTMLCanvasElement.prototype.getContext` to return `null` on the production build (`http://127.0.0.1:4174/#element=Fe`) gracefully rendered the accessible 2D SVG schematic (`prodRealNoWebglFallback: true`).
- **PoC 2 — Preview hostname canonical & indexing protection**:
  - Unit tests (`src/features/atom/phase4.test.tsx`) verified `parseProductionSiteUrl` returns `null` for `https://ais-dev-yhix4ndkkxstarhs3utynx-922475401833.asia-northeast1.run.app`, `https://ais-pre-yhix4ndkkxstarhs3utynx-922475401833.asia-northeast1.run.app`, `http://...`, `https://localhost:3000`, and `*.example`.
  - Default unconfigured `npm run build` emitted `<meta name="robots" content="noindex, nofollow" />`, `dist/robots.txt` containing `Disallow: /`, zero `<link rel="canonical">`, and no `dist/sitemap.xml`.
- **PoC 3 — Leaked temporary artifact removal**:
  - `find dist -type f` confirmed zero `assets/aistudio/` files in `dist/`.
