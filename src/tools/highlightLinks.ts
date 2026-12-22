import { injectToolCSS } from "../utils/cssGenerator";
import { LINKS_SELECTORS } from "../enum/Selectors";
import IToolConfig from "../types/IToolConfig";

export const highlightLinksConfig: IToolConfig = {
    id: "highlight-links",
    selector: `html`,
    childrenSelector: LINKS_SELECTORS,
    styles: {
        // Sepano green ring around a deep navy ring: visible on light and dark pages.
        'outline': '3px solid #3FCF8A',
        'outline-offset': '2px',
        'box-shadow': '0 0 0 2px #0B1B28'
    }
}

export default function highlightLinks(enable=false) {
    injectToolCSS({
        ...highlightLinksConfig,
        enable
    })
}