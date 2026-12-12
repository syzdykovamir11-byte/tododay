# customization motion spec

Target: https://premotio.com/ , `section.customization` (#how-it-works), scrollY 18400–27500 at 1440×900; 17300–25800 at 390×844
Viewport: 1440x900 and 390x844   Fps: 10 (scroll capture, virtual clock)
Destination: Tododay v13, customization scene (scroll-scrubbed; GSAP ScrollTrigger + Lenis, WebGL layer for the editor picture, as on the reference)
Fidelity: pixel-faithful for layout and motion; additions: our text, colours, font Inter Tight (see Additions)
Reference capture: `.reanimate/premotio/customization/ref-1440`, `ref-390` (commands in "Capture commands")

Coordinates are viewport px at rest. "start" for scroll-linked rows is scrollY (px from the top of the document); duration is px of scroll. Rows marked "time" start when scrollY crosses the threshold and run in ms.

## How the reference draws this scene

- The picture on the left (editor screen, poster cards, zoom, colour fills) and, in WebGL mode, the texts of the steps and the big "more" phrase are drawn by one full-screen WebGL2 canvas `canvas.story-scene` (three.js r186, z-index −1, position fixed, antialias off, pixelRatio 1). DOM nodes of the steps and the phrase stay in place with `visibility: hidden` and drive the canvas: their boxes, inline `clip-path`, `translate`, `opacity`.
- The site refuses software WebGL (`failIfMajorPerformanceCaveat: true` plus a renderer-name regex on SwiftShader, llvmpipe, software…). Under headless Chromium the canvas gets `hidden` and a DOM fallback shows: empty left panel, plain DOM texts. All numbers below were taken with the renderer string spoofed (see `_tools/capture-gl.ts`), that is, with the real WebGL scene running.
- For the clone: the same layout can be built with DOM/CSS for texts and a canvas or transformed DOM for the editor picture; what must match is the boxes and the curves below.

## Structure (static), 1440×900

| element | role / selector (ref → clone) | box at rest (x,y,w,h) | notes |
|---|---|---|---|
| section | `section.customization`, pinned stage | 0,0,1440,900 | overflow hidden; visible (is-on) 18375–27525 |
| left panel | `.customization__panel` → editor frame | 64,100,757,700 | radius 20; clips the zoomed editor; picture `img.customization__picture` same box (fallback only) |
| steps column | `.customization__steps` | 841,105,535,690 | flex row, gap 10; CSS `translateY(−50%)` centring (−344.992 px) |
| ruler | `.customization__ruler` (canvas) | 841,105,20,690 | vertical tick ruler, 2d canvas |
| view | `.customization__view` | 871,178.5,505,543 | overflow hidden; mask linear-gradient with `--fade-top` / `--fade-bottom` (0 or 53 px) |
| list | `.customization__list` (ul) | 871, list top, 505,764 | moved by translateY (rows 8–10) |
| step | `.customization__step` li ×4 | 505×168 (active 505×260 for step 3 with swatches) | padding 20, gap 20; inactive opacity 0.7 |
| pick | `.customization__pick` (button) | 465×128 (active 465×164) | |
| index pill | `.customization__number` | auto × 25 | 15/15 w500, radius 999, padding 4px 12px, border 1px |
| name | `.customization__name` | 256 wide | 36/36 w500 |
| text | `.customization__text` | 256 wide | 16/17.6 w600, colour rgba(29,29,31,.8) |
| swatches | `.customization__swatches` (step 3) | 4 × 36×36, gap 10 | radius 50%, inset shadow 0 0 0 1px rgba(29,29,31,.1) |
| ring | `.customization__ring` | 44×44, starts 4 px outside swatch 1 | border 1px rgb(29,29,31); moves by translateX |
| timeline | `.customization__timeline` (under the player in the editor) | 757 wide at rest | clips `.customization__clip` ×3 (Deck/Marquee, Bloom, Wall) |
| more | `h2.customization__more` | 841,268,535,364 | 52/52 w500, 4 lines |
| more line 1 | `.customization__line` | 841,268,535,52 | arrow `.customization__arrow` 47×52 at line start |
| more line 2 | `.customization__line--in` | 950,320,426,104 | |
| more line 3 | `.customization__line--right` | 841,424,535,104 | text-align right |
| more line 4 | `.customization__line--end` | 1071,528,305,104 | |

Ink bottoms of the 4 "more" lines: 313 / 416 / 520 / 634.
Z-order inside the stage: WebGL canvas z −1 (fixed), shortcut layer z 2, the rest auto. Paper #F5F5F7, text rgb(29,29,31).

