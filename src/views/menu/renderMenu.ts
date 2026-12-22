import template from "./menu.html";
import css from "./menu.css";
import addStylesheet from "@/utils/addStylesheet";

import FilterButtons from "./FilterButtons";
import ContentButtons from "./ContentButtons";
import ToolButtons from "../../enum/TOOL_PRESETS";

import renderButtons from "./renderButtons";
import adjustFontSize from "../../tools/adjustFontSize";
import renderTools from "./renderTools";
import reset from "./reset";

import { DEFAULT_LANGUAGE, ILanguage, LANGUAGES } from "../../i18n/Languages";

import enableContrast from "@/tools/enableContrast";
import { DARK_PAGE_TEXT_COLORS, TEXT_COLOR_FILTERS, currentTextColors } from "@/enum/TextColors";
import { isFeatureEnabled } from "@/enum/Features";
import { IMenuButton } from "./renderButtons";
import { pluginConfig } from "@/globals/pluginConfig";
import { userSettings, saveUserSettings } from "@/globals/userSettings";
import { changeLanguage } from "@/i18n/changeLanguage";
import { closeMenu } from "./menu";
import { $widget } from "../widget/widget";

const FONT_SIZE_STEP = 0.1;
const FONT_SIZE_MIN = 0.5;
const FONT_SIZE_MAX = 2;

const TEXT_COLOR_KEY = "text-color";

const CHECK_ICON = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" aria-hidden="true"><path d="M9 16.17 4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41L9 16.17Z"/></svg>';

const FOCUSABLE = 'button, select, input, textarea, [href], [tabindex]:not([tabindex="-1"])';

export function formatFontSize(fontSize: number): string {
    return `${Math.round(fontSize * 100)}%`;
}

/** Update selected buttons, aria-pressed and the font size label from userSettings. */
export function syncMenuState($root: HTMLElement) {
    const states = userSettings.states;

    const $amount = $root.querySelector(".asw-amount");
    if ($amount) {
        $amount.textContent = formatFontSize(Number(states.fontSize) || 1);
    }

    $root.querySelectorAll<HTMLElement>(".asw-btn").forEach($btn => {
        const key = $btn.dataset.key || "";
        const selected = $btn.classList.contains("asw-filter")
            ? states.contrast === key
            : Boolean(states[key]);

        $btn.classList.toggle("asw-selected", selected);
        $btn.setAttribute("aria-pressed", String(selected));
    });

    $root.querySelectorAll<HTMLElement>(".asw-swatch").forEach($swatch => {
        const selected = states[TEXT_COLOR_KEY] === $swatch.dataset.color;

        $swatch.classList.toggle("asw-selected", selected);
        $swatch.setAttribute("aria-pressed", String(selected));
    });
}

/** Draw the text colour swatches for the page's current tone (light or dark). */
export function renderSwatches($root: ParentNode) {
    const $swatches = $root.querySelector<HTMLElement>(".asw-swatches");
    if (!$swatches) {
        return;
    }

    const colors = currentTextColors();
    // Light swatches need a dark ring and a dark check to stand out on the white card.
    const tone = colors === DARK_PAGE_TEXT_COLORS ? ' data-tone="light"' : "";

    $swatches.innerHTML = colors
        .map(color => `<button type="button" class="asw-swatch" data-color="${color.key}"${tone} title="${color.label}" aria-label="${color.label}" aria-pressed="false" style="--asw-swatch:${color.value}">${CHECK_ICON}</button>`)
        .join("");
}

/** Only the buttons of features the site offers. */
function enabledButtons(buttons: IMenuButton[]): IMenuButton[] {
    return buttons.filter(button => isFeatureEnabled(button.key));
}

/** Fill a group of buttons, or remove the group when none of its features is offered. */
function fillItems($menu: HTMLElement, selector: string, buttons: IMenuButton[], btnClass?: string) {
    const $items = $menu.querySelector<HTMLElement>(selector)!;
    const enabled = enabledButtons(buttons);

    if (enabled.length) {
        $items.innerHTML = renderButtons(enabled, btnClass);
    } else {
        $items.remove();
    }
}

/** Remove cards left with no controls, so the menu shows no empty headings. */
function removeEmptyCards($menu: HTMLElement) {
    $menu.querySelectorAll<HTMLElement>(".asw-card").forEach($card => {
        if (!$card.querySelector("button, select")) {
            $card.remove();
        }
    });
}

function trapFocus(event: KeyboardEvent, $panel: HTMLElement) {
    const focusables = Array.from($panel.querySelectorAll<HTMLElement>(FOCUSABLE))
        .filter(el => !el.hasAttribute("disabled") && !el.hidden && el.getClientRects().length > 0);

    if (!focusables.length) {
        return;
    }

    const first = focusables[0];
    const last = focusables[focusables.length - 1];
    const active = document.activeElement;

    if (event.shiftKey && (active === first || active === $panel)) {
        event.preventDefault();
        last.focus();
    } else if (!event.shiftKey && active === last) {
        event.preventDefault();
        first.focus();
    }
}

