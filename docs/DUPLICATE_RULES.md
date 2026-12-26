# Duplicate rules for RS vs TS vs Kotlin

## Rule 1: Kotlin is the updated source of truth

When the same concept appears in Rust and TypeScript, decide from `kotlin-reference/` first.

If Kotlin defines the shape, behavior, or owner, Rust and TS should follow Kotlin, not each other.

## Rule 2: Two public symbols with the same name are only a real duplicate if they mean the same thing

Same name is not enough. Check:
- same fields
- same purpose
- same owner in Kotlin
- same serialization shape if it is part of the save/data model

If the names match but the shapes differ, do not delete one automatically. Treat it as a mismatch to fix, not as a duplicate to drop.

## Rule 3: If both Rust copies are identical, keep the canonical one

If two Rust public symbols are byte-for-byte the same in fields, derive macros, defaults, and purpose, keep one and remove the other.

Do not keep both just because they live in different files.

## Rule 4: If both Rust copies differ, keep the Kotlin-matching one

If both Rust copies exist but only one matches Kotlin, keep the Kotlin-matching one and remove the other, or rewrite the wrong one to match Kotlin.

Do not keep the wrong copy “because it already compiled.”

## Rule 5: If neither Rust copy matches Kotlin, do not choose by file location

If neither Rust copy matches Kotlin, the correct move is to align to Kotlin, not to pick the older file.

## Rule 6: For data-model types, one canonical definition is the goal

For save/data types like `LogEntry`, `LootItem`, `DailyLoginState`, `Achievement`, `CombatResolution`, `OfflineLoot`, `CraftCelebration`, AutomationSettings, DisplaySettings, PotionSettings, DevSettings:
- there should be one canonical Rust definition
- copies in `model.rs` and `logs.rs` or `settings.rs` are suspect
- if they are truly identical, keep one and re-export or relocate the other usage
- if they differ, fix the wrong one to match Kotlin

## Rule 7: For engine-local types, duplication is more suspicious

For engine types like `CombatResolution`, if two copies exist in different engine files, treat that as likely drift.

Pick the one that matches Kotlin and the one that the rest of the engine actually uses.

## Rule 8: Do not remove a symbol if something still references it

Before removing a duplicate, check:
- direct usage in engine or model code
- re-exports in `lib.rs`
- references in tests
- save deserialization if it is a data type

If a symbol is still used, move the usage to the kept copy first.

## What I found in this paste

### Real duplicate names, same kind

- `CombatResolution` appears in `trueidle-engine/src/engine/combat_res.rs` and `trueidle-engine/src/engine/combat_resolution.rs`.
- `LogEntry` appears in `trueidle-engine/src/logs.rs` and `trueidle-engine/src/model.rs`.
- `LootItem` appears in `trueidle-engine/src/logs.rs` and `trueidle-engine/src/model.rs`.
- `OfflineLoot` appears in `trueidle-engine/src/logs.rs` and `trueidle-engine/src/model.rs`.
- `CraftCelebration` appears in `trueidle-engine/src/logs.rs` and `trueidle-engine/src/model.rs`.
- `Achievement` appears in `trueidle-engine/src/logs.rs` and `trueidle-engine/src/model.rs`.
- `DisplaySettings` appears in `trueidle-engine/src/model.rs` and `trueidle-engine/src/settings.rs`.
- `AutomationSettings` appears in `trueidle-engine/src/model.rs` and `trueidle-engine/src/settings.rs`.
- `PotionSettings` appears in `trueidle-engine/src/model.rs` and `trueidle-engine/src/settings.rs`.
- `DevSettings` appears in `trueidle-engine/src/model.rs` and `trueidle-engine/src/settings.rs`.
- `DailyLoginState` appears in `trueidle-engine/src/model.rs` and `trueidle-engine/src/settings.rs`.

These are duplicate **names** in the same Rust crate. They may or may not be real duplicate types. The next step is to compare field lists and check Kotlin.

### Likely real duplicates

The `logs.rs` set and `model.rs` set look like the same concepts split across two files:
- `LogEntry`
- `LootItem`
- `OfflineLoot`
- `CraftCelebration`
- `Achievement`

If their fields match, keep the canonical one and remove the other. The safest canonical home for save/data types is usually `model.rs`, because `GameState` already references `logs`, `pending_offline_loot`, and `daily_login` from there.

### Likely separate concepts, not duplicates

`DailyLoginState` also appears in `settings.rs`. If `settings.rs` is for runtime-only settings and `model.rs` is for the saved data model, then the two may be deliberately different. Check Kotlin before removing either one.

### CombatResolution duplication is most suspicious

Two engine files both declare `pub struct CombatResolution`. That is the kind of duplication that usually means one file is stale or one is the real one and the other is leftover.

Check:
- which file the engine actually uses
- which one matches Kotlin
- whether both are still needed

## What to do next

1. Compare the field lists of each duplicate pair.
2. Check which copy, if any, matches `kotlin-reference/symbols_inventory.json` or the Kotlin source.
3. For true duplicates, keep one canonical copy and remove the other.
4. Re-point any usage to the kept copy before deleting.
5. Update this doc with the final removal list.
