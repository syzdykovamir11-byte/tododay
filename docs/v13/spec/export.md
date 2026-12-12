# Spec: export (premotio.com → Tododay v13)

- **Target:** https://premotio.com/, секция `section.export` в sticky `.story__stage`. 1440×900: видна 42800–46300. 390×844: 40100–43400.
- **Destination:** Tododay v13, сцена «сделай один раз, выгрузи в любой формат»: слева заголовок, переключатель форматов и текст, справа карточка меняет пропорции.
- **Fidelity:** pixel-faithful по раскладке и движению. Шрифт, цвет, текст и содержимое карточки наши.
- **Reference capture:** `.reanimate/premotio/export/ref-1440` (101 кадр, скролл 42600 → 46500), `.reanimate/premotio/export/ref-390` (97 кадров, скролл 39900 → 43600). Листы: `ref-*/sheets`.

## Общие механики (одинаковы для всех сцен хвоста)

### Lenis (измерено по отставанию scrollY после одного wheel-шага)

| параметр | значение | как измерено |
|---|---|---|
| версия | Lenis 1.3.26, режим duration | `window.lenis`, docs/v13/structure.md |
| duration | 0,5 с | wheel 100 px: scrollY 0 → 15 через 83 мс, 91 через 324 мс, 99 через 431 мс, 100 через 471 мс; wheel 500 px: цель через 450–500 мс |
| easing | `1 − (1 − t)^3`, то же что `cubic-bezier(0.33, 1, 0.68, 1)` | easing.ts --series по ряду (мс, scrollY): лучший easeOutCubic, 503–506 мс |
| старт движения | 40–80 мс после события wheel | первый ненулевой scrollY в ряду |
| wheelMultiplier | 1 | шаг 100 даёт ровно 100 px |
| touch (390) | после отпускания пальца инерция: каждый кадр 60 Гц проходит 4,1 % оставшегося пути | ряд scrollY по кадрам после touchend |
| загрузчик | несколько секунд после load у html классы `is-loading lenis-stopped`, wheel игнорируется | поэтому во всех capture `--wait-before 8000` |

### Задержка скролл-драйва

Всё, что помечено в таблицах как «scrub», есть функция от scrollY. При скролле визуальное значение отстаёт от scrollY на 150–170 мс чистой задержки, дальше догоняет экспонентой с τ ≈ 20 мс. Если остановить скролл, значение доходит до цели примерно за 300 мс. Для клона: scrub без собственного сглаживания поверх Lenis даёт то же поведение с точностью до кадра; задержку 160 мс отдельно добавлять не нужно, если clone тоже на Lenis 0,5 с.

### Reveal заголовков: `.reveal-char` (символы h2)

Это не тайм-анимация: прогресс каждого символа задаёт scrollY (scrub), сверху стоит сглаживание. Доказательство: в прогоне ag-in скролл остановлен на 32700, через 4 с символ 0 стоит на втором выбеге (ty +1,2), символ 20 на первом выбеге (ty −7,3), символ 27 на подходе (ty 3,2, opacity 0,71); при полном проходе диапазона (прогон dv-in) символы доигрывают до конца.

Форма одного символа измерена «осевшим» свипом (rsweep: шаг 25 px, после каждого шага пауза 2,5 с, все 29 символов agents сведены к общему началу окна по их сдвигу 8,43 px). Окно символа 430 px скролла. Колебание как у пружины с ζ ≈ 0,5: первый выбег −7,3 px (16,3 % от 45), второй +1,2 px (2,7 %). transform-origin символа 50 % 100 %.

