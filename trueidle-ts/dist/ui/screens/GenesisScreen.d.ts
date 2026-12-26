export interface GenesisScreenProps {
    selectedKind?: "beasts" | "necromancy" | "upgrades";
    className?: string;
    [key: string]: any;
}
export declare function genesisScreenHTML(props: GenesisScreenProps): string;
export declare const GENESIS_SCREEN_CLASS = "genesis-screen";
export declare const GENESIS_SECTION_CLASS = "genesis-section";
export declare const GENESIS_BEASTS_CLASS = "genesis-beasts";
export declare const GENESIS_NECROMANCY_CLASS = "genesis-necromancy";
export declare const GENESIS_UPGRADES_CLASS = "genesis-upgrades";
export declare const GENESIS_BEAST_ROW_CLASS = "genesis-beast-row";
export declare const GENESIS_BEAST_NAME_CLASS = "genesis-beast-name";
export declare const GENESIS_NECROMANCY_EMPTY_CLASS = "genesis-necromancy-empty";
export declare const GENESIS_UPGRADES_EMPTY_CLASS = "genesis-upgrades-empty";
