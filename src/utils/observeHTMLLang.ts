import renderTools from "@/views/menu/renderTools";
import { updateMenuLanguage } from "@/views/menu/menu";

/**
 * Watch <html lang>. Some tools depend on the page's script (Persian, Arabic...),
 * so they are refreshed when it changes. The menu language is set by the site
 * (the lang option), not by the page, so it does not change here.
 */
export default function observeHTMLLang() {
    const observer = new MutationObserver((mutations) => {
        if (!mutations.some(mutation => mutation.attributeName === "lang")) {
            return;
        }

        renderTools();
        updateMenuLanguage();
    });

    observer.observe(document.documentElement, { attributes: true, attributeFilter: ["lang"] });
}
