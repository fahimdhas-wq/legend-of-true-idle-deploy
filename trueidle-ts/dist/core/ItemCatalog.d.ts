export interface PotionDef {
    name: string;
    herb: string;
    herbCost: number;
    effectDesc: string;
    directMissingHpPct: number;
    directMissingManaPct: number;
    directMaxHpPct: number;
    cleanseNegatives: boolean;
    regenHpPctPerSec: number;
    regenManaPctPerSec: number;
    regenDurationSec: number;
    shieldPctMaxHp: number;
    shieldDurationSec: number;
    damageReductionPct: number;
    damageReductionDurationSec: number;
    lifestealPct: number;
    lifestealDurationSec: number;
    healBoostPct: number;
    healBoostDurationSec: number;
    grantsPermanentMaxHpWhileCarried: boolean;
}
export declare const POTIONS: PotionDef[];
export declare function potion(name: string): PotionDef | undefined;
export declare function potionHeal(name: string): number;
export declare function restoresHp(d: PotionDef): boolean;
export declare function restoresMana(d: PotionDef): boolean;
export declare const HP_POTIONS: PotionDef[];
export declare const MANA_POTIONS: PotionDef[];
