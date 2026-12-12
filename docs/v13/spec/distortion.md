# distortion motion spec

Target: https://premotio.com/ , `section.distortion` + full-screen WebGL `canvas.story-scene`, scrollY 27600–31750 at 1440×900; 25900–29750 at 390×844
Viewport: 1440x900 and 390x844   Fps: 10 (scroll capture, virtual clock, `--gl`)
Destination: Tododay v13, distortion scene (scroll-scrubbed; WebGL full-screen pass for the picture, DOM for title and controls)
Fidelity: pixel-faithful for layout and motion; additions: our text, colours, picture, font Inter Tight (see Additions)
Reference capture: `.reanimate/premotio/distortion/ref-1440`, `ref-390` (commands in "Capture commands"); GL trace in `ref-*/gl-track.json`, `ref-*/gl/summary.md`

Coordinates are viewport px at rest. Start = scrollY (px from the top of the document), duration = px of scroll, unless marked "time".

## What is on screen

1. The editor picture from customization keeps growing until it covers the viewport (hand-off, 27608–28660), then stays full-screen: a wall of posters that slides up with scroll.
2. A full-screen WebGL pass distorts that picture. Four modes follow one another with scroll: Bend → Prism → Flare → Tunnel, with short cross-fades. The picture is darkened by 20% while the scene is on.
3. DOM on top: title "Distort / anything" (2 lines) top left, controls bottom left: a 4-option segmented switch "Off / Flare / Prism / Bend" (pill slides to the current mode; "Off" is never selected during the scene) and an "Amount" field whose fill and number follow the current mode strength.

Yes, there is a real WebGL distortion on `canvas.story-scene` (three.js r186, WebGL2, program p4 = full-screen quad ShaderMaterial). It runs only with a hardware-looking renderer; under SwiftShader the site hides the canvas and shows a DOM fallback (`.distortion__scrim` over an empty stage). The reference shader is not copied; below is a description of the effect and its numbers.

## Structure (static), 1440×900

| element | role / selector (ref → clone) | box at rest (x,y,w,h) | notes |
|---|---|---|---|
| stage | `section.distortion` | 0,0,1440,900 | overflow hidden, visible 27575–31700 |
| WebGL layer | `canvas.story-scene` | 0,0,1440,900 | position fixed, z −1, antialias off, alpha off, pixelRatio 1, sRGB output, no tone mapping |
| words layer | `.distortion__words` | 0,0,1440,900 | holds title and controls, shown from 28025 |
| title | `h2.distortion__title` | 61,60,383,180 | 100/90 w500, white, 2 lines (`.reveal-line`), letters `.reveal-char`, transform-origin 50% 0 per letter |
| controls | `.distortion__controls` | 64,770,721,70 | flex, gap 22, align center |
| switch | `.app-switch` | 64,770,416,70 | white, radius 999, shadow 0 8px 24px rgba(29,29,31,.12); 4 options left to right: Off, Flare, Prism, Bend |
| switch option | `.app-switch__option` | height 58, padding 0 20 | label 28/35 w500 |
| switch pill | `.app-switch__pill` | left 306 / w 104 (Bend), 193 / 109 (Prism), 89 / 100 (Flare); h 58 | bg rgb(29,29,31), radius 999; offsets are from the switch's left edge |
| switch light | `.app-switch__light` | same box as the pill | white label copy clipped with clip-path inset to the pill box |
| amount | `.distortion__amount` | 502,771,283,68 | white, border 1px rgb(229,229,234), shadow 0 2px 4px rgba(0,0,0,.08), padding 0 24 |
| amount fill | `.distortion__fill` | inside amount, width = `--full` × inner width | rgb(240,240,242) |
| amount label / value | `.distortion__label`, `.distortion__value` | label 28/35 w500; value 21/21 w600 | value text = round(full × 300) + "%" |
| fallback scrim | `.distortion__scrim` | 0,0,1440,900 | rgba(0,0,0,.2); exists only without WebGL |

## Timeline, 1440×900 (scrollY)

Scene progress used by the WebGL pass: p = (scrollY − 27560) / 3775.

