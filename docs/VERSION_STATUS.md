# Unfold! — Version Status

Use this file to decide the next step.  
Update it when a slice ships or a pending item moves.

**Branches**

| Branch | Version | Role |
|--------|---------|------|
| `main` | **v0** | Launch / hotfixes only (tag `v0.1.0-mvp`) |
| `v1` | **v1** | Learning, new solids, creativity |

```bash
git checkout main   # deploy / fix v0
git checkout v1     # build what’s next
```

---

## v0 — Built (MVP launch candidate)

**Goal:** Browser game where players fold 2D nets into a cube. Solo-dev, mobile-first, static deploy.

### Stack & shell
- [x] Vite + React + TypeScript + R3F + Drei + Zustand
- [x] Full-screen canvas, DPR cap, touch-friendly shell
- [x] Static deploy configs (Netlify / Vercel) + meta / OG / privacy blurb
- [x] Analytics wrapper (Plausible-ready via env)
- [x] Procedural SFX (snap / illegal / win) + mute

### Fold engine
- [x] Pure `game/` engine (nets, fold tree, matrices, session)
- [x] Cube nets: cross, T, Z
- [x] Drag fold + **Fold** button + double-click snap
- [x] Soft collision warning (does not hard-block)
- [x] Undo / reset / win detection
- [x] Unit tests for fold / collision / session / solvability

### Product loop
- [x] Level select + linear unlock gating
- [x] HUD, win modal, onboarding, settings (persisted)
- [x] Mid-puzzle resume via localStorage
- [x] **8** cube campaign levels (skills + hints + “why it matters”)

### v0 launch checklist (ops)
- [ ] Deploy `main` to Netlify (or equivalent)
- [ ] Optional: set `VITE_PLAUSIBLE_DOMAIN`
- [ ] Smoke on iOS Safari + Android Chrome

---

## v1 — Built so far (on `v1` branch)

**Goal:** Stronger brain training + more solids, without rewriting the engine.

### Phase A — Learning
- [x] **Predict mode** — look at a net → name the solid / will it fold?
- [x] Valid + invalid net quizzes (inside Predict)
- [x] Win **skill card** (skill + real-world why)
- [x] Extra cube levels **9–10** (prediction→action, constraints)
- [ ] Fold-order coach (ghost arrows / suggested sequence)

### Phase B — New solids
- [x] **Tetrahedron** net (`tetrahedron-tri`)
- [x] Tetra levels **11–12**
- [x] Tetra Predict drills
- [ ] Square pyramid
- [ ] Triangular prism

### Phase C — Creativity (not started)
- [ ] Constrained “design a net” challenge
- [ ] Sandbox free-build
- [ ] Daily / shareable challenge

### v1 content counts (current tree)
| Content | Count |
|---------|------:|
| Fold campaign levels | 12 |
| Predict challenges | 8 |
| Nets | 4 (cube-cross, cube-t, cube-z, tetrahedron-tri) |

---

## Pending — pick next from here

### Immediate (finish / harden v1)
1. **Commit v1 work** — Predict + tetra (+ levels) are in the working tree; lock them into git on `v1`
2. **Fold-order coach** — finish Phase A
3. **Square pyramid** — next solid (packaging / roofs)
4. **Triangular prism** — closer to real boxes

### Later (Phase C)
5. Constrained net-design challenge  
6. Sandbox / free-build  
7. Daily challenge  

### Parallel (does not block v1)
8. **Launch v0** — deploy `main` to production  

---

## How to brief the next step

Reply with one of:

- `1` commit v1  
- `2` fold-order coach  
- `3` square pyramid  
- `4` triangular prism  
- `5–7` creativity slice  
- `8` deploy v0  

Or a sequence, e.g. `1 then 3` or `8 then 2`.

---

## Related docs

- [ARCHITECTURE.md](./ARCHITECTURE.md) — stack & engine decisions  
- [ROADMAP.md](./ROADMAP.md) — original v0 build phases  
- [V1_ROADMAP.md](./V1_ROADMAP.md) — v1 phase detail  
