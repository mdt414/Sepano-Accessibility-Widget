export type WidgetPosition =
    | "bottom-left"
    | "bottom-right"
    | "bottom-center"
    | "top-left"
    | "top-right"
    | "top-center"
    | "center-left"
    | "center-right";

export interface IPluginConfig {
    /** Menu language: "fa" (default) or "en". */
    lang: string;
    /** Show the language list so visitors can switch the menu language. Off by default. */
    allowLanguageChange: boolean;
    position: WidgetPosition | string;
    /** [x, y] distance of the button from the screen edges, in px. */
    offset: [number, number];
    /** Button size in px. */
    size: number;
    /** URL of OpenDyslexic-Regular.woff2. Without it the dyslexia font falls back to system fonts. */
    fontUrl?: string;
    /** Feature keys to offer (see enum/Features). Not set = all features. */
    features?: string[];
    /** Custom primary colour (#rrggbb): header, button, labels, focus rings. Not set = Sepano navy. */
    primaryColor?: string;
    /** Custom accent colour (#rrggbb): selection, main action, button edge. Not set = Sepano green. */
    accentColor?: string;
}

export const pluginConfig: IPluginConfig = {
    lang: "fa",
    allowLanguageChange: false,
    position: "bottom-left",
    offset: [20, 20],
    size: 58,
    fontUrl: undefined,
    features: undefined,
    primaryColor: undefined,
    accentColor: undefined
};
