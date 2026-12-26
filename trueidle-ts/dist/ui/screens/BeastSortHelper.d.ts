import { Beast } from "../../model/GameState";
export declare enum BeastSortKey {
    DPS = "DPS",
    RANK = "RANK",
    STARS = "STARS",
    LEVEL = "LEVEL",
    HP = "HP",
    NAME = "NAME"
}
export interface BeastSortState {
    key: BeastSortKey;
    ascending: boolean;
}
export declare function sortBeasts(beasts: Beast[], key: BeastSortKey, ascending: boolean): Beast[];
