export interface TierStarsProps {
    stars: number;
    lastStarFull: boolean;
    accent: string;
}
export declare function beastStarColor(rank: number): string;
export declare function beastStarGlow(rank: number): number;
export declare function beastStarRowHTML(rank: number, stars: number, starSize?: number, socketCount?: number): string;
export declare function tierStarsHTML(props: TierStarsProps): string;
