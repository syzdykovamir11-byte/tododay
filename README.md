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
python3 package-v9.py
```

Output: Tododay redesign v9.html. Fonts and libraries are embedded; the file works offline.

## Source

index.html contains the complete inline styles and logic. motion-v9.css, motion-v9.js and widgets-v9.css are editable copies of the new inline blocks; synchronize changes to the corresponding HTML blocks before building. assets/ contains local Manrope, GSAP, ScrollTrigger and font license. original.html preserves the supplied v7 reference.

Features: persistent glass navigation, continuously draggable module selector, scroll-driven background colors, five redesigned widgets, 3D phone motion and laptop hinge opening, interactive letters, FAQ and confetti. Reduced motion is supported. Demo state lasts until page reload.

## Validation

Reports are in docs/: independent design critic APPROVED, frontend review APPROVE, browser QA PASS. Tested at360/768/1024/1440 widths, desktop/mobile selector clicks and drag, scroll stability, confetti, internal widget dimensions and offline use without external requests. Lab performance is not field performance.

21ST-SOURCES-v9.md records public references and catalog source-access limitations. SKILLS.md lists the skill collections and sources; globally installed skill packs are not bundled.
