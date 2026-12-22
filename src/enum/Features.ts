import { pluginConfig } from "@/globals/pluginConfig";
import { ISettingsStates } from "@/types/ISettings";

/**
 * Every feature the widget can offer, by menu group. The keys are a public
 * contract (data-asw-features, init({ features })): never rename one.
 */
export const FEATURE_GROUPS = {
    content: [
        "font-size",
        "text-color",
        "highlight-title",
        "highlight-links",
        "readable-font",
        "letter-spacing",
        "line-height",
        "font-weight",
    ],
    colors: [
        "dark-contrast",
        "light-contrast",
        "high-contrast",
        "high-saturation",
        "low-saturation",
        "monochrome",
    ],
    tools: [
        "readable-guide",
        "stop-animations",
        "big-cursor",
    ],
} as const;

export const ALL_FEATURES: string[] = [
    ...FEATURE_GROUPS.content,
    ...FEATURE_GROUPS.colors,
    ...FEATURE_GROUPS.tools,
];

/**
 * Normalise the features option: an array or a comma/space separated string
 * of keys. Unknown keys are dropped. Not set (undefined, null, "") means all
 * features (undefined is returned).
 */
export function normalizeFeatures(input: unknown): string[] | undefined {
    if (input === undefined || input === null || input === "") {
        return undefined;
    }

    const keys = Array.isArray(input)
        ? input.map(String)
        : String(input).split(/[\s,]+/);

    const known = keys.map(key => key.trim().toLowerCase()).filter(key => ALL_FEATURES.includes(key));
    return Array.from(new Set(known));
}

export function isFeatureEnabled(key: string): boolean {
    const features = pluginConfig.features;
    return !features || features.includes(key);
}

export function hasAnyFeature(): boolean {
    return ALL_FEATURES.some(isFeatureEnabled);
}

/**
 * Keep only saved choices of features the site still offers, so a visitor is
 * never left with an effect they can no longer turn off.
 */
export function pruneStates(states: ISettingsStates): ISettingsStates {
    const result: ISettingsStates = {};

    for (const [key, value] of Object.entries(states)) {
        if (key === "fontSize") {
            if (isFeatureEnabled("font-size")) {
                result.fontSize = value as number;
            }
        } else if (key === "contrast") {
            if (typeof value === "string" && isFeatureEnabled(value)) {
                result.contrast = value;
            }
        } else if (ALL_FEATURES.includes(key) && isFeatureEnabled(key)) {
            result[key] = value;
        }
    }

    return result;
}
