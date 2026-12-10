# v10 QA

Date: 2026-12-10. Local server: `python3 -m http.server 8765 --bind 127.0.0.1` in the repo root.
Browser: Playwright Chromium, `chromium.launch()` with no options, deviceScaleFactor 1.
Viewports: 1440x900 (desktop), 768x1024 (tablet), 390x844 (mobile, isMobile + touch).

## Results

| Check | Result |
| --- | --- |
| Console and page errors (desktop, tablet, mobile, reduced motion, portable build) | 0 |
| External requests at runtime | 0 (index.html and `Tododay redesign v10.html` opened from file://) |
| Lenis | on at 1440 (fine pointer); off on mobile and under reduced motion |
| Story pin, desktop | start 1323, end 5463 |
| Manifest staircase pin, desktop | start 6427, end 9127; 7 slabs land in order, nav tone is dark during the pin |
| Mobile overflow-x | 0 |

### Phone x across the story pin (desktop 1440)

| Pin progress | Phone x | Active step | Page background |
| --- | --- | --- | --- |
| 0 | 888 | 1 | rgb(248,211,202) |
| .14 | 519 (moving) | 1 → 2 | rgb(238,224,216) |
| .20 | 244 | 2 | rgb(228,236,229) |
| .32 | 642 (moving) | 2 → 3 | rgb(228,231,233) |
| .40 | 888 | 3 | rgb(228,227,237) |
| .50 | 462 (moving) | 4 | rgb(236,229,224) |
| .60 | 244 | 4 | rgb(242,231,213) |
| .75 | 888 | 5 | rgb(218,231,237) |
| .95 | 712 (exit) | — | rgb(218,231,237) |

Mobile (no pin): the phone alternates between x 72 and 6–12 as each step card arrives, and the mode follows the step.

### Interactions (t2)

- Hero CTA hover: background goes darker, the button lifts 2px and the second arrow slides in. The secondary button hover works too.
- Nav:
  - Hover moves the indicator (opacity .7, width 126px).
  - Scrolling past the hero switches to the compact pill and the active link "Возможности".
  - At the FAQ: dark tone, active link "Вопросы", progress about .95.
  - The nav slides away while scrolling down and comes back on any upward scroll. It stays put on hover or keyboard focus.
- Anchor `#faq` lands at top 96 with the hash updated. Clicking the switcher scrolls to mode 3.
- FAQ items open and close.
- Mobile menu: opens with a clip-path animation and closes with Escape. A menu link scrolls to "На всех экранах" (top 76) and closes the menu.
- First-task form:
  - An empty submit or a 1-character submit shows the error with aria-invalid. The error clears on input.
  - A valid submit draws the burst canvas (1440x900, about 450 sampled painted pixels) and shows the achievement toast "Достижение: первый шаг" with the task text. The live region announces the task and the button changes to "Добавлено".
  - Afterwards the canvas is removed, the button resets and focus returns to the input.
  - The sixth submit shows "В демо можно добавить до 5 дел." The title then becomes "Ещё одно дело в плане".
- Dialog: opens with the form task first, stops Lenis while open, and Escape closes it.
- Mobile mode switcher: taps reach it whenever no story card is passing over it. The steps column no longer blocks taps (`pointer-events`).

### Reduced motion (emulateMedia)

- At 1440 and at 390: no pin and no Lenis, all 5 story steps visible, all 7 slabs at opacity 1 as a static staircase on desktop and a stack on mobile.
- Submitting the form skips the canvas but still shows the toast and the done state.

### No JS

The content is readable, the manifest is a plain vertical list, and the form button is disabled with the hint shown.

## Performance (lab, not field)

| Metric | Value |
| --- | --- |
| Mobile, 4x CPU, load total blocking | 274 ms (was 420). Scroll scenes are now built in a second task and auto-refresh on DCL/load is off. |
| Mobile, 4x CPU, scroll TBT | 75 ms |
| qa.mjs mobile | LCP 324 ms, CLS 0.0001 |
| qa.mjs desktop | FCP 160 ms, blocking 99 ms |
| Desktop CLS while scrolling | high (about 1.4 in qa.mjs, more with a long wheel run) |

The desktop CLS comes from ScrollTrigger pinning: the pinned story stage and the manifest stage switch to `position:fixed`, and Chrome scores this as layout shift because scrolling is not counted as input. Mobile has no pins and no shift. Desktop LCP in qa.mjs (2.2 s) is measured after its programmatic scroll. Before any scroll, LCP is 468 ms.

## Sizes

- index.html: 171 KB. The spec budget is 140 KB, so this is over.
- `Tododay redesign v10.html`: 360 KB, with fonts, GSAP, ScrollTrigger and Lenis inlined.

## Screenshots

01–07 are desktop 1440 and 08–10 are mobile 390:

- hero;
- phone mid-travel between steps;
- step 4;
- staircase mid-build;
- staircase complete;
- FAQ with the dark nav;
- first-task burst with the achievement;
- mobile story card;
- mobile staircase;
- mobile achievement.
