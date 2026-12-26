export interface SectionChromeProps {
    badge: string;
    title: string;
    accent: string;
}
export declare function sectionChromeHTML(props: SectionChromeProps): string;
export interface SectionBannerProps {
    code: string;
    title: string;
    subtitle: string;
    accent: string;
    readout?: string;
}
export declare function sectionBannerHTML(props: SectionBannerProps): string;