| px от начала окна символа | translateY, px | scaleY | opacity |
|---|---|---|---|
| 0 | 45.0 | 1.400 | 0.001 |
| 10 | 44.8 | 1.398 | 0.001 |
| 20 | 43.0 | 1.382 | 0.001 |
| 30 | 40.0 | 1.355 | 0.001 |
| 40 | 36.3 | 1.323 | 0.001 |
| 50 | 31.2 | 1.277 | 0.012 |
| 60 | 24.9 | 1.222 | 0.084 |
| 70 | 18.6 | 1.165 | 0.238 |
| 80 | 13.8 | 1.122 | 0.401 |
| 90 | 9.7 | 1.086 | 0.532 |
| 100 | 5.3 | 1.047 | 0.648 |
| 110 | 1.1 | 1.010 | 0.769 |
| 120 | -2.2 | 0.980 | 0.874 |
| 130 | -4.2 | 0.962 | 0.938 |
| 140 | -5.6 | 0.950 | 0.979 |
| 150 | -6.6 | 0.941 | 0.999 |
| 160 | -7.2 | 0.936 | 1.000 |
| 170 | -7.3 | 0.935 | 1.000 |
| 190 | -6.5 | 0.942 | 1.000 |
| 210 | -4.8 | 0.957 | 1.000 |
| 230 | -3.0 | 0.974 | 1.000 |
| 250 | -1.5 | 0.987 | 1.000 |
| 270 | -0.0 | 1.000 | 1.000 |
| 290 | 0.7 | 1.006 | 1.000 |
| 310 | 1.1 | 1.010 | 1.000 |
| 330 | 1.2 | 1.011 | 1.000 |
| 350 | 1.1 | 1.009 | 1.000 |
| 370 | 0.7 | 1.006 | 1.000 |
| 390 | 0.5 | 1.004 | 1.000 |
| 410 | 0.2 | 1.002 | 1.000 |
| 430 | -0.0 | 1.000 | 1.000 |
| 450 | -0.1 | 1.000 | 1.000 |
| 470 | -0.0 | 1.000 | 1.000 |

- stagger: окна символов идут сквозь все строки заголовка слева направо с шагом 8,43 px скролла (agents; для devices и export см. их spec).
- сглаживание поверх scrub: экспонента, полупериод ≈ 250 мс (τ ≈ 360 мс). Хвост символа 27 в ag-in после остановки скролла: 10,3 → 6,7 → 5,0 → 4,1 → 3,7 px через каждые 250 мс.
- контрольная кривая по времени при быстром проходе (прогон dv-in: скролл 40200 → 40800 одним wheel-шагом, Lenis доходит за 467 мс): символ 0 трогается на 300 мс; opacity 0,017 на 533, 0,56 на 633, 0,99 на 733 мс; ty 44,2 (367) → 35,3 (500) → 16,0 (600) → 2,1 (667) → −7,2 (767–800) → −1,7 (933) → +1,2 (1100) → 0,1 (1400). Сдвиг половины пути соседних символов при этом 16,7 мс. Клон с той же формой окна, тем же stagger в px и тем же сглаживанием даст ту же кривую.
- выход символов (scrub, без колебания): ty 0 → 45, opacity 1 → 0,001, scaleY 1 → 1,4, `cubic-bezier(0.42, 0, 1, 1)` (ease-in), окно ≈ 350 px, тот же порядок символов.

### Reveal строк: `.reveal-line` внутри `.reveal-line-mask`

| свойство | from → to | окно | easing (по прогрессу) | примечание |
|---|---|---|---|---|
| translateY | 21,1 px → 0 | 276 px скролла | `cubic-bezier(0.25, 1, 0.5, 1)` (easeOutQuart, rmse 0,013 по easing.ts) | без выбега; маска overflow hidden |
| opacity | 0 → 1 | то же | та же | |
| stagger | по порядку строк | | | agents: 14 px между строками абзаца, 34 px между абзацами |
| сглаживание | как у символов | | | |
| выход | ty 0 → 21,1 (или −15,6 у export), opacity → 0 | 200–400 px | `cubic-bezier(0.42, 0, 1, 1)` | см. сцены |

### Header

`.app-nav__bar` прячется при скролле вниз: translateY 0 → −76 px (390: −72 px), 450 мс, `cubic-bezier(0.16, 1, 0.3, 1)`, тайм-анимация по смене направления скролла; при скролле вверх возвращается так же. Во всём хвосте страницы (скролл вниз) bar скрыт.

### Stage и canvas

- Сцены agents, devices, export лежат в sticky `.story__stage` 1440×900 (390×844). Видимость сцены: класс `is-on` и `visibility`. `section.<scene>` overflow hidden.
- Картинки, 3D-модель телефона и видео рисует один `canvas.story-scene` (three.js r186), position fixed на весь вьюпорт, z-index −1, overflow clip. DOM-плейсхолдеры (`agents__picture`, `devices__phone`, `export__formats`) прозрачные: только задают прямоугольник, к которому canvas подгоняет картинку.
- На SwiftShader canvas отключается (display none, 300×150) и раскладка меняется. Поэтому все эталоны сняты обёрткой `.reanimate/premotio/_tools/capture-gl.ts`: она подменяет UNMASKED_RENDERER и снимает флаг failIfMajorPerformanceCaveat, остальные аргументы как у capture.ts.

