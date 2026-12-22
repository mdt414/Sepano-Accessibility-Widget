export interface ITextColor {
    key: string;
    /** English name: the translation key, and the swatch's accessible name. */
    label: string;
    value: string;
}

/**
 * Text colours visitors can pick. Each has at least 8:1 contrast on white,
 * above the 7:1 of WCAG 1.4.6 (AAA).
 */
export const TEXT_COLORS: ITextColor[] = [
    { key: "black", label: "Black", value: "#000000" },   // 21:1
    { key: "blue", label: "Blue", value: "#0A3D91" },     // 10.1:1
    { key: "green", label: "Green", value: "#0B5D1E" },   // 8.1:1
    { key: "red", label: "Red", value: "#8B0000" },       // 10.0:1
    { key: "purple", label: "Purple", value: "#5B2A86" }  // 9.9:1
];

/** Colour filters that set their own text colour, so they cannot be combined with a text colour. */
export const TEXT_COLOR_FILTERS = ["dark-contrast", "light-contrast"];

export function getTextColor(key?: unknown): ITextColor | undefined {
    return TEXT_COLORS.find(color => color.key === key);
}