export default function renderMenu(): HTMLElement {
    const $container: HTMLElement = document.createElement("div");
    // Styles go in <head>: a <style> inside <div> fails W3C markup validation.
    addStylesheet({ id: "asw-menu-style", css });
    $container.innerHTML = template;

    const $menu = $container.querySelector<HTMLElement>(".asw-menu")!;
    if (pluginConfig.position?.includes("right")) {
        $menu.style.right = '0px';
        $menu.style.left = 'auto';
    }

    // *** Only the features the site offers ***
    fillItems($menu, ".asw-items.content", ContentButtons);
    fillItems($menu, ".asw-items.tools", ToolButtons, 'asw-tools');
    fillItems($menu, ".asw-items.contrast", FilterButtons, 'asw-filter');

    if (!isFeatureEnabled("font-size")) {
        $menu.querySelector(".asw-adjust-font:not(.asw-text-color)")?.remove();
    }

    if (isFeatureEnabled(TEXT_COLOR_KEY)) {
        renderSwatches($menu);
    } else {
        $menu.querySelector(".asw-text-color")?.remove();
    }

    // *** Language: only offered when the site allows visitors to switch ***
    const $lang = $menu.querySelector<HTMLSelectElement>("#asw-language")!;
    if (pluginConfig.allowLanguageChange) {
        $lang.innerHTML = LANGUAGES
            // lang lets screen readers pronounce each language name in its own language (WCAG 3.1.2).
            .map((lang: ILanguage) => `<option value="${lang.code}" lang="${lang.code}">${lang.label}</option>`)
            .join('');
        $lang.value = userSettings.lang || DEFAULT_LANGUAGE;
        $lang.addEventListener("change", () => {
            changeLanguage($lang.value);
        });
    } else {
        $lang.closest(".asw-card")?.remove();
    }

    // The footer's reset button is not a feature: count only real controls.
    const $footer = $menu.querySelector(".asw-menu-reset-footer-btn")?.closest<HTMLElement>(".asw-card");
    $footer?.remove();
    removeEmptyCards($menu);
    if ($footer) {
        $menu.querySelector(".asw-menu-content")!.appendChild($footer);
    }

    // *** Close / reset ***
    $container.querySelectorAll('.asw-menu-close, .asw-overlay').forEach((el) =>
        el.addEventListener('click', () => closeMenu())
    );

    $container.querySelectorAll('.asw-menu-reset').forEach((el) =>
        el.addEventListener('click', reset)
    );

    // *** Keyboard: Escape closes, Tab stays inside the dialog ***
    $menu.addEventListener("keydown", (event: KeyboardEvent) => {
        if (event.key === "Escape") {
            event.preventDefault();
            closeMenu();
        } else if (event.key === "Tab") {
            trapFocus(event, $menu);
        }
    });

    // *** Font size ***
    $menu.querySelectorAll<HTMLElement>(".asw-plus, .asw-minus").forEach((el) => {
        el.addEventListener("click", () => {
            let fontSize = Number(userSettings.states.fontSize) || 1;
            fontSize += el.classList.contains('asw-minus') ? -FONT_SIZE_STEP : FONT_SIZE_STEP;
            fontSize = Math.min(Math.max(fontSize, FONT_SIZE_MIN), FONT_SIZE_MAX);
            fontSize = Number(fontSize.toFixed(2));

            userSettings.states.fontSize = fontSize;
            adjustFontSize(fontSize);
            syncMenuState($container);

            saveUserSettings();
        });
    });

    // *** Text colour: one at a time; pressing the chosen one again turns it off ***
    // Delegated: the swatches are redrawn when the page switches between light and dark.
    $menu.querySelector(".asw-swatches")?.addEventListener("click", (event) => {
        const el = (event.target as Element).closest<HTMLElement>(".asw-swatch");
        if (!el) {
            return;
        }

        const color = el.dataset.color || "";
        const isSelected = userSettings.states[TEXT_COLOR_KEY] !== color;

        userSettings.states[TEXT_COLOR_KEY] = isSelected ? color : false;

        // A text colour on top of dark contrast could be dark on black: turn that filter off.
        const contrast = userSettings.states.contrast;
        if (isSelected && contrast && TEXT_COLOR_FILTERS.includes(contrast)) {
            userSettings.states.contrast = false;
            enableContrast(false);
        }

        renderTools();
        syncMenuState($container);
        saveUserSettings();
    });

    // *** Toggle buttons ***
    $menu.querySelectorAll<HTMLElement>(".asw-btn").forEach((el) => {
        el.addEventListener("click", () => {
            const key = el.dataset.key || "";
            const isSelected = !el.classList.contains("asw-selected");

            if (el.classList.contains("asw-filter")) {
                // Only one color filter can be active at a time.
                userSettings.states.contrast = isSelected ? key : false;
                enableContrast(userSettings.states.contrast);

                // Dark and light contrast set their own text colour: drop the chosen one.
                if (isSelected && TEXT_COLOR_FILTERS.includes(key) && userSettings.states[TEXT_COLOR_KEY]) {
                    userSettings.states[TEXT_COLOR_KEY] = false;
                    renderTools();
                }
            } else {
                userSettings.states[key] = isSelected;
                renderTools();
            }

            syncMenuState($container);
            saveUserSettings();
        });
    });

    syncMenuState($container);

    $widget.appendChild($container);

    return $container;
}