### Как повторить capture на клоне

Команды ниже дословные. Для клона меняются только `--url` и `--out`. В pre-js закрывается cookie-баннер (`.app-consent`, fixed, z 95) и ставится стартовая позиция скролла. Эталоны devices 1440, start 390 и footer-handoff 390 сняты ровно этими командами. Остальные (agents 1440 и 390, devices 390, export 1440 и 390, pricing 1440 и 390, start 1440, footer-handoff 1440) сняты с равнозначной записью той же pre-js, где клик по кнопке Reject записан через необязательную цепочку вызова вместо `if (rb) rb.click()`; поведение одинаковое.

## Команды capture (дословно)

1440×900:

```bash
cd /home/user/tododay/.claude/skills/reanimate/scripts && bun /home/user/tododay/.reanimate/premotio/_tools/capture-gl.ts --url https://premotio.com/ --clock virtual --fps 20 --trigger scroll --wait-before 8000 --pre-roll 200 --viewport 1440x900 --out /home/user/tododay/.reanimate/premotio/export/ref-1440 --pre-js "var c=document.querySelector('.app-consent');if(c){var rb=[...c.querySelectorAll('button,a')].find(b=>/reject/i.test(b.textContent));if(rb)rb.click()};var st=document.createElement('style');st.textContent='.app-consent{display:none!important}';document.head.appendChild(st);window.scrollTo(0,42600);window.dispatchEvent(new Event('scroll'))" --scroll-to 46500 --scroll-steps 39 --scroll-ms 3900 --duration 4800 --track "section.export, .export__words, .export__formats, .export__shapes, .export__band--top .export__shape--square, .export__band--top .export__shape--wide, .export__band--left .export__shape--square, .export__row:nth-child(1), .export__row:nth-child(2), .export__title .reveal-word, .export__text"
```

390×844:

```bash
cd /home/user/tododay/.claude/skills/reanimate/scripts && bun /home/user/tododay/.reanimate/premotio/_tools/capture-gl.ts --url https://premotio.com/ --clock virtual --fps 20 --trigger scroll --wait-before 8000 --pre-roll 200 --viewport 390x844 --out /home/user/tododay/.reanimate/premotio/export/ref-390 --pre-js "var c=document.querySelector('.app-consent');if(c){var rb=[...c.querySelectorAll('button,a')].find(b=>/reject/i.test(b.textContent));if(rb)rb.click()};var st=document.createElement('style');st.textContent='.app-consent{display:none!important}';document.head.appendChild(st);window.scrollTo(0,39900);window.dispatchEvent(new Event('scroll'))" --scroll-to 43600 --scroll-steps 37 --scroll-ms 3700 --duration 4600 --track "section.export, .export__words, .export__formats, .export__shapes, .export__band--top .export__shape--square, .export__band--top .export__shape--wide, .export__band--left .export__shape--square, .export__row:nth-child(1), .export__row:nth-child(2), .export__title .reveal-word, .export__text"
```

## Structure (статика, 1440×900)

