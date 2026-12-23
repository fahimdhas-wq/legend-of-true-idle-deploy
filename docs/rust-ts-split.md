# Rust / TypeScript responsibility split — TrueIdle wegame

## Purpose

This doc records which project owns which responsibility in the new Kotlin → Rust + TypeScript
recreation. It is the contract so later work does not drift.

This document is the explicit Rust/TS split referenced by `docs/FULL_PLAN.md`.

## The Kotlin truth shape

- Kotlin `core/` is the shared math and rules truth: stage hierarchy, balance, XP curves, combat
  math, combat speed, derived stats.
- Kotlin `engine/` is the simulation truth: combat resolution, offline simulation, harvest, forge,
  slayer, quests, achievements, boot flow, save load/save.
- Kotlin `model/` and `data/` are the save shape and persistence truth.
- Kotlin UI and runtime are platform-specific.

The recreation keeps the same split idea:
- shared rules and save shape are canonical and identical,
- simulation logic lives in Rust,
- browser runtime and UI live in TypeScript.

## Rust owns

- `trueidle-engine/src/model.rs` — the canonical serializable save model for the Rust lib.
- `trueidle-engine/src/core/` — stage hierarchy, balance, XP curves, combat math, combat speed,
  derived stats, saturating math, loot tables, formatting, tier config, equipment, training caps.
- `trueidle-engine/src/engine/` — the frame model, game engine shell, combat resolution, offline
  simulation, and the engine-side helpers for harvest, forge, slayer, and quests where they exist.
- `trueidle-engine/src/save_contract.rs` — the envelope shape, encode/decode, CRC intent, schema gate,
  and compatibility/sanitizer intent for the Rust lib.

Rust is the authoritative logic library. It should not depend on browser APIs, rendering, or loop
scheduling.

## TypeScript owns

- browser runtime: `trueidle-ts/src/main.ts`, the Vite entry point, and any `requestAnimationFrame` loop.
- loop scheduling and tick pacing: `trueidle-ts/src/engine/Engine.ts`.
- UI rendering and user input: `trueidle-ts/src/ui/GameUI.ts` and related UI code.
- boot flow in the hosted web version: first-launch name entry, boot sequence state, and any
  browser-specific welcome behavior.
- browser-specific persistence adapter: `localStorage`, in-page import/export, and any browser-only
  save slot UI.

TypeScript is the browser host. It wraps or calls into the shared simulation shape; it does not
invent its own rules where the shared truth already exists.

## Shared

- the save model shape: `GameState` and its nested types, mirrored in Rust `model.rs` and TS
  `model/GameState.ts`.
- the constants and formulas in the Kotlin truth source: stage hierarchy, balance constants, XP
  curves, combat math, combat speed.
- the combat resolution and offline simulation contracts: what happens on a kill, what happens during
  offline simulation, what rewards are produced.
- the save envelope shape and the CRC/self-check/compatibility intent, so a save can be understood by
  both projects.

## Adapted, not identical

These parts are intentionally adapted to the new project rather than copied verbatim from Kotlin:

- persistence transport: TypeScript uses browser storage and the hosted web runtime; Rust exposes the
  codec and envelope but does not own a browser storage backend.
- UI only behavior: toast timing, rendering, input handling, boot screen flow, and any web-only
  convenience stay in TypeScript.
- any web/Rust reason for a deliberate number difference must be written next to the value. Where no
  reason is written, Kotlin is the target.

## Rule for later work

- If a rule belongs to the shared truth, change it in Rust and TypeScript in the same pass, against
  the Kotlin source of truth.
- If a rule is browser-only, change it in TypeScript only.
- If a rule is about save persistence, change the envelope/codec in Rust and the persistence adapter
  in TypeScript, but keep the save document and CRC intent the same.
- Keep both gates green after each change: Rust `cd trueidle-engine && cargo test --no-run` and TypeScript `cd trueidle-ts && npx tsc --noEmit`.

## Current state

- Rust owns the model, core, engine, and save contract stub that now has encode/decode, CRC, schema
  gate, and round-trip tests.
- TypeScript owns the runtime, loop, UI, and browser entry point.
- The save model is mirrored in both projects.
- The explicit split is now written here instead of being implicit.
