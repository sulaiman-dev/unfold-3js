# Unfold! — MVP Technical Architecture

**North star:** A browser game where players fold 2D polygon nets into 3D solids.  
**Priorities:** simplicity · fast iteration · ship in ~2 months — before scalability.  
**Related:** [ROADMAP.md](./ROADMAP.md)

Architecture separates **puzzle logic** (pure TypeScript) from **rendering** (R3F). Prefer data + small engines over frameworks.

---

## 1. Technology stack

| Layer | Choice | Why |
|--------|--------|-----|
| Build | **Vite** | Fast DX, tiny static output, ideal for games |
| UI | **React 19 + TypeScript** | HUD/menus stay simple; matches existing skill set |
| 3D | **Three.js + React Three Fiber + Drei** | Declarative scene; Drei covers controls/helpers |
| Animation | R3F `useFrame` + lerps (GSAP only if sequenced UX needs it) | Keep fold math in-engine |
| State | **Zustand** | Tiny, works outside React |
| Styling | CSS Modules **or** Tailwind (pick one) | Speed over design-system ceremony |
| Levels | **JSON / TS modules** | Authored as data, not code |
| Deploy | **Static host** (Cloudflare Pages / Vercel / Netlify) | `vite build` → CDN; no server |
| Analytics | **Plausible or PostHog (cloud)** | One script; no custom backend |
| Testing | **Vitest** for engine only | Skip E2E until post-MVP |

**Not for MVP:** Next.js, Node API, DB, auth, Rapier/Cannon, ECS, monorepo, i18n framework, GraphQL.

**Mobile-first notes:** one WebGL canvas, touch-first input (drag hinge / tap face), DPR cap (`Math.min(devicePixelRatio, 2)`), no heavy postprocessing, prefer flat-shaded / simple materials.

---

## 2. Repository structure

**Single repo** at `unfold-3js`. Do not nest inside the portfolio repo.

For the 2-month MVP, keep one flat Vite app (no `apps/` / `packages/` split):

```
unfold-3js/
├── docs/
│   ├── ARCHITECTURE.md
│   └── ROADMAP.md
├── public/
├── src/
├── package.json
├── vite.config.ts
├── tsconfig.json
└── README.md
```

Promote to `apps/web` + `packages/engine` only if a shared engine is needed later (editor, native). Not now.

---

## 3. Folder structure

```
src/
├── main.tsx
├── App.tsx
├── styles/
│
├── game/                      # PURE TS — no React; avoid Three imports
│   ├── types.ts               # Face, Edge, Net, Puzzle, FoldState
│   ├── nets/                  # Net builders / catalogs
│   │   ├── cube.ts
│   │   └── index.ts
│   ├── puzzles/               # Level definitions (data)
│   │   ├── levels.ts
│   │   └── types.ts
│   ├── engine/
│   │   ├── PuzzleSession.ts   # load level, apply fold, undo, win check
│   │   ├── FoldGraph.ts       # spanning tree + hinge angles
│   │   ├── collision.ts       # face–face tests
│   │   └── validate.ts        # win / illegal fold
│   └── save/
│       └── schema.ts
│
├── state/                     # Zustand stores
│   ├── progressStore.ts
│   ├── sessionStore.ts        # bridges UI ↔ PuzzleSession
│   └── settingsStore.ts
│
├── scene/                     # R3F only
│   ├── CanvasRoot.tsx
│   ├── NetMesh.tsx
│   ├── FaceMesh.tsx
│   ├── HingeHandles.tsx
│   ├── CameraRig.tsx
│   └── materials.ts
│
├── ui/                        # DOM overlay
│   ├── HUD.tsx
│   ├── LevelSelect.tsx
│   ├── WinModal.tsx
│   └── Onboarding.tsx
│
├── input/
│   ├── usePointerFold.ts      # mouse + touch → fold intents
│   └── gestures.ts
│
├── analytics/
│   └── events.ts
│
└── lib/
    ├── math.ts
    └── storage.ts
```

**Rule:** `game/` never imports from `scene/` or `ui/`. Rendering adapts to engine state; engine does not know about meshes.

---

## 4. State management

Three layers — keep them distinct:

```mermaid
flowchart LR
  UI[DOM UI] --> ZS[Zustand]
  Input[Touch/Pointer] --> ZS
  ZS --> PS[PuzzleSession]
  PS --> ZS
  ZS --> R3F[R3F scene props]
```

