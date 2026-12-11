# Unfold! — 2-Month Development Roadmap

**Constraint:** smallest path to a **published**, playable game.  
**Assumption:** ~8 weeks · solo · stack = Vite + React + R3F + Zustand + pure `game/` engine.  
**Ship target:** 8–12 handcrafted levels, cube-first, static deploy, local save, basic analytics.

## Calendar

| Phase | Weeks | Focus |
|-------|-------|--------|
| 1 | 0.5 | Project setup |
| 2 | 2–2.5 | Core folding engine |
| 3 | 1.5–2 | Puzzle system |
| 4 | 1.5 | UI + progression |
| 5 | 1–1.5 | Polish + publish |

Kill anything that does not unblock the next phase.

---

## Phase 1 — Project Setup

**Goal:** empty repo → runnable mobile WebGL shell in one day.

### Deliverables

- Vite + React + TS app boots
- R3F canvas fills viewport on phone
- Basic folder layout (`game/`, `scene/`, `ui/`, `state/`)
- Deploy pipeline works (even with a placeholder scene)
- README with `dev` / `build` / `deploy`

### Files to create

```
unfold-3js/
├── package.json
├── vite.config.ts
├── tsconfig.json
├── index.html
├── .gitignore
├── README.md
├── public/favicon.svg
└── src/
    ├── main.tsx
    ├── App.tsx
    ├── styles/global.css
    ├── scene/CanvasRoot.tsx
    ├── scene/PlaceholderBox.tsx
    ├── ui/Shell.tsx
    ├── state/settingsStore.ts
    ├── game/types.ts          # empty contracts only
    └── analytics/events.ts    # no-op track()
```

### Acceptance criteria

- [ ] `npm run dev` shows a full-screen canvas with a simple mesh
- [ ] Touch orbit/pan works on a phone (or Chrome device mode)
- [ ] `npm run build` produces static `dist/`
- [ ] Preview deploy URL loads over HTTPS
- [ ] DPR capped (`≤ 2`); no console errors on mobile Safari/Chrome

### Suggested commit milestones

1. `chore: scaffold vite react-ts app`
2. `feat: add r3f canvas shell with dpr cap`
3. `chore: add folder layout and noop analytics`
4. `chore: configure static deploy`

**Exit:** you can open a URL on your phone and see WebGL.

---

## Phase 2 — Core Folding Engine

**Goal:** fold a **cube net** with one interaction model. This is the critical path.

### Deliverables

- `Net` / `Hinge` / `Face` types locked
- One authored cube net + fold tree
- `PuzzleSession` + `FoldGraph` (angles → face matrices)
- Drag one hinge at a time (touch + mouse)
- Snap to target angle
- Face–face collision reject (no physics lib)
- Undo / reset
- Win when all hinges near targets and no overlap

### Files to create

```
src/game/
├── types.ts
├── nets/cube.ts
├── nets/index.ts
├── engine/FoldGraph.ts
├── engine/collision.ts
├── engine/validate.ts
├── engine/PuzzleSession.ts
└── math.ts

src/scene/
├── NetMesh.tsx
├── FaceMesh.tsx
├── HingeHandles.tsx
├── CameraRig.tsx
└── materials.ts

src/input/
├── gestures.ts
└── usePointerFold.ts

src/state/sessionStore.ts

src/game/engine/__tests__/
├── FoldGraph.test.ts
├── collision.test.ts
└── PuzzleSession.test.ts
```

### Acceptance criteria

- [ ] Flat cube net renders from data (not hand-placed meshes)
- [ ] Dragging a hinge rotates the correct subtree of faces
- [ ] Release near target snaps; far from target stays where released (or soft-snaps only near target — pick one and stick)
- [ ] Interpenetrating folds are rejected with clear feedback
- [ ] Undo restores previous hinge angles; reset returns to flat
- [ ] Completing all six cube faces shows a “solved” state in console or tiny banner
- [ ] Engine unit tests cover: matrix for 90° fold, adjacent faces ignored in collision, solve detection
- [ ] Stable 30+ fps on a mid Android while dragging

### Suggested commit milestones

1. `feat: define net face hinge types and cube net data`
2. `feat: compute face matrices from fold tree angles`
3. `feat: render net faces from engine matrices`
4. `feat: pointer drag updates active hinge angle`
5. `feat: snap hinge to target on release`
6. `feat: reject illegal folds via face collision`
7. `feat: undo reset and cube solve detection`
8. `test: cover fold graph collision and session`

**Exit:** you can solve one cube on your phone. No level select needed yet.

---

## Phase 3 — Puzzle System

**Goal:** turn the cube prototype into **multiple levels** driven by data.

### Deliverables

- Puzzle catalog (8–12 levels max for MVP)
- Level load / unload through `PuzzleSession`
- At least 2 solids **or** multiple cube net layouts (prefer more cube variants first — faster)
- Optional: locked hinges / pre-folded starts for teaching
- Illegal-fold + solve events wired to analytics wrapper
- Mid-session snapshot shape ready for save (even if UI save comes in Phase 4)

### Files to create

```
src/game/puzzles/
├── types.ts
├── levels.ts                  # id, netId, difficulty, optional locks
└── index.ts

src/game/nets/
├── cube-cross.ts              # alternate nets if needed
├── tetrahedron.ts             # only if week budget allows
└── square-pyramid.ts          # optional stretch

src/state/progressStore.ts     # stub: completed ids
src/lib/storage.ts             # read/write helpers, version field
src/game/save/schema.ts
```

### Acceptance criteria

- [ ] Switching `puzzleId` rebuilds session and mesh from data only
- [ ] 8 levels playable in order via temporary debug buttons or URL `?level=`
- [ ] Difficulty roughly increases (fewer free hinges / trickier nets)
- [ ] Completing a level marks it complete in memory
- [ ] No React imports inside `game/`
- [ ] Adding a level = new entry in `levels.ts` (+ net file only if new shape)

