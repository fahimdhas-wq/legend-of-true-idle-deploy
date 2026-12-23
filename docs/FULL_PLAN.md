# Full port plan

## Objective
Port the Kotlin idle game into a TypeScript web game (`trueidle-ts/`) and a Rust logic library (`trueidle-engine/`), same-to-same on gameplay, constants, formulas, and save shape. Work one subsystem at a time and re-check both gates after each step.

## Responsibility split
See `docs/rust-ts-split.md`.

## Gates
- Rust: `cd trueidle-engine && cargo test --no-run`
- TypeScript: `cd trueidle-ts && npx tsc --noEmit`
- Runtime: Vite on `http://localhost:5173`

## Plan
1. Quest subsystem — definitions, baseline/value semantics, delta-based progress, claim flow — DONE in Rust and TS.
2. Achievements subsystem — definitions, progress triggers, claim rewards, log alignment — DONE in Rust and TS.
3. Forge/craft discipline — stubbed in both projects for now; TS forge tick path exists, Rust forge state exists.
4. Slayer reward flow — not started.
5. Boot flow in the hosted web runtime (TS) — DONE.
6. TS save adapter wiring into the hosted web runtime (boot load/save, autosave intent, import/export) — DONE.
7. After each step, re-check both gates and confirm the runtime is reachable.

## Current reality
- Quest subsystem complete on both sides.
- Achievements subsystem complete on both sides.
- TS hosted runtime boots from a saved session, autosaves on a timer, and uses the save adapter for import/export/reset.
- Both gates currently pass and the server is reachable.

## Implementation notes
- Rust quest impl uses module-scope helpers to avoid borrow conflicts.
- Rust achievement logic moved into `engine/achievements.rs` and exposed through `QuestPeriodsView`.
- TS achievement claim flow and UI buttons wired through the engine.
- TS boot flow and autosave intent added in `main.ts`; import/export/reset re-pointed at the save adapter in `GameUI.ts`.
