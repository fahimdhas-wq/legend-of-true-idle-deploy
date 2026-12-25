// TrueIdle Rust engine core — shared game logic library
// Mirrors the Kotlin pure-logic layer: model, core math, engine frame,
// combat resolution, offline engine, save codec.
//
// Purpose: authoritative logic library for the Kotlin → TypeScript + Rust port.
// Kotlin source of truth lives at ../kotlin-code-to-rust/ (the Kotlin checkout).
// This crate exports the serializable save model and the GameEngine shell.

pub mod model;
pub mod core;
pub mod engine;
pub mod save_contract;
pub mod migrations;

// Re-exports for FFI / wasm consumers
pub use model::GameState;
pub use engine::game_engine::GameEngine;
