import { getStorageData, saveStorageData } from "@/storage";
import { ISettings } from "@/types/ISettings";
import { resolveLanguage } from "@/i18n/Languages";

export const userSettings: ISettings = {
    lang: undefined,
    states: {}
};

export const STORAGE_KEY = "asw-user-settings";

export function saveUserSettings() {
    saveStorageData(STORAGE_KEY, userSettings);
}

/** Read saved settings, keeping only the fields we know and their expected types. */
export function getSavedUserSettings(): Partial<ISettings> {
    const saved = getStorageData(STORAGE_KEY);
    const result: Partial<ISettings> = {};

    if (!saved || typeof saved !== "object") {
        return result;
    }

    const lang = resolveLanguage(typeof saved.lang === "string" ? saved.lang : undefined);
    if (lang) {
        result.lang = lang;
    }

    if (saved.states && typeof saved.states === "object" && !Array.isArray(saved.states)) {
        result.states = { ...saved.states };
    }

    return result;
}
