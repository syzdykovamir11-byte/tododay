# Задание builder-agent (Sonnet): этап 4a — поправки categories по разделу 11, стопка карточек, сцена shortcut

Первое действие: `bash ~/.claude/kits/preflight.sh builder-agent`. Если последняя строка не `PREFLIGHT OK`, остановись и сообщи вывод.

Репозиторий `/Users/ami_0/tododay`, ветка `claude/pensive-feynman-f0z0nl`.

## Перед началом

1. `git log --oneline -5` должен показать коммит `5cd86fc` (этап 3b). Если его нет, остановись.
2. Grep по `docs/v13/plan.md` на `## 11. Решения после этапа 3b` должен найти раздел. Если его нет, остановись.

## Правила этого запуска

- **Мак без браузера.** Не запускай Playwright, `bun`, `capture.ts`, `easing.ts`, `sheet.ts`, сервер `python3 -m http.server`, агентов `frontend-reviewer` и `frontend-qa`. Все замеры из «Проверит Opus» делает основная сессия в контейнере.
- **Проверка кода — только `node --check`,** по одному вызову на каждый изменённый js-файл.
- **Без git.** Не делай `git add`, `git commit`, `git push`. Правки остаются в рабочей копии.
- **Одна простая команда на вызов.** Без `&&`, `;`, `|`, `$()`, подстановок и перенаправлений. Файлы пиши через Write и Edit.
- **Если числа или текста нет** ни в этом файле, ни в плане (включая разделы 9, 10, 11), ни в spec — остановись и спроси: какое значение, для какого узла, на каком вьюпорте, что уже проверено. Подбирать на глаз нельзя (план 5.2).
- Запреты плана 5.1 действуют. Файлы в `docs/v13/` не правь. Oil Motion не запускать. Код, тексты и картинки premotio не копировать.
- Все scrub-значения считаются от `state.yS` в px 1440: `y = yS / H × 900` (план 1.1, 3.2). Числа ниже даны в px 1440.

## Что читать

- План `docs/v13/plan.md`: 1.1, 1.4, 1.6, 1.12, 2.2 (фазы 8–9), сцена 5, сцена 6 (строки 271–278), 3.3, 3.6, 3.7 (строки 5 и 6), 4.3 (строка 6), 5, 8.3 (строка «6 shortcut»), 9e, 10e, 10g, **11 целиком**.
- Spec `docs/v13/spec/shortcut.md` (SH) целиком. `docs/v13/spec/categories.md` (CA): строки 39–47.
- Код: `js/scenes/categories.js`, `js/cards.js`, `js/split.js`, `js/motion.js`, `js/scroll.js` (строки 82–154), `css/scenes.css`, `css/screens.css`, `css/stage.css`, `css/base.css` (строки 35–40), `index.html` (строки 147–248, 407–418).

## Задача 1. categories: панели на ≤ 1024 (план 11a)

1. `css/screens.css`: удалить блок `@media (max-width: 560px) { .categories__preview .pj-cols { grid-template-columns: 1fr; } }`.
2. `css/screens.css`: добавить `@media (max-width: 1024px)` с правилами из таблицы 11a, дословно:
   - `.categories__preview .pv-sub, .categories__preview .spends { display: none; }`
   - `.categories__preview .pj-cols { grid-template-columns: 1fr; }`
   - `.categories__preview .pj-cols > section:not(:nth-child(2)) { display: none; }`
   - `.categories__preview .nt-search, .categories__preview .nt-list span { display: none; }`
   - `.categories__preview .nt-list li { padding: 8px 0; }`
   - `.categories__preview .fx-ring { width: 160px; }`
   - `.categories__preview .fx-ring b { font-size: 40px; }`
3. Прокрутка на коротких экранах (11a, «Если не помещается»). `css/scenes.css`, в `@media (max-width: 1024px)`: `.categories__preview { overflow-x: hidden; overflow-y: auto; }`. `overscroll-behavior` не задавать.
4. `js/scenes/categories.js`, `sync()`, в ветке смены размера, после замеров: у каждой панели `if (panel.scrollHeight > panel.clientHeight + 1) panel.tabIndex = 0; else panel.removeAttribute('tabindex');`. Ветка срабатывает и после `T.fontsReady` (там уже сбрасывается `sized`).

## Задача 2. categories: десктоп меньше 1440×900 (план 11c)

1. `css/scenes.css`, `.categories__preview` (W > 1024): вместо `inset: 0` — `left: 0; top: 0; width: 599px; height: 684px; padding: 28px; zoom: var(--k, 1)`. В `@media (max-width: 1024px)`: `.categories__preview { inset: 0; width: auto; height: auto; zoom: 1; }`.
2. Там же длины внутри панели в px: `.categories__preview-head` `margin-bottom: 18px`; `.categories__preview-label` `font-size: 15px`; `.categories__preview-badge` `padding: 4px 10px; font-size: 12.5px`.
3. `js/scenes/categories.js`, `sync()`, ветка смены размера: `still.style.setProperty('--k', small.matches ? 1 : parseFloat(getComputedStyle(document.documentElement).fontSize) / 16);`. Порядок: сначала `--k`, потом замер `scrollHeight` из задачи 1.4.