| элемент | rect x, y, w, h | шрифт | прочее |
|---|---|---|---|
| `section.export` | 0, 0, 1440, 900 | 16/600/17,6 | overflow hidden |
| `.export__words` | 64, 219,5, 640, 437 | | колонка слева, по вертикали по центру |
| `.export__title` (h2, 2 строки, 21 символ) | 64, 219,5, 640, 180 | 100/500/90 | символы в `.reveal-word` / `.reveal-char` |
| `.export__lower` | 64, 451,5, 640, 205 | | |
| `.export__controls` | 64, 451,5, 640, 117,9 | | две строки `.export__row` |
| `.export__row` + `.app-switch` | 64, 451,5, 320,7, 38,9 | | переключатель: радиус 999, фон #fff, тень 0 8px 24px rgba(29,29,31,.12), внутренний отступ 4 |
| `.app-switch__option` | первая 68, 455,5, 50 × 31 | 15/500/15 | радиус 999 |
| `.app-switch__pill` | высота 31, y 455,5; x и ширина анимируются | | радиус 999, тёмная пилюля под активной опцией |
| `.app-switch__light` | поверх опций | | clip-path `inset(4px R 4px L round 999px)`, вырезает светлый текст над пилюлей |
| `.export__kinds` | 538,8, 542,4, 94,1 × 15 | 15/500/15 | opacity .55 |
| `.export__copy` / `.export__text` | 64, 621,3, 640 × 35,2; два текста по 300 в ряд | 16/600/17,6 | по 2 строки |
| `.export__formats`, `.export__shapes` | 841, 166, 535, 544 | | плейсхолдер canvas-карточки |
| `.export__band` (top, bottom, left, right) | 841, 166, 535, 544 | | каждая с clip-path, рисует свою часть пунктирных рамок |
| `.export__shape--square` | 888,6, 218,1, 439,8 × 439,8 (центр 1108,5; 438) | | рамка 1px dashed, радиус 20, opacity .35, translate(−50 %, −50 %) |
| `.export__shape--wide` | 840,8, 287,4, 535,4 × 301,1 | | то же, 16:9 |
| `canvas.story-scene` | 0, 0, 1440, 900 | | fixed, z −1; рисует чёрную карточку с видео |

## Timeline (1440×900, старт в px scrollY)

