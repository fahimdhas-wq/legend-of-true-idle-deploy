/**
 * Single source of truth for the logical asset IDs of the equipment inventory atlases,
 * worn armour/weapon layer grids, and Black Nano Suit base hero sprite.
 *
 * Faithful port of `EquipmentAssetIds.kt`.
 */
export declare const EquipmentAssetIds: {
    readonly EQUIP_ICON_ATLAS: "img_equip_icon_atlas";
    readonly EQUIP_ICON_MK_STAGES: "img_equip_icon_mk_stages";
    readonly EQUIP_NANO_FED_ATLAS: "img_equip_nano_fed_atlas";
    readonly EQUIP_NANO_ASCENDANT_ATLAS: "img_equip_nano_ascendant_atlas";
    readonly EQUIP_NANO_TRANSCENDENT_ATLAS: "img_equip_nano_transcendent_atlas";
    readonly EQUIP_NANO_UNIVERSAL_ATLAS: "img_equip_nano_universal_atlas";
    readonly EQUIP_NANO_INFINITY_A_ATLAS: "img_equip_nano_infinity_a_atlas";
    readonly EQUIP_NANO_INFINITY_B_ATLAS: "img_equip_nano_infinity_b_atlas";
    readonly EQUIP_FED_ATLAS: "img_equip_fed_atlas";
    readonly EQUIP_ASCENDANT_ATLAS: "img_equip_ascendant_atlas";
    readonly EQUIP_TRANSCENDENT_ATLAS: "img_equip_transcendent_atlas";
    readonly EQUIP_UNIVERSAL_ATLAS: "img_equip_universal_atlas";
    readonly EQUIP_INFINITY_A_ATLAS: "img_equip_infinity_a_atlas";
    readonly EQUIP_INFINITY_B_ATLAS: "img_equip_infinity_b_atlas";
    readonly HERO_NANO_SUIT_BASE: "img_hero_nano_suit_base";
    readonly HERO_ARMOR_FED: "img_hero_armor_fed";
    readonly HERO_WEAPONS_FED: "img_hero_weapons_fed";
};
export type EquipmentAssetId = (typeof EquipmentAssetIds)[keyof typeof EquipmentAssetIds];
/** Every logical atlas ID in this registry, in declaration order. */
export declare const EQUIPMENT_ASSET_IDS_ALL: readonly EquipmentAssetId[];