## Задача 3. categories: строки за маской и линейка (план 11d, 11e)

1. `update`: `setInert(button, opacity < .5 || (small.matches && Math.abs(i - active) > 2));`
2. `reducedMotion`: `items.forEach(({ button }, i) => setInert(button, !shown || (small.matches && Math.abs(i - active) > 2)));`
3. Линейка. В `sync()`, на смене размера: `scale = small.matches ? 1 : h / 690`. В `ruler()` все числа умножить на `scale`: первая риска 3, шаг 11, длины 20 и 10, пороги 50 и 95 (`(Math.abs(y - c) - 50 * scale) / (45 * scale)`). Толщина 1 px без масштаба. y риски: `Math.round(y * devicePixelRatio) / devicePixelRatio`. Ключ `drawn` сбрасывается при смене размера (уже так).
4. В `?debug=1` добавить `console.assert`: при h 690 и scale 1 рисок 63; при h 350 и scale 1 рисок 32.

## Задача 4. Карточки: фаза 8 и стопка фазы 9 (план 2.2, 11f «Стопка карточек»)

`js/cards.js`, `index.html`.

1. `index.html`: у `div.cards` `data-range="0,18500"`.
2. `STARTS`: добавить 15901 (фаза 9).
3. Фаза 8: в `update` вместо безусловного `layer.style.visibility = ''` писать `layer.style.visibility = phaseOf(y) === 8 ? 'hidden' : ''`. Opacity по-прежнему `''`.
4. Фаза 9 в `poses()`, кривая power3.out = `bezier(.215, .61, .355, 1)`:
   - k 0–7: `mix(from, to, power3out(span(y, 15901 + 40 * k, 400)))`, где
     `from = { x: .12 * W + 6 * k, y: .6 * H, z: -20 * k, rz: (k - 3.5) * 3, s: 1.4, o: 0 }`,
     `to = { x: .12 * W + 6 * k, y: .02 * H - 6 * k, z: -20 * k, rz: (k - 3.5) * 3, s: 1.4, o: 1 }`;
   - k 8–36: `PARKED`;
   - opacity входит в `mix` (o 0 → 1), отдельно не считать.
5. Подгонка стены 10e: `const k = y < 2400 || y >= 7300 ? 0 : phase4(span(y, 2400, 500));`.
6. Ключ `drawn`: фаза 9 при y ≥ 16581 считается «still», как фазы 0, 6, 8.
7. `reducedMotion`: поза фазы 0 при y < 1700; фазы 6 (`draw(3300)`) на [1700, 5800); слой скрыт на [5800, 15901); фаза 9 (`draw(18375)`) на [15901, 18500). Смена через opacity слоя 100 мс, как сейчас. Например: `const next = y < 1700 ? 0 : y < 15901 ? 3300 : 18375;` и `layer.style.visibility = y >= 5800 && y < 15901 ? 'hidden' : '';`.
8. В `?debug=1` дополнить assert: `phaseOf(15900) === 8 && phaseOf(15901) === 9`.

## Задача 5. Сцена shortcut (план, сцена 6; SH; 11f)

### 5.1. Разметка (`index.html`, заменить пустую `section.shortcut`)

```
<section class="shortcut" data-scene="shortcut" data-range="15901,18410">
  <div class="shortcut__ride">
    <h2 class="shortcut__title" data-split="chars">Меньше держать в голове — больше жить.</h2>
  </div>
</section>
```

- Атрибуты секции сохранить. Во фразе обычные пробелы, без `&nbsp;` (11f): нужно 7 слов `.reveal-word`.
- `span.sr-only` руками не добавлять: его кладёт `split.js` (3.6).

### 5.2. CSS (`css/scenes.css`, блок `/* ---------- 6. shortcut ---------- */` после categories)

- `.shortcut__ride { position: absolute; left: 50%; top: 50%; z-index: 2; width: max-content; color: #fff; mix-blend-mode: difference; }`
- `.shortcut__title { font-size: 6.25rem; font-weight: 500; line-height: 5.625rem; }`
- ≤ 1024, в общем `@media (max-width: 1024px)`: `.shortcut__title { font-size: 3.5rem; line-height: 3.15rem; }`
- Правило `@media (max-width: 389px)` из 8.3 на `.shortcut__title` не распространять.
- z-index на `section.shortcut` не ставить.
- Reduced motion: `@media (prefers-reduced-motion: reduce) { .shortcut__ride { width: calc(100% - 8rem); text-align: center; transition: opacity 200ms linear; } }` и `@media (prefers-reduced-motion: reduce) and (max-width: 1024px) { .shortcut__ride { width: calc(100% - 2rem); } }`. Второе правило — после первого.

