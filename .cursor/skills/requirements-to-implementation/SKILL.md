---
name: requirements-to-implementation
description: Converts product or feature requirements into a phased implementation plan and delivers work incrementally with test checkpoints. Use when the user shares requirements, asks for planning before coding, wants step-by-step implementation, or mentions admin/ecommerce feature specs.
---

# Requirements → Implementation (incremental)

## When to use

Apply this skill when the user:
- Shares a requirements doc, spec, mockup, or feature list
- Asks to **plan first**, then implement
- Wants **one slice at a time** with run/test confirmation between steps
- Mentions admin panels, CRUD, ecommerce flows, or backend integration planning

## Default delivery mode

**Plan first. Implement one slice. Stop for user confirmation.**

Do not implement all phases in one turn unless the user explicitly says:
`implement all phases` or `proceed without stopping`.

## Phase 1 — Requirements intake (planning only)

Read the requirements and produce a plan **without writing feature code**.

Output must include:

1. **Scope summary** — what is in / out of this feature
2. **Assumptions & open questions** — only blockers; otherwise state sensible defaults
3. **Affected areas** — pages, routes, API services, types, storage
4. **Implementation slices** — ordered, each independently testable:

```markdown
### Slice N: [short title]
- **Goal**: one sentence
- **User-visible result**: what the user can click/see after this slice
- **Files (expected)**: high-level paths only
- **API / data**: mock | localStorage | real endpoint
- **How to test**: exact steps (`npm run dev`, URL, actions, expected outcome)
- **Done when**: acceptance criteria checklist
```

5. **Folder structure** — only for new modules
6. **Risks / dependencies** — auth, CORS, env vars, backend readiness

Ask the user to reply with:
`Proceed with Slice 1` or `Adjust slice order: …`

## Phase 2 — Single-slice implementation

When the user confirms a slice:

1. Implement **only that slice**
2. Keep diff focused; match existing project conventions
3. Run `npm run build` and `npm run lint` when applicable
4. End with:
   - **What changed** (brief)
   - **How to test** (numbered steps)
   - **Next slice preview** (one line)

Wait for: `Slice N looks good, proceed with Slice N+1`

## Slice sizing rules

Good slice size = user can verify in **2–5 minutes**.

| Too big | Good slice |
|---------|------------|
| Full admin module | Admin route + empty shell page |
| CRUD for all entities | Product list (read-only) |
| Auth + products + orders | Login form wired to API |

Order slices: **routing/shell → read → create → edit → delete → polish**

## Prompt patterns the user may send

**Planning:**
```
@docs/requirements/admin-product-management.md
Plan only — break into incremental slices. Do not implement yet.
Use the requirements-to-implementation skill.
```

**One slice:**
```
Proceed with Slice 1 from the plan.
Stop after implementation and give me test steps.
```

**After testing:**
```
Slice 1 looks good. Proceed with Slice 2.
```

## Requirements doc format (recommended)

Store specs under `docs/requirements/<feature>.md` using [requirement-template.md](requirement-template.md).

## Cross-project reuse

Keep platform-agnostic logic in `src/platform/` or `src/integrations/`.
App-specific pages stay in `src/pages/` and `src/features/`.

## Additional resources

- Requirement template: [requirement-template.md](requirement-template.md)
- Example plan output: [example-plan-output.md](example-plan-output.md)
