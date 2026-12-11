# Tododay

Russian-language product page for Tododay: tasks, habits, projects, finances and notes in one calm place. Version 11 is a light page built from live HTML product UI, with an interactive demo window.

## Run

No build step. Serve the folder and open it:

```sh
python3 -m http.server 8765 --bind 127.0.0.1
```

Visit http://127.0.0.1:8765/. Opening index.html straight from disk also works; a browser may then refuse the font preload, so a local server is preferred.

There are no network requests at runtime: fonts, GSAP and ScrollTrigger are local.

## Structure

```
index.html          the page (8 sections, footer, demo dialog)
css/tokens.css      fonts, colours, type scale, spacing, radii, shadows, motion
css/site.css        base, buttons, navigation, task rows, reveal rules
css/sections.css    every section, top to bottom
css/demo.css        demo window
js/spring.js        critically damped spring (damping ratio + response)
js/celebrate.js     confetti and toast
js/demo.js          demo window: tabs, tasks, habits, budget, focus trap
js/site.js          navigation, hero, bento widgets, walkthrough, first-task form, FAQ
js/motion.js        GSAP entrance and scroll scenes (skipped under reduced motion)
fonts/              Inter variable, Cyrillic and Latin subsets (SIL OFL, see Inter-OFL.txt)
vendor/             GSAP 3.12.5 and ScrollTrigger (GreenSock standard license)
DESIGN-V11.md       art direction, tokens, motion rules, section plan (Russian)
docs/v11/           final screenshots and qa.md
archive/v10/        previous version with its build script; paths still work
```

## Design tokens in short

- Two gradients only. Moss `#E3E9D6 → #5F7A52` for the morning hero and progress; Dusk `#8D99AE → #23253A` for primary buttons, the demo header and the final block. Soft, hotspot upper left, light film grain.
- Solids: paper `#F5F4EE`, surface `#FFFFFF`, sage `#EAEEE2`, ink `#1A2016` / `#485244` / `#646D5F`, forest `#4E6743` for accent text.
- Type: Inter only; tracking tightens as size grows; display `clamp(50px, 6.3vw, 100px)`.
- Motion: springs for anything touched (nav pill, magnetic buttons, segmented control), 120 ms press feedback on pointer-down, scroll scenes with GSAP ScrollTrigger. `prefers-reduced-motion`, `prefers-reduced-transparency` and `prefers-contrast` each have an answer.

Full details and contrast figures are in DESIGN-V11.md.

## Validation

docs/v11/qa.md lists what was run (Playwright at 1440, 1024, 768, 390 and 360 px, axe, keyboard and dialog checks, reduced motion) and the results, including the weak spots.

## Earlier versions

archive/v10/ keeps the v10 page, its portable build script (package-v10.py) and its docs. docs/v10/ and earlier reports in docs/ are unchanged. SKILLS*.md describe the skill collections used across versions.
