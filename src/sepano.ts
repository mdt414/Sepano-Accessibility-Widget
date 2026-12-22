import runAccessibility from "@/views/menu/runAccessibility";
import { renderWidget } from "@/views/widget/widget";
import { userSettings, getSavedUserSettings } from '@/globals/userSettings';
import { IPluginConfig, pluginConfig } from "./globals/pluginConfig";
import { changeLanguage } from "./i18n/changeLanguage";
import { DEFAULT_LANGUAGE, resolveLanguage } from "./i18n/Languages";
import { openMenu, closeMenu } from "./views/menu/menu";
import reset from "./views/menu/reset";

/** Public API, available as window.SepanoPlugin once the widget has started. */
export interface ISepanoPlugin {
    changeLanguage(lang: string): void;
    openMenu(): void;
    closeMenu(): void;
    reset(): void;
}

/** Start the widget. The DOM must be ready and the languages loaded. */
export default function sepano(options: Partial<IPluginConfig> = {}): ISepanoPlugin {
    // Skip empty values so they do not overwrite the defaults.
    const defined = Object.fromEntries(
        Object.entries(options).filter(([, value]) => value !== undefined && value !== null && value !== "")
    );
    Object.assign(pluginConfig, defined);

    const saved = getSavedUserSettings();
    const siteLanguage = resolveLanguage(pluginConfig.lang) || DEFAULT_LANGUAGE;
    // A visitor's earlier choice only counts while the site lets visitors choose.
    userSettings.lang = (pluginConfig.allowLanguageChange && saved.lang) || siteLanguage;
    userSettings.states = saved.states || {};

    runAccessibility();
    renderWidget();

    return {
        changeLanguage,
        openMenu,
        closeMenu,
        reset
    };
}
