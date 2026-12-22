import runAccessibility from "@/views/menu/runAccessibility";
import { renderWidget } from "@/views/widget/widget";
import { userSettings, getSavedUserSettings } from '@/globals/userSettings';
import { IPluginConfig, pluginConfig } from "./globals/pluginConfig";
import { changeLanguage } from "./i18n/changeLanguage";
import { DEFAULT_LANGUAGE, resolveLanguage } from "./i18n/Languages";
import { openMenu, closeMenu } from "./views/menu/menu";
import reset from "./views/menu/reset";
import { hasAnyFeature, isFeatureEnabled, normalizeFeatures, pruneStates } from "./enum/Features";
import { observePageTone } from "./utils/pageTone";
import renderTools from "./views/menu/renderTools";
import { refreshTextColors } from "./views/menu/menu";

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
    pluginConfig.features = normalizeFeatures(pluginConfig.features);

    const saved = getSavedUserSettings();
    const siteLanguage = resolveLanguage(pluginConfig.lang) || DEFAULT_LANGUAGE;
    // A visitor's earlier choice only counts while the site lets visitors choose.
    userSettings.lang = (pluginConfig.allowLanguageChange && saved.lang) || siteLanguage;
    // Drop saved choices of features this site no longer offers.
    userSettings.states = pruneStates(saved.states || {});

    runAccessibility();

    if (hasAnyFeature()) {
        renderWidget();
    } else {
        console.warn("Sepano Accessibility: no features are enabled, so the widget is not shown.");
    }

    // Text colours differ on light and dark pages: follow the site's colour mode.
    if (isFeatureEnabled("text-color")) {
        observePageTone(() => {
            renderTools();
            refreshTextColors();
        });
    }

    return {
        changeLanguage,
        openMenu,
        closeMenu,
        reset
    };
}