| # | element | property | from → to | start | duration | easing | stagger / repeat | source |
|---|---|---|---|---|---|---|---|---|
| 1 | picture box (hand-off from customization) | width, centre, corner radius | 757 → 6339 wide; centre 442.5,450 → 799,246; radius 20 → 168 | 27608 | 1052 px | easeInOutQuad | – | gl uniforms p5 |
| 2 | editor image inside the box | width, y | 519 → 1440; y 353 → −567.5 | 27608 | 1052 px | easeInOutQuad | with row 1 | gl uniforms p5 |
| 3 | WebGL dim | dim.w (mix to black) | 0 → 0.2 | 27900 | 830 px | linear | – | gl-track |
| 4 | WebGL Bend | amount | 0 → 190% (p 0 → .3) → 137% (p .45) | 27600 | 1800 px (peak 28717) | smootherstep between keys | – | gl-track |
| 5 | WebGL Prism | amount | 163% (p .45) → 219% (p .54) → 159% (p .62) | 29200 | 700 px (peak 29627) | smootherstep | cross-fade with Bend over p .41–.49 | gl-track |
| 6 | WebGL Flare | amount | 203% (p .62) → 260% (p .71) → 187% (p .8) | 29830 | 870 px (peak 30300) | smootherstep | cross-fade with Prism over p .58–.66 | gl-track |
| 7 | WebGL Tunnel | amount | 88% (p .8) → 120% (p .9) → 87% (p 1) | 30530 | 1300 px (peak 31027) | smootherstep | cross-fade with Flare over p .76–.84 | gl-track |
| 8 | poster wall | translateY | slides up 0.7 px per 1 px of scroll | 28660 | to 31700 | linear with scroll | stops when scroll stops | frames (estimate) |
| 9 | title letters | translateY | 50% (45 px) → −8.1% (−7.3 px) → +1.3% (+1.2 px) → 0 | 28075 (first letter) | 800 px to rest | damped spring over scroll: overshoot 8.1%, second lobe 1.3%, settles at about 28900 (first letter) | +16 px per letter, line 1 then line 2, 15 letters | fine2-1440 + easing.ts |
| 10 | title letters | scaleY | 1.4 → 0.935 → 1.011 → 1 | 28075 | 800 px | same spring as row 9 | +16 px per letter | fine2-1440 |
| 11 | title letters | opacity | 0 → 1 | 28125 (first letter) | 175 px | ease-out | +16 px per letter; last letter starts 28350 | fine2-1440 |
| 12 | controls | opacity | 0 → 1 | 28325 | 425 px | ease-in-out | – | fine2 + track |
| 13 | controls | translateY | 60% (42 px) → 0 | 28325 | 425 px | ease-in-out | – | fine2 + track |
| 14 | amount fill + value | `--full`, text | follows the active mode amount / 300 (Bend 190% → fill .633) | 28325 | to 31700 | same curves as rows 4–7 | – | fine2 |
| 15 | switch pill | left, width | Bend 306/104 → Prism 193/109 | 29100 | 300 px | easeInOutQuad | light clip follows | fine2 + track |
| 16 | switch pill | left, width | Prism → Flare 89/100 | 29750 | 300 px | easeInOutQuad | same | fine2 + track |
| 17 | switch pill | left, width | Flare → Bend slot 306/104 (Tunnel has no option of its own and shows as Bend) | 30450 | 300 px | easeInOutQuad | same | fine2 + track |
| 18 | WebGL dim | dim.w | 0.2 → 0 | 31370 | 365 px | linear | – | gl-track |
| 19 | controls | opacity | 1 → 0 | 31350 | 325 px | ease-in | – | fine2 + track |
| 20 | controls | translateY | 0 → −40% (−28 px) | 31350 | 325 px | ease-in | – | fine2 + track |
| 21 | title letters | translateY | 0 → 50% | 31475 (last letter) | 350 px | ease-in | reverse order: last letter first, first letter starts 31525 | fine2 + track |
| 22 | title letters | opacity | 1 → 0 | 31475 (last letter) | 125 px | ease-in | reverse order | fine2 + track |
| 23 | section | hide | – | 31700 | – | switch | – | fine2 |