| Store | Owns | Persists? |
|--------|------|-----------|
| `progressStore` | unlocked levels, stars, last level | yes (`localStorage`) |
| `sessionStore` | current puzzle id, fold angles, selection, undo stack pointer, phase (`playing`/`won`) | optional mid-puzzle autosave |
| `settingsStore` | sound, reduced motion, haptics | yes |

**Pattern:**

- `PuzzleSession` = source of truth for geometry/fold validity.
- Zustand holds a serializable snapshot for React (`angles`, `selectedHinge`, `status`).
- Mutations go through session methods (`fold(hingeId, angle)`, `snap()`, `undo()`), then push snapshot to the store.

Avoid Redux, Context for game state, or putting fold math inside React components.

---

## 5. Puzzle engine design

**MVP loop:** load net → player folds hinges → detect illegal overlap → snap when near target → when all hinges at target (±ε) and no overlap → win.

```mermaid
stateDiagram-v2
  [*] --> Loading
  Loading --> Playing
  Playing --> Folding: pointer drag
  Folding --> Playing: release / snap
  Playing --> Illegal: overlap
  Illegal --> Playing: reject / bounce back
  Playing --> Won: all hinges valid
  Won --> [*]
```

**`PuzzleSession` API (sketch):**

```ts
load(puzzleId)
selectHinge(id)
setHingeAngle(id, radians)      // live drag
commitHinge()                   // snap + validate
undo() / reset()
getSnapshot(): SessionSnapshot  // for React + save
isSolved(): boolean
```

**Levels as data:**

```ts
type Puzzle = {
  id: string
  netId: string              // references a Net definition
  title: string
  difficulty: 1 | 2 | 3
  lockedHinges?: string[]    // pre-folded or disabled
  targetMode: 'closed-solid' // MVP: only this
  hints?: string[]
}
```

Ship **8–15 handcrafted levels** (cube net variants first). Generative nets are post-MVP.

---

## 6. Net representation model

Model a net as a **face adjacency graph** with a **fold tree** rooted at a base face.

```ts
type FaceId = string
type EdgeId = string

type Face = {
  id: FaceId
  // Local 2D polygon in net layout space (flat)
  vertices: [number, number][]  // CCW
  label?: string                // for education ("front", "A")
}

type Hinge = {
  id: EdgeId
  faceA: FaceId
  faceB: FaceId
  // Target dihedral for the solid (0 = flat open)
  targetAngle: number           // radians
  axis: 'shared-edge'           // always for MVP
}

type Net = {
  id: string
  solid: 'cube' | 'tetrahedron' | 'square-pyramid' | ...
  faces: Face[]
  hinges: Hinge[]
  rootFaceId: FaceId
  // Precomputed spanning tree: parent hinge per face
  foldTree: Record<FaceId, EdgeId | null>
}
```

**Why a fold tree:** each face’s world transform = product of hinge rotations from root → face. Deterministic and cheap on mobile.

**Layout:** author nets in 2D (vertices already placed). Do not solve net packing at runtime for MVP.

**Closed solid check (MVP):** all hinges within ε of `targetAngle` AND no face–face intersection. Prefer hinge targets + collision over fragile volume metrics.

---

## 7. Folding system architecture

```mermaid
flowchart TB
  Drag[Pointer drag on hinge] --> Intent[FoldIntent]
  Intent --> Session[PuzzleSession.setHingeAngle]
  Session --> Angles[hingeAngles map]
  Angles --> Tree[FoldGraph: root to leaves]
  Tree --> Matrices[per-face Matrix4]
  Matrices --> Mesh[FaceMesh group transforms]
  Session --> Col[collision.test]
  Col -->|illegal| Reject[clamp / spring back]
  Col -->|ok| Snap[snap to target if close]
```

**Implementation notes:**

- Prefer **engine-computed world matrices** → assign to meshes each update (easier undo/reset/save) over deep nested Object3D hierarchies that drift.
- Drag mapping: pointer delta → angle delta; clamp sensibly; optional slight overshoot then spring.
- Snapping: if `|angle - target| < snapThreshold`, commit to target.
- **One hinge at a time** for MVP (multi-hinge IK is a time sink).

**Educational affordance:** highlight active hinge; optional ghost of target solid on harder levels.

---

## 8. Collision detection approach

**Do not integrate a physics engine for MVP.**

Use **discrete geometric tests** on face polygons after each angle change (or throttled during drag):

