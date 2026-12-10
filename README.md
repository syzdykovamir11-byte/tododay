# Tododay

Russian-language Tododay product page with five planning modules, liquid glass, GSAP scroll animation and an interactive local demo.

## Run

Open index.html directly, or run:

```sh
python3 -m http.server 8765 --bind 127.0.0.1
```

Visit http://127.0.0.1:8765/

## Portable build

```sh
python3 package-v10.py
```

The script first copies motion-v9.css, widgets-v9.css, motion-v10.css and motion-v10.js into their inline blocks in index.html, then writes Tododay redesign v10.html with GSAP, ScrollTrigger, Lenis and the fonts embedded. The file works offline.

## Source

index.html contains the complete inline styles and logic. motion-v9.css, widgets-v9.css, motion-v10.css and motion-v10.js are the editable sources of the inline blocks; edit them and run package-v10.py, which syncs them into index.html. DESIGN-V10.md is the motion and scroll spec for v10. assets/ contains local Manrope, GSAP, ScrollTrigger, Lenis and the font license (see assets/README.md). original.html preserves the supplied v7 reference.

v10 features: liquid-glass navigation that compacts, tracks the active section and slides away while reading down; pinned product story where the phone moves side to side between steps; manifest staircase of statement slabs; scroll-driven page colours; animated buttons; a first-task form with a confetti burst and an achievement toast. Smooth scrolling (Lenis) on desktop only.

Earlier features: persistent glass navigation, continuously draggable module selector, scroll-driven background colors, five redesigned widgets, 3D phone motion and laptop hinge opening, interactive letters, FAQ and confetti. Reduced motion is supported. Demo state lasts until page reload.

## Validation

v10: docs/v10/qa.md (Playwright checks, screenshots in docs/v10/).

v9: Reports are in docs/: independent design critic APPROVED, frontend review APPROVE, browser QA PASS. Tested at360/768/1024/1440 widths, desktop/mobile selector clicks and drag, scroll stability, confetti, internal widget dimensions and offline use without external requests. Lab performance is not field performance.

21ST-SOURCES-v9.md records public references and catalog source-access limitations. SKILLS.md lists the skill collections and sources; globally installed skill packs are not bundled.
