# Tododay

Russian-language landing page for the Tododay iPhone widgets («Задачи», «Привычки», «Финансы», three sizes each). Plain HTML, CSS and JS: no build step, no libraries. Font: Onest (local).

## Run

```sh
npm run dev
```

Then open http://localhost:8080/. Any static server works as well.

## Files

```
index.html          the page: hero, "one glance", widgets (kind and size switchers), install steps, final, demo dialog
ustanovka.html      step-by-step install guide with screenshots
css/                tokens, base, nav, glass (liquid glass), page, guide, demo
js/                 motion, chrome (nav), spring, celebrate, demo (dialog and state), widget (home-screen widgets), glass, cta
img/hero/home.webp  home-screen screenshot used by the hero and the widgets block
img/guide/          install-guide screenshots
img/install/        screenshot layers for the scroll walkthrough
fonts/              Onest
docs/v13/HANDOFF.md notes on decisions and constraints
```

Widgets are drawn by `js/widget.js` from `data-kind` (tasks, habits, finance) and `data-size` (s, m, l). The demo dialog and the widgets share state through the `tododay:tasks` and `tododay:habits` events. The opening phone, widget orbit and installation walkthrough follow native scroll. The walkthrough animates separate UI layers over six screenshots, with the live habits tile shared with the demo. Reduced motion, short viewports or a missing screenshot switch it to a static list.