1. Build each face as a triangle fan in world space (from engine matrices).
2. Broadphase: AABB overlap.
3. Narrowphase: triangle–triangle intersection (Möller) **or** SAT on polygons.
4. Ignore pairs that share a hinge edge (adjacent faces may meet).
5. Treat near-coplanar contact at ε as OK; true interpenetration is illegal.

**Performance budget:** cube = 6 faces → naive O(n²) is fine if tested on drag samples (~30 Hz), not necessarily every rAF.

**UX on collision:** reject the last delta (clamp angle), optional haptic, red flash on faces — no bounce physics.

---

## 9. Save system

**localStorage only**, versioned JSON.

```ts
type SaveFileV1 = {
  v: 1
  updatedAt: string
  progress: {
    completed: string[]          // puzzle ids
    bestMoves?: Record<string, number>
    unlocked: string[]
  }
  settings: { reducedMotion: boolean; sfx: boolean }
  active?: {
    puzzleId: string
    hingeAngles: Record<string, number>
    undoStack: Record<string, number>[]
  }
}
```

- Write on: level complete, settings change, debounced mid-puzzle (~1s).
- Migrate with `v` when schema changes.
- No accounts, no cloud sync, no IndexedDB unless saves get large (they won’t).

---

## 10. Analytics / events

Thin wrapper; swap providers later.

```ts
track(event: string, props?: Record<string, string | number | boolean>)
```

| Event | Props |
|--------|--------|
| `app_open` | `returning` |
| `level_start` | `puzzleId`, `difficulty` |
| `fold_commit` | `puzzleId`, `hingeId` |
| `fold_illegal` | `puzzleId` |
| `undo` | `puzzleId` |
| `level_complete` | `puzzleId`, `moves`, `durationMs` |
| `level_quit` | `puzzleId`, `progressPct` |
| `hint_used` | `puzzleId` |

Prefer cookieless Plausible (or PostHog) to avoid consent complexity where possible.

No funnel warehouse, no custom analytics API for MVP.

---

## 11. Future expansion approach

Design seams now; build features later.

| Future idea | Seam to leave |
|-------------|----------------|
| Level editor | Nets/puzzles as JSON; keep `Net` schema stable |
| More solids | New net modules; engine stays face/hinge generic |
| Guided lessons | `Puzzle` gains `steps[]` / `lockedHinges` |
| Ghost solution replay | Store angle keyframes; already have `hingeAngles` |
| Accounts / cloud save | Swap `storage.ts`; same `SaveFileV1` shape |
| Native / PWA | Vite PWA plugin later; engine already pure |
| Multiplayer / classroom | Out of scope — don’t abstract for it |
| Physics-based paper | Replace collision module only |

**Version the `Net` + `SaveFile` schemas** — that is the real expansion contract.

---

## 12. What NOT to over-engineer

| Temptation | Why skip |
|------------|----------|
| Next.js / SSR | Game is a client SPA; SSR hurts WebGL |
| Physics engine | Overkill; discrete geometry is enough |
| ECS (bitECS, etc.) | Dozen entities max |
| Monorepo / Nx | One app, one package |
| Backend + DB + auth | localStorage wins for 2 months |
| Procedural net generation | Hand-author 8–15 levels |
| Perfect paper simulation | Snapping + collision ≫ continuum folds |
| Complex shader stack | Flat colors; soft shadows optional |
| Full undo history in IndexedDB | In-memory stack + optional active save |
| i18n framework | Hardcode English; extract strings later |
| Design system / Storybook | Build UI in-product |
| Heavy CI | `vitest` + `tsc` on PR is enough |
| Asset pipeline / Draco / GLTF | Procedural meshes from net verts |

---

## Architecture principles

1. **Pure engine, dumb view** — test folds without WebGL.
2. **Data-driven levels** — new content without new systems.
3. **One hinge interaction model** — mastery before multiplicity.
4. **Static deploy** — no ops surface.
5. **Ship cube → expand solids** — don’t generalize until cube feels great.

---

## Decision summary

| Decision | Recommendation |
|----------|----------------|
| App shell | Vite + React + R3F |
| Hosting | Static (CF Pages / Vercel) |
| State | Zustand + `PuzzleSession` |
| Net model | Faces + hinges + fold tree |
| Folding | Angle map → matrices |
| Collision | Triangle tests, no physics |
| Save | Versioned `localStorage` |
| Analytics | Plausible/PostHog thin wrapper |

---

## Definition of done (architecture)

Architecture is “done enough” when Phase 1 of the roadmap can start without reopening stack or folder-layout debates. Implementation details evolve in code; this doc changes only when a listed decision is overturned.
