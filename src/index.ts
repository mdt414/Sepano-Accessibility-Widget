import sepano, { ISepanoPlugin } from "./sepano";
import { IPluginConfig } from "./globals/pluginConfig";
import { loadLanguages } from "./i18n/Languages";
import observeHTMLLang from "./utils/observeHTMLLang";

export type { ISepanoPlugin, IPluginConfig };

export type InitOptions = Partial<IPluginConfig>;

function domReady(): Promise<void> {
    if (document.readyState !== "loading") {
        return Promise.resolve();
    }

    return new Promise(resolve =>
        document.addEventListener("DOMContentLoaded", () => resolve(), { once: true })
    );
}

async function start(options: InitOptions): Promise<ISepanoPlugin> {
    await domReady();
    await loadLanguages();

    const plugin = sepano(options);

    window.SepanoPlugin = plugin;

    observeHTMLLang();

    return plugin;
}

/**
 * Add the accessibility widget to the page. Safe to call more than once and
 * during server-side rendering (it does nothing without a DOM).
 */
export function init(options: InitOptions = {}): Promise<ISepanoPlugin | undefined> {
    if (typeof window === "undefined" || typeof document === "undefined") {
        return Promise.resolve(undefined);
    }

    // Shared across copies of the script, so a page that includes it twice gets one widget.
    if (!window.__asw__starting) {
        window.__asw__starting = start(options);
    }

    return window.__asw__starting;
}

export default init;