Trigger: scroll-linked. Scrubbed values follow scroll with a smoothing tail of about 300 ms (title letters more: in a continuous scroll at 0.5 px/ms they trail the settled values by about 220 px; controls by about 50 px). The numbers above are settled values (scroll stopped, waited).
Last visible change: 31750.

## WebGL pass (description, no code)

One full-screen fragment pass reads the scene texture (the poster wall) and remaps its coordinates; four effects are evaluated and blended by their weights, then the result is mixed toward black by dim.w. Each effect gets a vec3: x = strength, y = reach (fraction of the screen radius where it acts, constant), z = streak length (fraction of the 1080 reference height).

| effect | what it does | x (strength) | y (reach) | z (streak) |
|---|---|---|---|---|
| Bend | barrel-like radial scaling, normalised so the corners stay in place; the centre bulges toward the viewer | amount/100 × 1.2, peak 2.28 | 0.45 | 30/1080 × min(1, amount/100) = 0.0278 at full |
| Prism | radial smear with RGB split near the rim: beyond radius 1 − reach the samples are spread outward along the radius, red/green/blue offset differently | amount/100, peak 2.19 | 0.55 | 70/1080 × amount/100, peak 0.142 |
| Flare | vertical stretch in the left and right bands and a horizontal smear along each band | amount/100, peak 2.59 | 0.42 | 76/1080 = 0.0704 |
| Tunnel | strong zoom of the centre with the edges pulled in, like looking down a tube | amount/100 × 1.2, peak 1.44 | 0.45 | 16/1080 = 0.0148 |

- Smear and split are a directional multi-tap blur (taps along the displacement direction) with the colour channels sampled at slightly different distances.
- Keys of the amount per mode are listed in rows 4–7; interpolation between keys is smootherstep (6t⁵ − 15t⁴ + 10t³); mode weights cross-fade over 0.08 of p around .45, .62 and .8.
- Constants: ring = (280.8, 99) px (the rim band used by Prism), paper colour (0.961, 0.961, 0.969), centre (720, 450), size (1440, 900); on 390 centre and size follow the viewport.
- `appear` and `prism` uniforms of the same program are 1 until 27500 (left over from earlier scenes) and 0 in this scene.
- Dim: rgb 0, weight dim.w (rows 3 and 18). In the DOM fallback the same role is played by the scrim (rgba(0,0,0,.2), opacity 0 → 1 over 27860–28690, 1 → 0 over 31330–31680).

## Lenis (whole page)

duration 0.5 s, easing t => 1 − (1 − t)³, wheelMultiplier 1, smooth wheel on.

## 390×844, what changes

Scene progress on 390: p = (scrollY − 25865) / 3557. The WebGL keys, peaks (2.28 / 2.19 / 2.6 / 1.44) and dim 0.2 are the same; only the scroll positions move.

| item | 390 value |
|---|---|
| scene range | 25900–29750 |
| Bend / Prism / Flare / Tunnel windows | 25880–27600 (peak 26930) / 27330–28210 (peak 27780) / 27940–28850 (peak 28400) / 28580–29870 (peak 29065) |
| dim | 0 → 0.2 over 26160–26930; 0.2 → 0 over 29380–29740 |
| title | 16,40,214.5,100.8; 56/50.4 w500, white; letters start at 26400 (same spring and +16 px stagger); exit from 29515 (last letter) to 29565 (first letter) |
| controls | 16,726,242.4,86; stacked in a column: switch on top, amount below, gap 8 |
| controls appear | opacity 0 → 1, translateY 60% (51.6 px) → 0, over 26590–26960 |
| controls exit | opacity → 0, translateY → −40%, over 29400–29700 |
| switch | 242.4×39; option 15/18.75 w500, height 31; pill h 31: Bend left 178 w 60, Prism 113 w 63, Flare 53 w 59 |
| pill moves | 27300–27540, 27900–28145, 28545–28785 (240 px each, easeInOutQuad) |
| amount | 160×39; label 15/18.75 w500; value 12/12 w600 |

