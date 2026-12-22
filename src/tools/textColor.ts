import { injectToolCSS } from "../utils/cssGenerator";
import { NOT_ICON_SELECTORS } from "../enum/Selectors";
import { getTextColor } from "../enum/TextColors";

/**
 * Recolour the page's text. Links keep their own colour so they stay
 * distinguishable from the surrounding text, and icon fonts are left alone.
 * So do buttons: they often have a dark fill, where a dark text colour is unreadable.
 */
export default function textColor(key?: unknown) {
    const color = getTextColor(key);

    injectToolCSS({
        id: "text-color",
        selector: "html",
        childrenSelector: [`${NOT_ICON_SELECTORS}:not(a[href], a[href] *, button, button *, [role="button"], [role="button"] *, input:is([type="submit"], [type="button"], [type="reset"]))`],
        styles: {
            'color': color?.value
        },
        enable: Boolean(color)
    });
}