### Suggested commit milestones

1. `feat: add puzzle level schema and catalog`
2. `feat: load puzzles by id into session store`
3. `feat: author eight mvp levels from cube nets`
4. `feat: track level complete in progress store`
5. `feat: versioned save schema helpers`
6. `chore: wire level_start and level_complete analytics`

**Exit:** content is data; engine no longer cares about “the cube.”

**Scope cut if behind:** skip non-cube solids; ship 8 cube-net variants only.

---

## Phase 4 — UI and Progression

**Goal:** feel like a game, not a tech demo.

### Deliverables

- Level select (list/grid)
- In-game HUD: level name, undo, reset, back
- Win modal → next level
- Onboarding (1–3 steps: drag hinge, snap, goal)
- Persist progress + settings in `localStorage`
- Minimal settings (SFX mute, reduced motion)

### Files to create

```
src/ui/
├── HUD.tsx
├── LevelSelect.tsx
├── WinModal.tsx
├── Onboarding.tsx
├── SettingsSheet.tsx
└── Shell.tsx                  # refine from Phase 1

src/state/
├── progressStore.ts           # finalize persist
└── settingsStore.ts           # finalize persist

src/App.tsx                    # screens: select | play | win overlay
```

### Acceptance criteria

- [ ] Cold start → level select (or resume CTA if active save)
- [ ] Locked levels gated until previous completed (linear gate is enough)
- [ ] Win modal offers Next / Replay / Levels
- [ ] Refresh keeps unlocked/completed state
- [ ] Onboarding shows once; skippable; stored in settings/progress
- [ ] All primary actions are thumb-reachable on a 390px-wide screen
- [ ] Canvas and DOM UI don’t steal each other’s touches incorrectly

### Suggested commit milestones

1. `feat: level select and linear unlock gating`
2. `feat: in-game hud with undo reset back`
3. `feat: win modal and next level flow`
4. `feat: persist progress and settings to localStorage`
5. `feat: first-run onboarding for fold controls`

**Exit:** a stranger can open the site and finish level 1 without instructions from you.

---

## Phase 5 — Polish and Publishing

**Goal:** ship a URL you can share.

### Deliverables

- Mobile perf pass (draw calls, materials, GC during drag)
- SFX (fold snap, illegal, win) — few short files
- Visual feedback (hinge highlight, illegal flash, win beat)
- Analytics live (Plausible or PostHog)
- Meta: title, description, OG image, favicon, theme-color
- Privacy note if needed (or cookieless analytics)
- Production deploy + custom domain optional
- Smoke checklist on iOS Safari + Android Chrome

### Files to create

```
public/
├── sfx/snap.mp3
├── sfx/illegal.mp3
├── sfx/win.mp3
├── og.png
└── robots.txt                 # optional

src/
├── audio/sfx.ts
├── analytics/events.ts        # real provider
└── ui/LegalOrPrivacy.tsx      # short blurb if needed

README.md                      # update play URL + how to add levels
```

### Acceptance criteria

- [ ] Usable on mid phone; first interaction ~&lt;3s on a decent network
- [ ] No crash path on: rapid undo, spam drag, background/foreground tab
- [ ] Mute works; reduced motion disables non-essential animation
- [ ] `app_open`, `level_start`, `level_complete` appear in analytics dashboard
- [ ] Production URL is the canonical share link
- [ ] README documents: run locally, add a level, deploy

### Suggested commit milestones

1. `feat: add sfx and mute wiring`
2. `feat: hinge highlight illegal flash and win feedback`
3. `perf: cap pixel ratio and simplify materials`
4. `feat: enable production analytics`
5. `chore: add meta tags and og image`
6. `release: publish mvp v0.1.0`

**Exit:** public link + 8 levels + save + analytics = **MVP published**.

---

## Smallest path — hard scope locks

| In MVP | Out until after publish |
|--------|-------------------------|
| Cube nets (multiple layouts) | Tetra / pyramids / prisms |
| One hinge at a time | Multi-hinge / IK |
| Discrete collision | Rapier / paper physics |
| Linear level gate | Stars, daily, skill tree |
| `localStorage` | Accounts / cloud |
| Static host | Backend |
| 8 levels | 20+ levels / editor |
| English only | i18n |
| Tiny onboarding | Full lesson curriculum |

---

## Suggested week plan

| Week | Phase work | Must-have demo |
|------|------------|----------------|
| 1 | Phase 1 + start Phase 2 (types, cube net, matrices) | Flat net on phone |
| 2 | Phase 2 (drag, snap, collision) | Fold without solving |
| 3 | Phase 2 finish (undo, win) + start Phase 3 | Solved cube |
| 4 | Phase 3 (8 levels as data) | `?level=` through all |
| 5 | Phase 4 (HUD, select, win, save) | Full loop |
| 6 | Phase 4 finish + Phase 5 start | Friend playtest |
| 7 | Phase 5 polish + perf + analytics | Soft launch |
| 8 | Buffer: bugs, 1–2 extra levels, copy | **Publish** |

Week 8 is sacred buffer — do not invent features into it.

---

## Commit rhythm (solo)

- Prefer **vertical slices**: each commit leaves the game runnable.
- Tag: `v0.1.0-mvp` on the publish commit.
- If a Phase 2 day slips, cut Phase 3 solids first, then cut level count to 6 — never cut collision/snap/win.

---

## Definition of “published”

1. Production HTTPS URL
2. Levels 1→N completable on a phone
3. Progress survives refresh
4. You receive at least one `level_complete` event from a real device

That is the finish line. Everything else is v0.2.
