import { isDarkPage } from "@/utils/pageTone";

export interface ITextColor {
    key: string;
    /** English name: the translation key, and the swatch's accessible name. */
    label: string;
    value: string;
}

/**
 * Text colours for light pages. Each has at least 8:1 contrast on white,
 * above the 7:1 of WCAG 1.4.6 (AAA).
 */
export const TEXT_COLORS: ITextColor[] = [
    { key: "black", label: "Black", value: "#000000" },   // 21:1
    { key: "blue", label: "Blue", value: "#0A3D91" },     // 10.1:1
    { key: "green", label: "Green", value: "#0B5D1E" },   // 8.1:1
    { key: "red", label: "Red", value: "#8B0000" },       // 10.0:1
    { key: "purple", label: "Purple", value: "#5B2A86" }  // 9.9:1
];

/**
 * Text colours for dark pages. Each has at least 9:1 contrast on Bootstrap's
 * dark background #212529 and on #000.
 */
export const DARK_PAGE_TEXT_COLORS: ITextColor[] = [
    { key: "white", label: "White", value: "#FFFFFF" },
    { key: "light-blue", label: "Light Blue", value: "#A8CBFF" },
    { key: "light-green", label: "Light Green", value: "#A3E4B8" },
    { key: "pink", label: "Pink", value: "#FFB8C0" },
    { key: "lavender", label: "Lavender", value: "#D6C6F5" }
];

/** The set that fits the page as it looks now. */
export function currentTextColors(): ITextColor[] {
    return isDarkPage() ? DARK_PAGE_TEXT_COLORS : TEXT_COLORS;
}

/** Colour filters that set their own text colour, so they cannot be combined with a text colour. */
export const TEXT_COLOR_FILTERS = ["dark-contrast", "light-contrast"];

/**
 * The chosen colour, only while it belongs to the current set: black text is
 * not applied on a dark page (and comes back when the page is light again).
 */
export function getTextColor(key?: unknown): ITextColor | undefined {
    if (!key) {
        return undefined;
    }
    return currentTextColors().find(color => color.key === key);
}