## Timeline, 1440×900 (scrollY)

| # | element | property | from → to | start | duration | easing | stagger / repeat | source |
|---|---|---|---|---|---|---|---|---|
| 1 | left panel (editor frame) | top | 924 → 100 | 18375 | 350 px | ease-in-out (easeInOutQuad, fit over scroll) | – | fine2-1440 + fit.py |
| 2 | poster cards (WebGL) | translate + rotate into the editor canvas | stacked off-canvas → laid in the editor screen | 18500 | 800 px | ease-in-out | cards one after another, ~100 px apart | frames ref-1440 |
| 3 | step texts (WebGL reveal) | clip reveal top → bottom | hidden → shown | 19350 | 500 px | ease-out | step 1 → 4 top to bottom; index pills after the names | frames |
| 4 | timeline clip 1 "Deck/Marquee" | width (clip-path inset right) | 0 → 100% | 19375 | 200 px | ease-in-out | – | track + fit |
| 5 | step 1 | active state | opacity 1, others 0.7 | 19200 | – | – | – | fine-1440 |
| 6 | step N (2,3,4) | opacity | 0.7 → 1 (previous 1 → 0.7) | threshold 20525 / 21400 / 23150 (time) | 880 ms (99% at 750 ms) | cubic-bezier(0.2,0,0,1) | starts when scrollY crosses the threshold, also in reverse | sw2/sw3/sw4 + easing.ts |
| 7 | view mask | `--fade-top` / `--fade-bottom` | 0 / 53 px → 53 / 0 px | with step 2 (time) | 880 ms | cubic-bezier(0.2,0,0,1) | – | inline style |
| 8 | list | translateY | 0 → −168 | step 2 threshold 20525 (time) | 880 ms | cubic-bezier(0.2,0,0,1) | – | sw2-1440 |
| 9 | list | translateY | −168 → −221 | step 3 threshold 21400 (time) | 280 ms visible (clamped tail of the same 880 ms tween) | cubic-bezier(0.2,0,0,1) | clamp = list 764 − view 543 = 221 | sw3-1440 |
| 10 | list | translateY | stays −221 | step 4 threshold 23150 | – | – | already at clamp | sw4-1440 |
| 11 | editor zoom (whole editor screen inside the panel) | scale, centre | ×1 → ×2.477 (canvas box 172×243 → 426×602); canvas centre → panel centre 442.5,450 | 20525 | 300 px | ease-in-out | values trail scroll by about 300 ms to full rest | fine-1440 GL |
| 12 | poster carousel in the editor canvas | translateX | continuous pan | 20525 | until 21400 | linear with scroll | – | frames |
| 13 | "New season" title in the editor canvas | per-letter appear | 0 → 1 | 21100 | 150 px | linear with scroll | per letter | frames |
| 14 | editor canvas fill (step 3) | colour wipe bottom → top | black → cream | 21450 | 450 px | easeInOutQuad | – | fine-1440 GL |
| 15 | same | same | cream → violet | 22050 | 450 px | easeInOutQuad | hold 150 px between | fine-1440 GL |
| 16 | same | same | violet → red | 22600 | 500 px | easeInOutQuad | hold 100 px between | fine-1440 GL |
| 17 | ring | translateX | 0 → 46 → 92 → 138 (step 36+10) | 21450 / 22050 / 22600 | 450 / 450 / 500 px | easeInOutQuad | same windows as 14–16 | track + fit |
| 18 | dark variant of the canvas text | clip-path inset top | 100% → 0 | 21450 | 450 px | easeInOutQuad | – | inline style |
| 19 | same | clip-path inset bottom | 0 → 100% | 22050 | 450 px | easeInOutQuad | – | inline style |
| 20 | editor zoom (step 4) | scale, centre | → ×1.924 (331×468, centre 439,403) | 23200 | 425 px | ease-in-out | trails scroll ~300 ms | fine-1440 GL |
| 21 | player timeline bar | appear | 0 → 1 | 23200 | 425 px | ease-in-out | with row 20 | frames |
| 22 | timeline clip 2 "Bloom" | width | 0 → 50% | 23675 | 425 px | cubic-bezier(0.4,0,0.2,1) | – | track + fit |
| 23 | editor zoom | scale | ×1.924 → ×1 | 25075 | 575 px | ease-in-out | – | fine-1440 GL |
| 24 | timeline clip 3 "Wall" | width | 0 → 33.3% | 25325 | 250 px | ease-in-out | – | track + fit |
| 25 | steps column | hide | steps → "more" | 25375 | – | switch at threshold | – | fine2-1440 |
| 26 | more line 1 "Start from" | letters appear | 0 → 1 | 25400 | 175 px | linear with scroll | letters in random order, each letter 75–100 px | fine2 + frames |
| 27 | more arrow | scale | 0 → 1.043 → 1 | 25850 | 150 px | back-out, overshoot 4.3% | – | fine2 |
| 28 | more line 1 text | translateX | 0 → +62 (x 839 → 901) | 25850 | 150 px | ease-out, with row 27 | makes room for the arrow | fine2 |
| 29 | more line 2 | letters appear | 0 → 1 | 25900 | 225 px | linear with scroll | random order, 75–100 px per letter | fine2 |
| 30 | more line 3 | letters appear | 0 → 1 | 26150 | 175 px | linear with scroll | same | fine2 |
| 31 | more line 4 | letters appear | 0 → 1 | 26350 | 250 px | linear with scroll | same | fine2 |
| 32 | more line 4 | letters disappear | 1 → 0 | 26850 | 125 px | linear with scroll | random order | fine2 |
| 33 | more line 3 | letters disappear | 1 → 0 | 26975 | 125 px | linear with scroll | same | fine2 |
| 34 | more line 2 | letters disappear | 1 → 0 | 27125 | 100 px | linear with scroll | same | fine2 |
| 35 | more arrow | scale | 1 → 0 | 27150 | 150 px | ease-in | – | fine2 |
| 36 | more line 1 | letters disappear | 1 → 0 | 27375 | 125 px | linear with scroll | same | fine2 |
| 37 | timeline (DOM) | width | 757 → 1236 | 27575 | 325 px | ease-in-out (rough fit, rmse 0.048) | – | track + fit |
| 38 | panel box (WebGL, hand-off to distortion) | width, centre, radius | 757 → 6339 wide; centre 442.5,450 → 799,246; radius 20 → 168 | 27608 | 1052 px (to 28660) | easeInOutQuad | – | gl uniforms |
| 39 | editor canvas inside the box | width, y | 519 → 1440 wide; y 353 → −567.5 | 27608 | 1052 px | easeInOutQuad | with row 38; the bend distortion grows at the same time (see distortion spec, row 1) | gl uniforms |

