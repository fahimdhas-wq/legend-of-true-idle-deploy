/**
 * Single source of truth for the logical asset IDs of the equipment inventory atlases,
 * worn armour/weapon layer grids, and Black Nano Suit base hero sprite.
 *
 * Faithful port of `EquipmentAssetIds.kt`.
 */

export const EquipmentAssetIds = {
    EQUIP_ICON_ATLAS: "img_equip_icon_atlas",
    EQUIP_ICON_MK_STAGES: "img_equip_icon_mk_stages",
    EQUIP_NANO_FED_ATLAS: "img_equip_nano_fed_atlas",
    EQUIP_NANO_ASCENDANT_ATLAS: "img_equip_nano_ascendant_atlas",
    EQUIP_NANO_TRANSCENDENT_ATLAS: "img_equip_nano_transcendent_atlas",
    EQUIP_NANO_UNIVERSAL_ATLAS: "img_equip_nano_universal_atlas",
    EQUIP_NANO_INFINITY_A_ATLAS: "img_equip_nano_infinity_a_atlas",
    EQUIP_NANO_INFINITY_B_ATLAS: "img_equip_nano_infinity_b_atlas",
    EQUIP_FED_ATLAS: "img_equip_fed_atlas",
    EQUIP_ASCENDANT_ATLAS: "img_equip_ascendant_atlas",
    EQUIP_TRANSCENDENT_ATLAS: "img_equip_transcendent_atlas",
    EQUIP_UNIVERSAL_ATLAS: "img_equip_universal_atlas",
    EQUIP_INFINITY_A_ATLAS: "img_equip_infinity_a_atlas",
    EQUIP_INFINITY_B_ATLAS: "img_equip_infinity_b_atlas",
    HERO_NANO_SUIT_BASE: "img_hero_nano_suit_base",
    HERO_ARMOR_FED: "img_hero_armor_fed",
    HERO_WEAPONS_FED: "img_hero_weapons_fed",
} as const;

export type EquipmentAssetId = (typeof EquipmentAssetIds)[keyof typeof EquipmentAssetIds];

/** Every logical atlas ID in this registry, in declaration order. */
export const EQUIPMENT_ASSET_IDS_ALL: readonly EquipmentAssetId[] = [
    EquipmentAssetIds.EQUIP_ICON_ATLAS,
    EquipmentAssetIds.EQUIP_ICON_MK_STAGES,
    EquipmentAssetIds.EQUIP_NANO_FED_ATLAS,
    EquipmentAssetIds.EQUIP_NANO_ASCENDANT_ATLAS,
    EquipmentAssetIds.EQUIP_NANO_TRANSCENDENT_ATLAS,
    EquipmentAssetIds.EQUIP_NANO_UNIVERSAL_ATLAS,
    EquipmentAssetIds.EQUIP_NANO_INFINITY_A_ATLAS,
    EquipmentAssetIds.EQUIP_NANO_INFINITY_B_ATLAS,
    EquipmentAssetIds.EQUIP_FED_ATLAS,
    EquipmentAssetIds.EQUIP_ASCENDANT_ATLAS,
    EquipmentAssetIds.EQUIP_TRANSCENDENT_ATLAS,
    EquipmentAssetIds.EQUIP_UNIVERSAL_ATLAS,
    EquipmentAssetIds.EQUIP_INFINITY_A_ATLAS,
    EquipmentAssetIds.EQUIP_INFINITY_B_ATLAS,
    EquipmentAssetIds.HERO_NANO_SUIT_BASE,
    EquipmentAssetIds.HERO_ARMOR_FED,
    EquipmentAssetIds.HERO_WEAPONS_FED,
];
