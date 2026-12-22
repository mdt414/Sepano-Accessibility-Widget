import template from "./widget.html";
import css from "./widget.css";
import addStylesheet from "@/utils/addStylesheet";
import { toggleMenu } from "../menu/menu";
import translateWidget from "../menu/translateWidget";

import { pluginConfig } from "@/globals/pluginConfig";
import { colorVariables } from "@/utils/colors";

const DEFAULT_SIZE = 58;
const MIN_SIZE = 44;
const DEFAULT_OFFSET = 20;

export let $widget: HTMLElement;

export function renderWidget() {
    $widget = document.createElement("div");
    $widget.classList.add("asw-container");

    // Site colours: only set when given and readable, otherwise the Sepano colours in widget.css apply.
    const colors = colorVariables(pluginConfig.primaryColor, pluginConfig.accentColor);
    for (const [name, value] of Object.entries(colors)) {
        $widget.style.setProperty(name, value);
    }
    // Styles go in <head>: a <style> inside <div> fails W3C markup validation.
    addStylesheet({ id: "asw-widget-style", css });
    $widget.innerHTML = template;

    const $btn = $widget.querySelector<HTMLElement>(".asw-menu-btn")!;
    $btn.style.setProperty("--asw-size", `${getButtonSize()}px`);
    Object.assign($btn.style, getButtonStyle());

    $btn.addEventListener("click", (event) => {
        event.stopPropagation();
        toggleMenu();
    });

    translateWidget();

    document.body.appendChild($widget);

    return $widget;
}

function getButtonSize(): number {
    const size = Number(pluginConfig.size);
    if (!Number.isFinite(size) || size <= 0) {
        return DEFAULT_SIZE;
    }

    // At least 44px: WCAG 2.5.5 (AAA) target size.
    return Math.min(Math.max(size, MIN_SIZE), 200);
}

function toOffset(value: unknown): number {
    const number = Number(value);
    return Number.isFinite(number) ? number : DEFAULT_OFFSET;
}

function getButtonStyle(): Partial<CSSStyleDeclaration> {
    const position = pluginConfig.position || "bottom-left";
    const [rawX, rawY] = Array.isArray(pluginConfig.offset) ? pluginConfig.offset : [];
    const offsetX = toOffset(rawX);
    const offsetY = toOffset(rawY ?? rawX);
    const half = getButtonSize() / 2;

    const centerY = `calc(50% - ${half}px - ${offsetY}px)`;
    const centerX = `calc(50% - ${half}px - ${offsetX}px)`;

    switch (position) {
        case "bottom-right":
            return {
                bottom: `${offsetY}px`,
                right: `${offsetX}px`,
                left: "auto"
            };
        case "top-left":
            return {
                top: `${offsetY}px`,
                left: `${offsetX}px`,
                bottom: "auto"
            };
        case "top-right":
            return {
                top: `${offsetY}px`,
                right: `${offsetX}px`,
                left: "auto",
                bottom: "auto"
            };
        case "center-left":
            return {
                left: `${offsetX}px`,
                bottom: centerY
            };
        case "center-right":
            return {
                right: `${offsetX}px`,
                left: "auto",
                bottom: centerY
            };
        case "bottom-center":
            return {
                bottom: `${offsetY}px`,
                left: centerX
            };
        case "top-center":
            return {
                top: `${offsetY}px`,
                bottom: "auto",
                left: centerX
            };
        default: // "bottom-left"
            return {
                bottom: `${offsetY}px`,
                left: `${offsetX}px`
            };
    }
}
