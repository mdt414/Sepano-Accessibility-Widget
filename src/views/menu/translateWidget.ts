import { t } from "../../i18n/translate";
import { $widget } from "@/views/widget/widget";
import { userSettings } from "@/globals/userSettings";
import { DEFAULT_LANGUAGE } from "@/i18n/Languages";

const TRANSLATED_ATTRIBUTES = ["title", "aria-label"];

/**
 * Translate a piece of text. The English original is kept in a data attribute
 * the first time, so later language changes always translate from English.
 */
function translate(el: Element, storeAs: string, current: string): string {
    let key = el.getAttribute(storeAs);

    if (!key) {
        key = current.trim();
        if (!key) {
            return current;
        }
        el.setAttribute(storeAs, key);
    }

    return t(key);
}

export default function translateWidget(): void {
    if (!$widget) {
        return;
    }

    // The menu may be in another language than the page: tell screen readers (WCAG 3.1.2).
    $widget.querySelector(".asw-menu-btn")?.setAttribute("lang", userSettings.lang || DEFAULT_LANGUAGE);

    $widget.querySelectorAll(".asw-card-title, .asw-translate").forEach((el) => {
        el.textContent = translate(el, "data-asw-i18n", el.textContent || "");
    });

    TRANSLATED_ATTRIBUTES.forEach(attr => {
        $widget.querySelectorAll(`[${attr}]`).forEach((el) => {
            el.setAttribute(attr, translate(el, `data-asw-i18n-${attr}`, el.getAttribute(attr) || ""));
        });
    });
}
