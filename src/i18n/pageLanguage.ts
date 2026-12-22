import { isCursiveScript } from "./Languages";
import { userSettings } from "@/globals/userSettings";

/** The language the page content is written in (not the widget's menu language). */
export function getPageLanguage(): string {
    return document.documentElement?.lang || "";
}

/**
 * True when the page is written in a joined script (Persian, Arabic, Urdu...).
 * Uses <html lang>, or the menu language when the page does not declare one.
 */
export function isCursivePage(): boolean {
    return isCursiveScript(getPageLanguage() || userSettings.lang);
}
