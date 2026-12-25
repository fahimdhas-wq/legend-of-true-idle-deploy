// combat_speed.rs — combat speed presets, unlocks, and sanitize (Rust port of Kotlin CombatSpeed)

/// Combat-only simulation speed presets.
pub const SPEED_1X: i32 = 1;
pub const SPEED_2X: i32 = 2;
pub const SPEED_4X: i32 = 4;

/// Player level that unlocks 2x combat speed.
pub const UNLOCK_LEVEL_2X: i32 = 15;

/// Player level that unlocks 4x combat speed.
pub const UNLOCK_LEVEL_4X: i32 = 50;

/// Valid speed presets.
pub const OPTIONS: [i32; 3] = [SPEED_1X, SPEED_2X, SPEED_4X];

/// Minimum player level required to engage [speed].
pub fn required_level_for(speed: i32) -> i32 {
    match speed {
        SPEED_2X => UNLOCK_LEVEL_2X,
        SPEED_4X => UNLOCK_LEVEL_4X,
        _ => 1,
    }
}

/// True when [speed] is a valid preset and [player_level] meets its unlock requirement.
pub fn is_unlocked(speed: i32, player_level: i32) -> bool {
    OPTIONS.contains(&speed) && player_level >= required_level_for(speed)
}

/// Clamps a stored or requested speed to a valid preset that [player_level] has unlocked,
/// falling back cleanly to the highest unlocked tier.
///
/// Kotlin source of truth: `CombatSpeed.sanitize`.
pub fn sanitize(requested_speed: i32, player_level: i32) -> i32 {
    let candidate = if requested_speed >= SPEED_4X {
        SPEED_4X
    } else if requested_speed >= SPEED_2X {
        SPEED_2X
    } else {
        SPEED_1X
    };
    if is_unlocked(candidate, player_level) {
        return candidate;
    }
    if candidate > SPEED_2X && is_unlocked(SPEED_2X, player_level) {
        return SPEED_2X;
    }
    SPEED_1X
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn sanitize_keeps_unlocked_4x() {
        assert_eq!(sanitize(4, 50), SPEED_4X);
    }

    #[test]
    fn sanitize_falls_back_to_2x_when_4x_locked() {
        assert_eq!(sanitize(4, 30), SPEED_2X);
    }

    #[test]
    fn sanitize_keeps_unlocked_2x() {
        assert_eq!(sanitize(2, 15), SPEED_2X);
    }

    #[test]
    fn sanitize_falls_back_to_1x_when_2x_locked() {
        assert_eq!(sanitize(4, 10), SPEED_1X);
    }

    #[test]
    fn sanitize_keeps_1x_always() {
        assert_eq!(sanitize(1, 1), SPEED_1X);
    }

    #[test]
    fn sanitize_clamps_out_of_range_request() {
        assert_eq!(sanitize(99, 50), SPEED_4X);
        assert_eq!(sanitize(0, 50), SPEED_1X);
    }
}
