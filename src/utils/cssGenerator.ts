import IToolConfig from "../types/IToolConfig";
import addStylesheet from "./addStylesheet";

const browserPrefixes = ['-webkit-', ''];
const propertiesNeedPrefix = ["filter"];

/** Appended to tool selectors so page tools never restyle the widget itself. */
export const WIDGET_EXCLUSION = ":not(.asw-container, .asw-container *)";

export function generateCSS(styles?: Record<string, unknown>): string {
    let css = "";

    if (styles) {
        for (const key in styles) {
            const prefixes = propertiesNeedPrefix.includes(key) ? browserPrefixes : [""];
            prefixes.forEach((prefix: string) => {
                css += `${prefix}${key}:${styles[key]} !important;`;
            });
        }
    }

    return css;
}

export interface IWrapCSSToSelectorArgs {
    selector: string,
    childrenSelector?: string[],
    css: string,
    excludeWidget?: boolean
}

export function wrapCSSToSelector({
    selector,
    childrenSelector = [""],
    css,
    excludeWidget = true
}: IWrapCSSToSelectorArgs): string {
    return childrenSelector
        .map(childSelector => {
            const target = childSelector
                ? `${selector} ${childSelector}${excludeWidget ? WIDGET_EXCLUSION : ""}`
                : selector;

            return `${target}{${css}}`;
        })
        .join("");
}

export function generateCSSFromConfig(config: IToolConfig): string {
    let output = "";

    if (config) {
        output += generateCSS(config.styles);

        if (output.length && config.selector) {
            output = wrapCSSToSelector({
                selector: config.selector,
                childrenSelector: config.childrenSelector,
                css: output,
                excludeWidget: config.excludeWidget
            });
        }

        output += config.css ?? "";
    }

    return output;
}

export function injectToolCSS(config: IToolConfig) {
    const {
        id = "",
        enable = false
    } = config;

    const toolId = `asw-${id}`;

    if (enable) {
        addStylesheet({
            css: generateCSSFromConfig(config),
            id: toolId
        });
    } else {
        document.getElementById(toolId)?.remove();
    }

    document.documentElement.classList.toggle(toolId, enable);
}