390 DOM windows are taken from the continuous-scroll track and corrected by the lag measured on 1440 for the same element (controls −50 px, letters −220 px, pill −70 px).

## Style facts needed for the motion

- Font on the reference: Inter Tight. Title 100/90 w500 (390: 56/50.4), switch and amount labels 28/35 w500 (390: 15/18.75), value 21/21 w600 (390: 12/12).
- Colours: title white; switch white with pill rgb(29,29,31) and white active label; amount white, border rgb(229,229,234), fill rgb(240,240,242); text rgb(29,29,31).
- Radii: switch and pill 999; amount field radius 999.
- Shadows: switch 0 8px 24px rgba(29,29,31,.12); amount 0 2px 4px rgba(0,0,0,.08).
- Picture under the distortion: premotio's poster wall is not copied; the clone renders its own picture into the same full-screen texture.

## Capture commands

Needs real WebGL: `capture-gl.ts` wraps the skill's `capture.ts` and adds an init script to every context that drops `failIfMajorPerformanceCaveat` and reports a hardware-looking `UNMASKED_RENDERER_WEBGL`. The pre-js hides the cookie bar and jumps near the scene.

```
cd /home/user/tododay/.claude/skills/reanimate/scripts && bun /home/user/tododay/.reanimate/premotio/_tools/capture-gl.ts --url https://premotio.com/ --out /home/user/tododay/.reanimate/premotio/distortion/ref-1440 --viewport 1440x900 --trigger scroll --wait-before 4000 --pre-js "document.head.insertAdjacentHTML('beforeend','<style>.app-consent{display:none!important}</style>'); window.scrollTo(0,27400)" --pre-roll 1500 --scroll-to 31900 --scroll-steps 45 --scroll-ms 9000 --duration 10500 --fps 10 --clock virtual --gl --track ".distortion__words, .distortion__title .reveal-line:nth-child(1) .reveal-char:first-child, .distortion__title .reveal-line:nth-child(1) .reveal-char:last-child, .distortion__title .reveal-line:nth-child(2) .reveal-char:first-child, .distortion__title .reveal-line:nth-child(2) .reveal-char:last-child, .distortion__controls, .app-switch__pill, .app-switch__light, .distortion__fill"
```

```
cd /home/user/tododay/.claude/skills/reanimate/scripts && bun /home/user/tododay/.reanimate/premotio/_tools/capture-gl.ts --url https://premotio.com/ --out /home/user/tododay/.reanimate/premotio/distortion/ref-390 --viewport 390x844 --trigger scroll --wait-before 4000 --pre-js "document.head.insertAdjacentHTML('beforeend','<style>.app-consent{display:none!important}</style>'); window.scrollTo(0,25800)" --pre-roll 1500 --scroll-to 30000 --scroll-steps 42 --scroll-ms 8400 --duration 9900 --fps 10 --clock virtual --gl --track ".distortion__words, .distortion__title .reveal-line:nth-child(1) .reveal-char:first-child, .distortion__title .reveal-line:nth-child(1) .reveal-char:last-child, .distortion__title .reveal-line:nth-child(2) .reveal-char:first-child, .distortion__title .reveal-line:nth-child(2) .reveal-char:last-child, .distortion__controls, .app-switch__pill, .app-switch__light, .distortion__fill"
```

The GL summary is written automatically to `ref-*/gl/summary.md`; per-uniform curves: `bun easing.ts --track /home/user/tododay/.reanimate/premotio/distortion/ref-1440/gl-track.json --channel "p4:ShaderMaterial.dBend.x"`. On the clone use the same commands with the clone's `--url` and `--out`, and our own uniform names in `--channel`.

## Additions

- Title text, labels of the switch options and "Amount", colours and the distorted picture are Tododay's own; font Inter Tight is kept as ours.
- Boxes, mode order, amount keys and all curves stay as above; our labels must fit the same switch option widths (pill 104 / 109 / 100 px for Bend / Prism / Flare at 1440, 60 / 63 / 59 at 390; the "Off" option keeps its slot on the left).
