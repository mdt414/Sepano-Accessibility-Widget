// types/global.d.ts

import type { ISepanoPlugin } from "../src/sepano";

declare global {
  interface Window {
    /** Public API of the widget, set once it has started. */
    SepanoPlugin?: ISepanoPlugin;
    /** Set while the widget starts, so a second copy of the script does not add another widget. */
    __asw__starting?: Promise<ISepanoPlugin>;
  }
}

export {};
