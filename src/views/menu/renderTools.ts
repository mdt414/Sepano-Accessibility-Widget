import { userSettings } from '@/globals/userSettings';

import stopAnimations from "@/tools/stopAnimations";
import readableFont from "@/tools/readableFont";
import bigCursor from "@/tools/bigCursor";
import highlightTitle from "@/tools/highlightTitle";
import readingGuide from "@/tools/readingGuide";
import highlightLinks from "@/tools/highlightLinks";
import adjustLetterSpacing from "@/tools/adjustLetterSpacing";
import adjustLineHeight from "@/tools/adjustLineHeight";
import adjustFontWeight from "@/tools/adjustFontWeight";
import textColor from "@/tools/textColor";

export default function renderTools() {
    const states = userSettings.states;
    const isOn = (key: string) => Boolean(states[key]);

    highlightTitle(isOn('highlight-title'));
    highlightLinks(isOn('highlight-links'));

    adjustLetterSpacing(isOn('letter-spacing'));
    adjustLineHeight(isOn('line-height'));
    adjustFontWeight(isOn('font-weight'));
    textColor(states['text-color']);

    readableFont(isOn('readable-font'));

    readingGuide(isOn('readable-guide'));
    stopAnimations(isOn('stop-animations'));
    bigCursor(isOn('big-cursor'));
}