### 5.3. JS (`js/scenes/shortcut.js`, новый)

IIFE, `'use strict'`, `T.scene('shortcut', { update, reducedMotion })`. Подключить в `index.html` после `js/scenes/categories.js`, с `defer`.

Замеры — только на смене `state.W` / `state.H`, по событию `tododay:split` и после `T.splitReady`. В кадре layout не читать (5.5).
- `w = ride.offsetWidth`.
- Для каждой `.shortcut .reveal-char`: `cx = el.offsetLeft + el.offsetWidth / 2`. offsetParent должен быть `.shortcut__ride`. Если это не так — остановись и спроси.

`update(state)`:
- `y = state.yS / state.H * 900`, `W = state.W`.
- `u = clamp((y - 15901.2) / 2457)`, `tx = (W + w) / 2 * (1 - 2 * u)`.
- Если tx, W и w не изменились с прошлого кадра — выйти.
- `ride.style.transform = translate(-50%, -50%) translateX(tx px)`, `ride.style.opacity = ''`.
- Для каждой буквы: `L = W / 2 - w / 2 + tx`, `s = W - (L + cx)`.
  - `s <= 0`: `transform: translateY(50%) scaleY(1.4)`, `opacity: 0.001`.
  - иначе `yv = T.spring(s, .5, 19.8 / W)`; `transform: translateY(${50 * (1 - yv)}%) scaleY(${1 + .4 * (1 - yv)})`; opacity — по таблице от `q = s / W`.
- Таблица opacity, кусочно-линейно: (0.038, 0.001), (0.0625, 0.14), (0.083, 0.45), (0.104, 0.67), (0.125, 0.84), (0.146, 0.96), (0.163, 1). q ≤ 0.038 → 0.001, q ≥ 0.163 → 1.

`reducedMotion(state)`:
- `y = state.y / state.H * 900`, `shown = y >= 15901 && y < 18410`.
- `ride.style.transform = 'translate(-50%, -50%)'`, `ride.style.opacity = shown ? '1' : '0'`.
- У всех `.reveal-char` сцены удалить inline `transform` и `opacity`.

`?debug=1`, `console.assert`:
- opacity по таблице: q 0.02 → 0.001, q 0.083 → 0.45, q 0.2 → 1;
- tx при u 0 равен (W + w) / 2, при u 1 — −(W + w) / 2;
- `T.spring(0, .5, 1) === 0`.

## Задача 6. Проверка кода

`node --check` по одному вызову на файл: `js/scenes/categories.js`, `js/cards.js`, `js/scenes/shortcut.js`.

## Задача 7. Отчёт

По каждой задаче:
- изменённые файлы;
- какие пункты раздела 11 и spec применены;
- что не сделано и почему;
- вопросы, если числа или текста не хватило.

Без замеров: их сделает Opus.

## Проверит Opus в контейнере (билдер не делает)

- **11a.** 390×844, каждая панель активна: `scrollHeight ≤ 439`. Ожидаемо: Финансы ≈ 424, Проекты ≈ 411, Заметки ≈ 430 (на «Все»), Фокус ≈ 422. «Привычки» после снятия отметки у «Выпить стакан воды» ≤ 439. 375×667: у переполненных панелей `tabindex="0"`, стрелка прокручивает, кольцо фокуса видно.
- **11c.** 1440×900 без изменений. 1280×720 и 1920×1080: панель совпадает с `categories__still` ±1 px, содержимое помещается.
- **11d.** 390×844, active 0, 2, 5: Tab попадает только на строки с |i − active| ≤ 2.
- **11e.** 1920×1080: 63 риски, шаг 13,2 ± 0,5.
- **Фазы 8–9.** На 10000 слой `.cards` `visibility: hidden`. Карточка k = 0 трогается на 15901 ± 50, k = 7 встаёт в позу на 16581 ± 50. На 390 стопка без сдвига от подгонки стены.
- **shortcut, 4.3 строка 6.** SH:32–33 кроме ширины (центр ездока по y 450 на 1440, 422 на 390); SH:42 видимость; SH:43 наклон хода −(W + w) / 2457 на px скролла; SH:46 минимум translateY −8,15 % на s ≈ 295 px (390: ≈ 80); SH:47 opacity по таблице. Фраза в одну строку, 7 `.reveal-word`.
- **Reduced motion.** Фраза по центру с переносом: на 1440 две строки, на 390 записать число. Стопка — стоп-кадр на 15901–18500.
- Консоль без ошибок, `frontend-reviewer`, затем `frontend-qa`.
