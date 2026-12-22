import renderMenu, { renderSwatches, syncMenuState } from "./renderMenu";
import translateWidget from "./translateWidget";
import { $widget } from "../widget/widget";
import { userSettings } from "@/globals/userSettings";
import { DEFAULT_LANGUAGE, isRTL } from "@/i18n/Languages";
import { isCursivePage } from "@/i18n/pageLanguage";

/** The menu's container element; undefined until the menu is first opened. */
export let $menu: HTMLElement | undefined;

function getMenuButton(): HTMLElement | null | undefined {
    return $widget?.querySelector<HTMLElement>(".asw-menu-btn");
}

function getPanel(): HTMLElement | null | undefined {
    return $menu?.querySelector<HTMLElement>(".asw-menu");
}

export function isMenuOpen(): boolean {
    return Boolean($menu) && $menu!.style.display !== "none";
}

export function openMenu() {
    // No widget (no features offered): there is no menu to open.
    if (!$widget) {
        return;
    }

    if (!$menu) {
        $menu = renderMenu();
    }

    $menu.style.display = "";

    updateMenuLanguage();
    translateWidget();
    syncMenuState($menu);

    const $btn = getMenuButton();
    $btn?.setAttribute("aria-expanded", "true");
    $btn?.setAttribute("aria-controls", "asw-menu");

    // Move focus into the dialog so keyboard and screen reader users land in it.
    getPanel()?.focus();
}

export function closeMenu() {
    if (!$menu) {
        return;
    }

    $menu.style.display = "none";

    const $btn = getMenuButton();
    $btn?.setAttribute("aria-expanded", "false");
    $btn?.focus();
}

export function toggleMenu() {
    if (isMenuOpen()) {
        closeMenu();
    } else {
        openMenu();
    }
}

/** Bring the menu's buttons and labels in line with userSettings. */
export function refreshMenu() {
    if ($menu) {
        syncMenuState($menu);
    }
}

/** Redraw the text colour swatches for the page's current tone (light or dark). */
export function refreshTextColors() {
    if (!$menu) {
        return;
    }

    renderSwatches($menu);
    translateWidget();
    syncMenuState($menu);
}

/** Apply the current UI language to the menu: direction, lang and language-dependent options. */
export function updateMenuLanguage() {
    const $panel = getPanel();
    if (!$panel) {
        return;
    }

    const lang = userSettings.lang || DEFAULT_LANGUAGE;
    $panel.setAttribute("dir", isRTL(lang) ? "rtl" : "ltr");
    $panel.setAttribute("lang", lang);

    const $lang = $panel.querySelector<HTMLSelectElement>("#asw-language");
    if ($lang) {
        $lang.value = lang;
    }

    // The dyslexia font has no Persian/Arabic glyphs, so it is not offered on those pages.
    const $readableFont = $panel.querySelector<HTMLElement>('.asw-btn[data-key="readable-font"]');
    if ($readableFont) {
        $readableFont.hidden = isCursivePage();

        // Hide a group, and then a card, left with nothing to press.
        const $items = $readableFont.closest<HTMLElement>(".asw-items");
        if ($items) {
            $items.hidden = !$items.querySelector(".asw-btn:not([hidden])");
        }
        const $card = $readableFont.closest<HTMLElement>(".asw-card");
        if ($card) {
            $card.hidden = !Array.from($card.querySelectorAll<HTMLElement>("button, select"))
                .some($el => !$el.closest("[hidden]"));
        }
    }
}