| # | элемент | свойство | триггер | старт | длительность | задержка | stagger | from → to | easing | примечание |
|---|---|---|---|---|---|---|---|---|---|---|
| 1 | canvas: карточка 9:16 | позиция, наклон | scrub | 42700 | 300 px | 0 | нет | разворот телефона из devices → чёрная карточка 9:16 с наклоном (#12, 42810) → ровно в центре `.export__formats` (#16, 43100) | по кадрам | |
| 2 | `.export__shapes` | opacity | scrub | 42750 | 500 px | 0 | нет | 0 → 1 | `cubic-bezier(0.45, 0, 0.55, 1)` | |
| 3 | `.export__band--left`, `--right` | clip-path | scrub | 42700 | 300 px | 0 | нет | `inset(calc(50% - 272px) 50% …)` → `inset(calc(50% + 152.97px) …)` | `cubic-bezier(0.45, 0, 0.55, 1)` | боковые пунктиры раскрываются |
| 4 | `.export__title .reveal-char` (21) | ty, scaleY, opacity | scrub + сглаживание | 42791 (символ 0), последний 42911 | 310 px на символ | 0 | 6,0 px на символ, сквозной | ty 45 → 0, sy 1,4 → 1, o 0,001 → 1 | форма из таблицы символов, px × 0,72 | половина пути символа 0 на 42836, символа 20 на 42956 |
| 5 | `.export__text` 1, строки 1–2 | ty, opacity | scrub + сглаживание | 42953, 42963 | 185 px | 0 | 10 px | ty 21,1 → 0, o 0 → 1 | `cubic-bezier(0.25, 1, 0.5, 1)` | |
| 6 | `.export__text` 2, строки 1–2 | ty, opacity | scrub + сглаживание | 42993, 43003 | 185 px | 0 | 10 px | ty 21,1 → 0, o 0 → 1 | `cubic-bezier(0.25, 1, 0.5, 1)` | |
| 7 | `.export__row` 1 | ty, opacity | scrub + сглаживание | 42950 | 225 px | 0 | нет | ty 23,4 → 0, o 0 → 1 | `cubic-bezier(0.25, 1, 0.5, 1)` | половина пути 43032 |
| 8 | `.export__row` 2 | ty, opacity | scrub + сглаживание | 43000 | 225 px | 0 | +50 px к #7 | ty 23,4 → 0, o 0 → 1 | `cubic-bezier(0.25, 1, 0.5, 1)` | половина пути 43101 |
| 9 | `.app-switch__pill` | translateX, width | scrub | 43400 | 600 px | 0 | нет | x 172 → 229, w 55 → 43 | `cubic-bezier(0.45, 0, 0.55, 1)` | x от левого края переключателя; 9:16 → 1:1 |
| 10 | `.app-switch__light` | clip-path | scrub | 43400 | 600 px | 0 | нет | `inset(4px 158px 4px 108px round 999px)` → `inset(4px 113px 4px 165px round 999px)` | как #9 | светлый текст ездит с пилюлей |
| 11 | `.export__band--top` | clip-path | scrub | 43400 | 700 px | 0 | нет | `inset(0 0 calc(50% + 272px))` → `inset(0 0 calc(50% + 219.895px))` | `cubic-bezier(0.45, 0, 0.55, 1)` | bottom зеркально; left/right в ту же сторону |
| 12 | canvas: карточка | пропорция | scrub | 43400 | 700 px | 0 | нет | 9:16 → 1:1 (вписана в square 440) | `cubic-bezier(0.45, 0, 0.55, 1)` | синхронно с #9–#11 |
| 13 | `.app-switch__pill` | translateX, width | scrub | 44350 | 600 px | 0 | нет | x 229 → 326, w 43 → 55 | `cubic-bezier(0.45, 0, 0.55, 1)` | 1:1 → 16:9 |
| 14 | `.app-switch__light` | clip-path | scrub | 44350 | 600 px | 0 | нет | `inset(4px 113px 4px 165px round 999px)` → `inset(4px 4px 4px 262px round 999px)` | как #13 | |
| 15 | `.export__band--top` | clip-path | scrub | 44350 | 700 px | 0 | нет | `calc(50% + 219.895px)` → `calc(50% + 150.58px)` | `cubic-bezier(0.45, 0, 0.55, 1)` | bottom зеркально |
| 16 | canvas: карточка | пропорция | scrub | 44350 | 700 px | 0 | нет | 1:1 → 16:9 (вписана в wide 535 × 301) | `cubic-bezier(0.45, 0, 0.55, 1)` | видео внутри не прерывается |
| 17 | `.export__title .reveal-char` | выход | scrub | 45750 | 450 px | 0 | по символам | ty 0 → 45, o 1 → 0,001, sy 1 → 1,4 | `cubic-bezier(0.42, 0, 1, 1)` | |
| 18 | `.export__row` 1, 2 | выход | scrub | 45750 | 400 px | 0 | нет | o 1 → 0, ty 0 → −15,6 | `cubic-bezier(0.42, 0, 1, 1)` | уходят вверх, не вниз |
| 19 | `.export__text` строки | выход | scrub | 45800 | 250 px | 0 | по строкам | ty 0 → 21,1, o 1 → 0 | `cubic-bezier(0.42, 0, 1, 1)` | |
| 20 | `.export__shapes` | opacity, scale | scrub | 45750 | 550 px | 0 | нет | o 1 → 0, s 1 → 0,8 | `cubic-bezier(0.42, 0, 0.58, 1)` | origin 50 % 50 % |
| 21 | canvas: карточка | распад | scrub | 45900 | 400 px | 0 | нет | кольцо карточек в видео разлетается наружу, фон карточки темнеет до #2a2a2a (#74, 45980), сереет (#76, 46080), светлеет почти до фона (#78–#80, 46180–46280) и гаснет | по кадрам | одновременно снизу въезжает pricing (46103) |
| 22 | `section.export` | visibility | scrub, порог | 46300 | 0 | 0 | нет | visible → hidden | шаг | |

Строки canvas (1, 12, 16, 21) сверены по кадрам ref-1440 (номер кадра → scrollY из track.json, скорость 1000 px/с): 1:1 на #32 (43889), 16:9 на #52 (44881).

## 390×844: что меняется

- Колонка: заголовок 16, 32, 358 × 100,8 (56/500/50,4); `.export__formats` 16, 240, 358 × 236; square 190,8 × 190,8 (центр 195, 358), wide 232,3 × 130,6; нижний блок 16, 582,6, 358 × 237,4; ряд переключателя 321,2 × 39; текст 16, 739,6, 358 × 80,4.
- Shapes появляются 40100–40550.
- Clip-path полос: +118 → +95,395 на 40700–41300, → +65,325 на 41550–42200 (вместо 272 / 219,895 / 150,58).
- Пилюля: x 124 → 181 (40700–41300) → 278 (41550–42200).
- Ряды: 40200–40500 и 40300–40550; у второго ряда ty 52,8 → 0 вместо 23,4.
- Выход 42900–43450.

## Additions (наше)

- Тексты заголовка, подписей опций переключателя (наши форматы) и `.export__kinds` свои.
- Видео в карточке своё (анимация Tododay); пропорции 9:16, 1:1, 16:9 и тайминги смены сохраняем.
- Шрифт Inter Tight (у premotio тоже Inter Tight). Цвета свои; opacity .35 у пунктиров и .55 у подписи переносим.
