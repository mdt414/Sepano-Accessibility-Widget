# Sepano Accessibility Widget: draft accessibility conformance report

Revision 1.0, 22 December 2026. **Self-assessment by Sepano, not an independent evaluation or a certificate.**

| Revision | Date | Change |
|---|---|---|
| 1.0 | 2026-12-22 | First draft, before an independent audit |

## Contents

1. [Scope](#scope)
2. [Summary](#summary)
3. [Problems found in v3.1.0](#problems-found-in-v310)
4. [Open points](#open-points)
5. [Not tested](#not-tested)
6. [Level A](#level-a)
7. [Level AA](#level-aa)
8. [Level AAA](#level-aaa)
9. [Repeating the checks](#repeating-the-checks)

## Scope

- **Product:** the widget's button, menu and reading tools, on two demo pages (Persian and English) with default settings. A site that uses the widget needs its own evaluation.
- **Standard:** WCAG 2.2, all 86 success criteria.
- **Builds:** v3.1.0, and v3.1.1, which fixes the problems found. The tables below describe v3.1.1.
- **Tools:** axe-core 4.14.1 and our own scripts in Google Chrome 159 on macOS.

| Build | SHA-256 of `sepano-accessibility.umd.js` | Checks passed |
|---|---|---|
| v3.1.0 | `d91b1ceafe4a1948e6a7f676afcb45eeeea99c38623717bdff5657ce8692e9cb` | 95 of 121 |
| v3.1.1 | `e0a56e00ddb8dbd9dcfe5bea6531e8bb5c224f622b23abcd77a66e8303d87db0` | 121 of 121 |

One problem can fail several checks: the text colour problem alone accounts for 15 of the 26 failures.

## Summary

| Level | Criteria | Supports (tested) | Supports (code review) | Needs human test | Not applicable |
|---|---|---|---|---|---|
| A | 31 | 7 | 10 | 0 | 14 |
| AA | 24 | 9 | 4 | 3 | 8 |
| AAA | 31 | 5 | 7 | 3 | 16 |

"Supports (tested)" means a script checked it. "Supports (code review)" means we read the code and saw no problem.

## Problems found in v3.1.0

All are fixed in v3.1.1.

| Problem | Criteria |
|---|---|
| The reading guide could be moved only with a pointer, and did not appear until the pointer moved | 2.1.1 (A), 2.1.3 (AAA) |
| On touch, the reading guide moved only by dragging | 2.5.7 (AA) |
| With a menu in another language than the page, the button's name had no language | 3.1.2 (AA) |
| "Text color" also recoloured buttons: dark text on a dark button, down to 1.4:1 | 1.4.3 (AA), 1.4.6 (AAA) |
| The focus ring was partly clipped on three buttons | 2.4.13 (AAA) |
| Labels were cut off when only the text was enlarged to 200% | Advisory (browser zoom works) |
| In Windows high-contrast mode, swatches and the selected mark disappeared, and icons were dark on black | Advisory |

**A limit of axe-core:** its contrast rules skipped many Persian strings, including most menu labels, without reporting them. We therefore measured the contrast of every visible text separately.

## Open points

1. "Text color" can still make text unreadable on dark sections of a light host page, such as a dark footer. Buttons and links are left alone.
2. The floating button can cover a focused element of the host page in its corner. The site chooses the position.
3. "Reset settings" gives screen reader users no message when the font size did not change.

## Not tested

- Screen readers: NVDA, JAWS, VoiceOver and TalkBack, in Persian or English.
- People with disabilities using the widget.
- Firefox, Safari, real phones, and a real Windows high-contrast session (it was simulated in Chrome).
- Custom colours, other button positions and the optional language list.

## Level A

| Criterion | Result | Remarks |
|---|---|---|
| 1.1.1 Non-text Content | Supports (tested) | Icons are hidden from assistive technology; icon-only buttons have names |
| 1.2.1 Audio-only and Video-only | Not applicable |  |
| 1.2.2 Captions (Prerecorded) | Not applicable |  |
| 1.2.3 Audio Description or Media Alternative | Not applicable |  |
| 1.3.1 Info and Relationships | Supports (tested) | Dialog, headings and labelled groups; axe |
| 1.3.2 Meaningful Sequence | Supports (code review) |  |
| 1.3.3 Sensory Characteristics | Supports (code review) |  |
| 1.4.1 Use of Color | Supports (code review) | Selected options also have a tick; colour swatches have names |
| 1.4.2 Audio Control | Not applicable |  |
| 2.1.1 Keyboard | Supports (tested) | v3.1.0 fails: the reading guide needs a pointer. Fixed |
| 2.1.2 No Keyboard Trap | Supports (tested) | Escape closes the dialog and returns focus |
| 2.1.4 Character Key Shortcuts | Supports (code review) | No single-character shortcuts |
| 2.2.1 Timing Adjustable | Not applicable |  |
| 2.2.2 Pause, Stop, Hide | Not applicable | The widget has no moving content |
| 2.3.1 Three Flashes | Supports (code review) | No flashing |
| 2.4.1 Bypass Blocks | Not applicable | Host page |
| 2.4.2 Page Titled | Not applicable | Host page |
| 2.4.3 Focus Order | Supports (tested) |  |
| 2.4.4 Link Purpose (In Context) | Not applicable | No links |
| 2.5.1 Pointer Gestures | Supports (code review) |  |
| 2.5.2 Pointer Cancellation | Supports (code review) | Buttons act on click. The reading guide moves on pointer-down, but moves again freely |
| 2.5.3 Label in Name | Supports (code review) |  |
| 2.5.4 Motion Actuation | Not applicable |  |
| 3.1.1 Language of Page | Not applicable | Host page |
| 3.2.1 On Focus | Supports (code review) |  |
| 3.2.2 On Input | Supports (code review) |  |
| 3.2.6 Consistent Help | Not applicable | Host page |
| 3.3.1 Error Identification | Not applicable | No input that can be wrong |
| 3.3.2 Labels or Instructions | Supports (tested) |  |
| 3.3.7 Redundant Entry | Not applicable |  |
| 4.1.2 Name, Role, Value | Supports (tested) | axe; pressed state checked for every option |

## Level AA

| Criterion | Result | Remarks |
|---|---|---|
| 1.2.4 Captions (Live) | Not applicable |  |
| 1.2.5 Audio Description | Not applicable |  |
| 1.3.4 Orientation | Supports (code review) |  |
| 1.3.5 Identify Input Purpose | Not applicable |  |
| 1.4.3 Contrast (Minimum) | Supports (tested) | Every visible text measured. See open point 1 |
| 1.4.4 Resize Text | Supports (tested) | Reflow at 400% zoom. v3.1.0 cuts labels at text-only 200%. Fixed |
| 1.4.5 Images of Text | Not applicable |  |
| 1.4.10 Reflow | Supports (tested) | 320 px wide, and 256 px high |
| 1.4.11 Non-text Contrast | Needs human test | Focus rings and tick are high contrast; the thin tile border is faint, but the label identifies the button |
| 1.4.12 Text Spacing | Supports (tested) |  |
| 1.4.13 Content on Hover or Focus | Supports (code review) | Only the browser's own title tooltips |
| 2.4.5 Multiple Ways | Not applicable | Host page |
| 2.4.6 Headings and Labels | Needs human test | Wording to be judged by people |
| 2.4.7 Focus Visible | Supports (tested) |  |
| 2.4.11 Focus Not Obscured (Minimum) | Supports (tested) | In the menu. See open point 2 |
| 2.5.7 Dragging Movements | Supports (tested) | v3.1.0 fails on touch: the reading guide needs dragging. Fixed with a tap |
| 2.5.8 Target Size (Minimum) | Supports (tested) |  |
| 3.1.2 Language of Parts | Supports (tested) | v3.1.0 fails when menu and page languages differ. Fixed |
| 3.2.3 Consistent Navigation | Supports (code review) |  |
| 3.2.4 Consistent Identification | Supports (code review) |  |
| 3.3.3 Error Suggestion | Not applicable |  |
| 3.3.4 Error Prevention | Not applicable |  |
| 3.3.8 Accessible Authentication (Minimum) | Not applicable |  |
| 4.1.3 Status Messages | Needs human test | Font size is announced. See open point 3 |

## Level AAA

| Criterion | Result | Remarks |
|---|---|---|
| 1.2.6 Sign Language | Not applicable |  |
| 1.2.7 Extended Audio Description | Not applicable |  |
| 1.2.8 Media Alternative | Not applicable |  |
| 1.2.9 Audio-only (Live) | Not applicable |  |
| 1.3.6 Identify Purpose | Needs human test |  |
| 1.4.6 Contrast (Enhanced) | Supports (tested) | Every visible text measured at 7:1. See open point 1 |
| 1.4.7 Low or No Background Audio | Not applicable |  |
| 1.4.8 Visual Presentation | Not applicable | No blocks of text |
| 1.4.9 Images of Text (No Exception) | Not applicable |  |
| 2.1.3 Keyboard (No Exception) | Supports (tested) | v3.1.0 fails (reading guide). Fixed |
| 2.2.3 No Timing | Supports (code review) |  |
| 2.2.4 Interruptions | Supports (code review) |  |
| 2.2.5 Re-authenticating | Not applicable |  |
| 2.2.6 Timeouts | Not applicable |  |
| 2.3.2 Three Flashes (AAA) | Supports (code review) |  |
| 2.3.3 Animation from Interactions | Supports (code review) | The system's reduced-motion setting is respected |
| 2.4.8 Location | Not applicable | Host page |
| 2.4.9 Link Purpose (Link Only) | Not applicable |  |
| 2.4.10 Section Headings | Supports (code review) |  |
| 2.4.12 Focus Not Obscured (Enhanced) | Supports (tested) | In the menu. See open point 2 |
| 2.4.13 Focus Appearance | Supports (tested) | v3.1.0: ring partly clipped on three buttons. Fixed. Ring contrast still to be confirmed by a person |
| 2.5.5 Target Size (Enhanced) | Supports (tested) | At least 44 by 44 px |
| 2.5.6 Concurrent Input Mechanisms | Supports (code review) |  |
| 3.1.3 Unusual Words | Needs human test | For example «اشباع رنگ» (saturation) |
| 3.1.4 Abbreviations | Not applicable |  |
| 3.1.5 Reading Level | Needs human test |  |
| 3.1.6 Pronunciation | Not applicable |  |
| 3.2.5 Change on Request | Supports (code review) |  |
| 3.3.5 Help | Not applicable |  |
| 3.3.6 Error Prevention (All) | Not applicable |  |
| 3.3.9 Accessible Authentication (Enhanced) | Not applicable |  |

## Repeating the checks

In the `audit` folder, with Google Chrome installed:

```
npm ci
npm run audit
node run-checks.mjs baseline-3.1.0/sepano-accessibility.umd.js 3.1.0
```

The first run tests v3.1.1, the second v3.1.0. Results are written to `results-3.1.1.json` and `results-3.1.0.json`, and screenshots to `shots`.
