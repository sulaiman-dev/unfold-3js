# Unfold!

Educational spatial puzzle: fold 2D polygon nets into 3D solids.

Mobile-first · browser-based · Vite + React Three Fiber.

## Quick start

```bash
npm install
npm run dev
```

Dev server: **http://localhost:5175**  
(Port pinned to `5175` with `strictPort` so it won’t collide with other Vite apps.)

```bash
npm run build    # typecheck + static output → dist/
npm run preview  # serve dist on :5175
npm test         # engine + puzzle unit tests
```

## Scripts

| Command | Purpose |
|---------|---------|
| `npm run dev` | Local development (**5175**) |
| `npm run build` | Production build |
| `npm run preview` | Preview production build |
| `npm test` | Vitest (pure engine / catalog) |
| `npm run lint` | ESLint |

## Deploy (static)

Build command: `npm run build` · Output: `dist`

- **Cloudflare Pages / Netlify / Vercel** — connect the repo; configs included (`vercel.json`, `netlify.toml`, `public/_redirects`)
- Or upload `dist/` to any static host

After deploy, set the public URL as your share link. Optional analytics:

```bash
# .env (production build)
VITE_PLAUSIBLE_DOMAIN=your.domain.com
```

See `.env.example`.

## Add a level

1. Prefer reusing an existing net in `src/game/nets/`.
2. Append a puzzle in `src/game/puzzles/levels.ts` (`id`, `order`, `netId`, `title`, `difficulty`, optional `lockedHinges` / `initialAngles`).
3. Run `npm test` — catalog tests assert nets/hinges resolve.

## Docs

- [Architecture](./docs/ARCHITECTURE.md)
- [Version status](./docs/VERSION_STATUS.md) — what’s built (v0/v1) + what’s pending
- [Roadmap (v0 MVP)](./docs/ROADMAP.md)
- [v1 Roadmap](./docs/V1_ROADMAP.md) — learning / solids / creativity phases

## Branches

| Branch | Role |
|--------|------|
| `main` | **v0** — launch this (tag `v0.1.0-mvp`) |
| `v1` | Next phases & improvements (do not block v0 launch) |

```bash
git checkout main   # publish / hotfix
git checkout v1     # build what’s next
```

## Smoke checklist (publish)

- [ ] iOS Safari: orbit, fold drag, snap, undo, reset
- [ ] Android Chrome: same + level select scroll
- [ ] Mute in Settings silences snap / illegal / win tones
- [ ] Reduced motion disables win pop + orbit damping
- [ ] Refresh keeps unlocked / completed levels
- [ ] Leave mid-level → Resume card appears
- [ ] Win → Next / Replay / Levels
- [ ] Production HTTPS URL loads; OG image present (`/og.jpg`)
- [ ] With Plausible domain set: `app_open`, `level_start`, `level_complete` visible

## Phase status

**v0 (main):** MVP published candidate — fold loop, 8 levels, Fold controls, deploy configs.  
**v1 (branch `v1`):** post-launch learning modes, new solids, constrained creativity — see [docs/V1_ROADMAP.md](./docs/V1_ROADMAP.md).

Tag: `v0.1.0-mvp`
