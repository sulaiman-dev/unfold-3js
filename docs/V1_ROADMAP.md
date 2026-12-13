# Unfold! — v1 Roadmap

**Branch:** `v1`  
**Base:** `main` = **v0** (MVP launch candidate, tag `v0.1.0-mvp`)

v0 ships the cube-net folding loop. v1 deepens **learning, creativity, and spatial skill** without rewriting the engine.

---

## Branch rules

| Branch | Purpose |
|--------|---------|
| `main` | Stable v0. Launch / hotfixes only. |
| `v1` | Next features. Merge to `main` when a slice is release-ready (as v0.2 / v1.0). |

Do not block the v0 Netlify launch on v1 work.

---

## v1 themes

1. **Stronger brain training** — predict, compare, sequence  
2. **More patterns** — still data-driven nets  
3. **Creativity with goals** — sandbox later, challenges first  
4. **Real-world framing** — packaging / making / design language  

---

## Phase A — Post-launch learning (1–2 weeks)

| Item | Status | Why |
|------|--------|-----|
| Predict mode | **Done (in progress on `v1`)** | Show net → pick solid / will it fold? |
| Valid / invalid net quiz | **Done** (inside Predict) | Classic spatial-reasoning transfer |
| End-of-level “skill card” | **Done** | Recap skill + why it matters |
| +2 cube lesson levels | **Done** (levels 9–10) | Prediction→action, constraints |
| Fold-order coach | Todo | Optional ghost arrows for struggling players |

**Exit:** a learner can explain *why* a net works, not only fold it.

---

## Phase B — New solids (2–3 weeks)

Reuse `Net` / `PuzzleSession`; add nets as data.

| Solid | Status | Notes |
|-------|--------|--------|
| Tetrahedron | **Done on `v1`** | Net + levels 11–12 + Predict drills |
| Square pyramid | Todo | Familiar from packaging / roofs |
| Triangular prism | Todo | Bridge toward “real boxes” |

**Exit:** campaign mixes solids; engine stays face + hinge + fold tree.

---

## Phase C — Creativity with constraints (later)

| Item | Why wait |
|------|----------|
| Sandbox free-build | Fun, but aimless without goals |
| “Design a net” mini-editor | High value for creativity; needs UX care |
| Daily challenge / share net | Growth loop after core teaching works |

Prefer **constrained creativity** first (e.g. “make a net for this silhouette”) over open build.

---

## Explicitly not in early v1

- Accounts / cloud save  
- Multiplayer classrooms  
- Full paper physics  
- Huge shape catalogs  

---

## Suggested first commits on `v1`

1. Predict-mode prototype (one cube net → A/B/C solid choices)  
2. 2–3 new cube-net lesson levels (no new solids yet)  
3. Tetrahedron net + 2 levels  

---

## How to work day-to-day

```bash
git checkout main    # launch / hotfix v0
git checkout v1      # build next phases
```

When a v1 slice is ready to ship:

```bash
git checkout main
git merge v1
# tag e.g. v0.2.0 or v1.0.0-beta
```
