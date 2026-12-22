import { injectToolCSS } from "../utils/cssGenerator";
import { HEADER_SELECTORS } from "../enum/Selectors";
import IToolConfig from "../types/IToolConfig";

export const highlightTitleConfig: IToolConfig = {
    id: "highlight-title",
    selector: `html`,
    childrenSelector: HEADER_SELECTORS,
    styles: {
        // Sepano green ring around a deep navy ring: visible on light and dark pages.
        'outline': '3px solid #3FCF8A',
        'outline-offset': '2px',
        'box-shadow': '0 0 0 2px #0B1B28'
    }
}

export default function highlightTitle(enable=false) {
    injectToolCSS({
        ...highlightTitleConfig,
        enable
    })
}