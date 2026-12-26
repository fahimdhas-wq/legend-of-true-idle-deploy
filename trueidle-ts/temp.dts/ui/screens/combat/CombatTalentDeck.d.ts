import { Talent } from "../../../model/GameState";
import "./combat-talent-deck.css";
export { skillAccentFor, skillCodeFor } from "../../assets/SkillVisuals";
export type TalentSlotState = "ACTIVE" | "COOLDOWN" | "STASIS" | "LOW_MANA" | "READY";
/** Kotlin CombatTalentDeck.talentIsReady. */
export declare function talentIsReady(talent: Talent, mana: number, recovering: boolean): boolean;
/** Kotlin CombatTalentDeck.talentRoleLabel. */
export declare function talentRoleLabel(talentId: string): string;
/** Kotlin CombatTalentDeck.talentShortTitle. */
export declare function talentShortTitle(talent: Talent): string;
export interface CombatTalentCardProps {
    talents: Talent[];
    mana: number;
    maxMana?: number;
    recovering: boolean;
}
/** Kotlin CombatStageTalentCard — live tactical ability deck for the combat tab. */
export declare function combatTalentCardHTML(props: CombatTalentCardProps): string;