Trigger: scroll-linked, 18375–27525 (1440). Rows 6–10 are time-based followers fired by scroll thresholds.
Scrubbed values (zoom, fills) do not jump to the scroll position: they settle about 300 ms after scroll stops (a short smoothing on top of Lenis).
Last visible change: 28660 (hand-off into distortion).

## Lenis (whole page)

duration 0.5 s, easing t => 1 − (1 − t)³, wheelMultiplier 1, smooth wheel on. Checked on one 100 px wheel step: 27 px after 50 ms, 49 after 100, 70 after 167, 96 after 333, 100 after 417.

## 390×844, what changes

| item | 390 value |
|---|---|
| scene range | 17300–25800; steps 18000–23700; "more" phrase 23900–25800 |
| panel | 29.5,16,331,306 (editor on top) |
| steps column | 16,334,358,494 (under the panel); ruler 20×494; view 46,334,328,494 |
| step | 328×156.2 (step 3 active 212.2); pick 288×116.2 |
| index pill | 40.6×25, 15/15 w500 |
| name | 24/24 w500, 256 wide |
| text | 16/17.6 w600 |
| swatches | 36×36, ring 44×44; same 46 px step of the ring |
| step thresholds | step 2 at 19250, step 3 at 20075, step 4 at 21725 (±25 px; from the ref-390 track minus the 145 px lag measured on 1440) |
| other scroll positions | map linearly from 1440: y390 = 18000 + (y1440 − 19200) × 0.95 (checked on the 3 thresholds within 35 px and on the phrase start 25400 → 23890) |
| zoom | step 2 to canvas box 186×263; step 4 to about 145×204 |
| "more" phrase | at the top: 16,40,358,224; 32/32 w500; lines 16,40,358,32 / 83.2,72,290.8,64 / 16,136,358,64 (right) / 186.5,200,187.5,64; arrow 29.2×32 |
| panel in "more" phase | moves down from y 16 to y 308 and widens to 357, over 23400–24000, ease-in-out; the phrase sits above it |
| exit | panel widens to full width with the bend, as on 1440 |

The curves (easings, letter windows, the 880 ms step follower) are the same on 390; only boxes and thresholds change.

## Style facts needed for the motion

