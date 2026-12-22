import {
    saveUserSettings,
    userSettings
} from "@/globals/userSettings";
import { DEFAULT_LANGUAGE, resolveLanguage } from "./Languages";
import translateWidget from "@/views/menu/translateWidget";
import { updateMenuLanguage } from "@/views/menu/menu";

export function changeLanguage(newLang?: string | null) {
    const lang = resolveLanguage(newLang) || DEFAULT_LANGUAGE;

    if (userSettings.lang === lang) {
        return;
    }

    userSettings.lang = lang;

    translateWidget();
    updateMenuLanguage();
    saveUserSettings();
}
