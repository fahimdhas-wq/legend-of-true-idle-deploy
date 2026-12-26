// GameCaps.ts — Kotlin core/GameCaps.kt port.
// Engine caps shared by the engine and the screens that display them.
export const GameCaps = {
    BEAST: 100,
    MINION: 500,
    LOG: 40,
    /** Floors in the world; every macro gate uses this. */
    MAX_FLOOR: 100,
    /** Encounters in the world: 100 floors x 10 sectors x 10 zones x 10 encounters. */
    MAX_STAGE: 100_000,
    /** Maximum level of the player and of every class. */
    MAX_LEVEL: 100,
    RESERVED_ID_FLOOR: 100,
    /** Aegis barrier damage reduction before the Radiant Capacitor upgrade scales it. */
    AEGIS_DAMAGE_REDUCTION: 0.2,
    /** Gathering level that unlocks harvest automation. */
    AUTO_COLLECT_LEVEL: 10,
    /** Offline window: single source for the 8-hour cap quoted in engine and UI. */
    OFFLINE_CAP_HOURS: 8,
    OFFLINE_EFFICIENCY_PCT: 65,
    // Legacy screen caps kept for existing UI callers.
    TALENT_POINTS_MAX: 100,
    MAX_RANK: 10,
};
