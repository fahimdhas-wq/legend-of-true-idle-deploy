# TrueIdle wegame port

TypeScript web game + Rust logic library, in one workspace.

## Workspace

- Root: `D:/noob21-wegame/`
- Rust crate: `trueidle-engine/`
- TypeScript game: `trueidle-ts/`
- Kotlin reference: `kotlin-reference/` (283 `.kt` files)
- Docs: `docs/`

## Current state

- Kotlin reference **is present** and readable in this workspace.
- TypeScript: `npx tsc --noEmit` passes; `npm run build` passes; verification vectors pass (305 checks). Kotlin settings rewritten and dev panel port completed this session.
- Rust: the crate is present and the cargo toolchain is installed (`cargo 1.101.0`), but `cargo test --lib` is currently blocked by a linker conflict (only Git's `link.exe` is available; no MSVC linker).
- The web app is a **working vertical slice, not a complete 1:1 clone**. See `docs/PORT_AUDIT.md`.

## Parity gap

The Kotlin reference is 283 files / ~68,000 lines. The TypeScript app now has: a working live-combat control surface (quick-jump, floor map, buffs, shared telemetry/log, offline-loot and celebration overlays); an interactive arsenal with vault grid/inspect/equip/merge; settings at ~85% completeness (all 13 Kotlin modules mapped to TS sections, CSS styled, all actions wired); dev panel at ~55% (full 9-board UI ported with event-contract README, not yet wired to engine). Still missing: battle-stage rendering (~24 files), full talent deck, forge merging/smelting sections, arsenal detail panels (paperdoll/comparison), splash/motion assets, platform runtimes.

The Rust crate is a parallel logic implementation; it is not currently wired into the
web app.

## What the docs say

- `docs/PORT_AUDIT.md` — current, evidence-based parity audit and gap list.
- `docs/PORT_STATUS.md` — current port status.
- `docs/AGENT.md` — working instructions.
- `docs/CLONE_PORT_PLAN.md` — planning doc.
- `docs/PARITY_REPORT.md` — generated parity summary.
- `docs/rust-ts-split.md` — intended Rust/TS responsibility split.

## What is not claimed

- The TypeScript UI is not a pixel-perfect or feature-complete copy of the Kotlin UI.
- Rust build/tests were not verified here.

## Next steps

1. Wire dev panel into shell (add `[data-dev-action]` listener in `GameUI.ts`).
2. Complete forge sections: bracket selector, merging, smelting.
3. Live combat talent deck: port `CombatTalentDeck.kt` + `CombatTalentSlot.kt`.
4. Finish arsenal detail panels: paperdoll, loadout, comparison views.
5. Add remaining core APIs: `advanceStage`, `grantEssenceXp`, `grantFaith`, `tickQuests`.
6. Re-run static name audit and update docs.
7. Decide whether Rust is the single logic source and wire it into the web build.
8. Update `docs/PORT_AUDIT.md` after each subsystem.
