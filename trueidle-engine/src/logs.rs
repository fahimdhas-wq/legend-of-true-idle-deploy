// logs.rs — re-export point for the true log/data types.
// The canonical definitions live in model.rs.
// This file is kept only so crate paths do not break during cleanup.
pub use crate::model::{ LogEntry, LootItem, OfflineLoot, CraftCelebration, Achievement };