- Font on the reference: Inter Tight. Sizes: step name 36/36 w500, step text 16/17.6 w600, index 15/15 w500, "more" 52/52 w500 (390: 24, 16, 15, 32).
- Colours: paper #F5F5F7, text rgb(29,29,31), secondary text rgba(29,29,31,.8), swatch outline rgba(29,29,31,.1).
- Radii: panel 20, index pill 999, swatch 50%.
- Mask of the view: linear-gradient to bottom, transparent → black over `--fade-top`, black → transparent over `--fade-bottom`, each 0 or 53 px.
- Assets: editor screenshot, posters, logos are premotio's and are not copied; the clone uses its own pictures in the same boxes.

## Capture commands

The scene needs real WebGL. `capture-gl.ts` wraps the skill's `capture.ts` and adds an init script to every browser context that (1) drops `failIfMajorPerformanceCaveat` from `getContext` attributes and (2) answers `UNMASKED_RENDERER_WEBGL` / `UNMASKED_VENDOR_WEBGL` with a hardware-looking name. The pre-js hides the cookie bar (it covers the bottom of the frame) and jumps close to the scene; `--wait-before 4000` waits for the loader, which stops Lenis.

```
cd /home/user/tododay/.claude/skills/reanimate/scripts && bun /home/user/tododay/.reanimate/premotio/_tools/capture-gl.ts --url https://premotio.com/ --out /home/user/tododay/.reanimate/premotio/customization/ref-1440 --viewport 1440x900 --trigger scroll --wait-before 4000 --pre-js "document.head.insertAdjacentHTML('beforeend','<style>.app-consent{display:none!important}</style>'); window.scrollTo(0,18000)" --pre-roll 1500 --scroll-to 27900 --scroll-steps 99 --scroll-ms 19800 --duration 21500 --fps 10 --clock virtual --track ".customization__canvas, .customization__timeline, .customization__steps, .customization__list, .customization__step:nth-child(1), .customization__step:nth-child(2), .customization__step:nth-child(3), .customization__step:nth-child(4), .customization__ring, .customization__words:nth-child(2), .customization__clip:nth-child(1), .customization__clip:nth-child(2), .customization__clip:nth-child(3), .customization__more"
```

```
cd /home/user/tododay/.claude/skills/reanimate/scripts && bun /home/user/tododay/.reanimate/premotio/_tools/capture-gl.ts --url https://premotio.com/ --out /home/user/tododay/.reanimate/premotio/customization/ref-390 --viewport 390x844 --trigger scroll --wait-before 4000 --pre-js "document.head.insertAdjacentHTML('beforeend','<style>.app-consent{display:none!important}</style>'); window.scrollTo(0,17000)" --pre-roll 1500 --scroll-to 26200 --scroll-steps 92 --scroll-ms 18400 --duration 20100 --fps 10 --clock virtual --track ".customization__canvas, .customization__timeline, .customization__steps, .customization__list, .customization__step:nth-child(1), .customization__step:nth-child(2), .customization__step:nth-child(3), .customization__step:nth-child(4), .customization__ring, .customization__words:nth-child(2), .customization__clip:nth-child(1), .customization__clip:nth-child(2), .customization__clip:nth-child(3), .customization__more"
```

Step-switch response (one wheel step across a threshold, no video), for A → B = 20400 → 20700, 21200 → 21500, 23000 → 23300:

```
cd /home/user/tododay/.claude/skills/reanimate/scripts && bun /home/user/tododay/.reanimate/premotio/_tools/capture-gl.ts --url https://premotio.com/ --out /home/user/tododay/.reanimate/premotio/customization/sw2-1440 --viewport 1440x900 --trigger scroll --wait-before 4000 --pre-js "window.scrollTo(0,20400)" --pre-roll 1500 --scroll-to 20700 --scroll-steps 1 --scroll-ms 100 --duration 2500 --fps 10 --clock virtual --no-video --track ".customization__list, .customization__step:nth-child(1), .customization__step:nth-child(2), .customization__step:nth-child(3), .customization__step:nth-child(4), .customization__canvas, .customization__ring"
```

On the clone run the same commands with `--url` pointing at the clone and its own `--out`; capture-gl.ts is harmless there (it only changes the reported renderer name).

## Additions

- Texts (step names and descriptions, the "more" phrase), colours and pictures are Tododay's own; font Inter Tight is kept as ours.
- Boxes, line breaks of the "more" phrase (4 lines with the same indents) and all curves stay as above, so our text must fit the same boxes: name 256 px wide, "more" lines 535 / 426 / 535 right-aligned / 305 px.
