# Tododay

Russian-language product page for Tododay: tasks, habits, projects, finances and notes in one calm place. Version 12 is an editorial page built around one sticky "product film": a single app window walks through one day (morning, focus, evening, summary) as you scroll. All product UI is live HTML, and the demo window can be opened from several places.

## Run

No build step. Serve the folder and open it:

```sh
python3 -m http.server 8765 --bind 127.0.0.1
```

Visit http://127.0.0.1:8765/. Opening index.html straight from disk also works; a browser may then refuse the font preload, so a local server is preferred.

There are no network requests at runtime and no libraries: fonts are local, motion is CSS plus one scroll handler.

## Structure

```
index.html          the page: nav, hero, product film, statement, day plan, habits,
                    more features, first task, final, FAQ + footer, demo dialog
css/tokens.css      fonts, colours, gradients, type scale, spacing, radii, shadows, motion
css/site.css        base, type, buttons, navigation, task rows, reveal, toast
css/sections.css    every section, top to bottom, including the film
css/demo.css        demo window
js/spring.js        critically damped spring (tab indicator in the demo)
js/celebrate.js     confetti and toast
js/demo.js          demo window: tabs, tasks, habits, budget, focus trap
js/site.js          nav, film (chapters, clock, scale-to-fit), statement, day sheet,
                    habits, features index, focus timer, first-task form
fonts/              Geist variable (SIL OFL), Cormorant Garamond Italic 500 (SIL OFL),
                    a one-glyph ₸ subset of Inter (SIL OFL); Cyrillic and Latin subsets
DESIGN-V12.md       audit of v11, art direction, tokens, motion and section plan (Russian)
docs/v12/           final screenshots and qa.md
archive/v10/        older version
```

## Design tokens in short

- Solids: ivory `#F5F3EC`, ivory-2 `#ECE9DF`, sage `#E1E7D7`, forest `#1F2B1D` (the dark habits section), ink `#191C17` / `#464D42` / `#656B60`, green `#3F5636` for accent text, olive `#6A6840` for money.
- Two gradients, each used once: Dusk `#8D99AE → #23253A` for the film's evening summary chapter, Moss `#E3E9D6 → #5F7A52` for the final section.
- Type: Geist (variable, one file per script) for everything; Cormorant Garamond Italic as an accent word inside headlines. Display `clamp(56px, 10.4vw, 164px)`.
- Motion: CSS `position: sticky` plus one rAF-throttled scroll handler for the film; IntersectionObserver reveals; two curves (`cubic-bezier(.2,.7,.1,1)` in, `cubic-bezier(.4,0,.2,1)` state). `prefers-reduced-motion`, `prefers-reduced-transparency` and `prefers-contrast` each have an answer.

Full details and contrast figures are in DESIGN-V12.md.

## Validation

docs/v12/qa.md lists what was run (Playwright at 1920, 1440, 1366, 1280, 1024, 768, 390 and 375 px, interaction flows, axe, keyboard and dialog checks, reduced motion, mobile performance profile) and the results, including the weak spots.

## Earlier versions

v11 lives in git history (up to commit 1eee574); its docs stay in docs/v11/. archive/v10/ keeps the v10 page. SKILLS*.md describe the skill collections used across versions.
