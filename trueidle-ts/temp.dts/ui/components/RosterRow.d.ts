export interface RosterRowItem {
    name: string;
    rank: number;
    stars: number;
    dpsText: string;
    meta: string;
}
/** Kotlin RosterRow. Beasts wear their rank colour; undead (rank 0) stays neutral. */
export declare function rosterRowHTML(item: RosterRowItem): string;
