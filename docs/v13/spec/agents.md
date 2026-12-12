# Spec: agents (premotio.com → Tododay v13)

- **Target:** https://premotio.com/, секция `section.agents` внутри sticky `.story__stage`, scrollY 31300–39600 на 1440×900 (видна 31350–38950, класс `is-on` снят на 39550–39600), 29400–36600 на 390×844.
- **Destination:** Tododay v13, сцена «агенты»: чат с ИИ правит картинку, тосты и рамки показывают правки, курсор с подписью.
- **Fidelity:** pixel-faithful по раскладке и движению (позиции, размеры, тайминги по scrollY, кривые). Шрифт, цвета и тексты наши (см. Additions).
- **Reference capture:** `.reanimate/premotio/agents/ref-1440` (185 кадров, 20 fps, скролл 31200 → 39300), `.reanimate/premotio/agents/ref-390` (175 кадров, скролл 29200 → 36800). Листы: `ref-*/sheets`.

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
cd /home/user/tododay/.claude/skills/reanimate/scripts && bun /home/user/tododay/.reanimate/premotio/_tools/capture-gl.ts --url https://premotio.com/ --clock virtual --fps 20 --trigger scroll --wait-before 8000 --pre-roll 200 --viewport 1440x900 --out /home/user/tododay/.reanimate/premotio/agents/ref-1440 --pre-js "var c=document.querySelector('.app-consent');if(c){var rb=[...c.querySelectorAll('button,a')].find(b=>/reject/i.test(b.textContent));if(rb)rb.click()};var st=document.createElement('style');st.textContent='.app-consent{display:none!important}';document.head.appendChild(st);window.scrollTo(0,31200);window.dispatchEvent(new Event('scroll'))" --scroll-to 39300 --scroll-steps 81 --scroll-ms 8100 --duration 9000 --track "section.agents, .agents__talk, .agents__words, .agents__title .reveal-char, .agents__text--first .reveal-line, .agents__caption--0, .agents__caption--1, .agents__caption--2, .agents__chat, .agents__history, .agents__toast:nth-of-type(1), .agents__toast:nth-of-type(2), .agents__outline:nth-of-type(1), .agents__hand"
```

390×844:

```bash
cd /home/user/tododay/.claude/skills/reanimate/scripts && bun /home/user/tododay/.reanimate/premotio/_tools/capture-gl.ts --url https://premotio.com/ --clock virtual --fps 20 --trigger scroll --wait-before 8000 --pre-roll 200 --viewport 390x844 --out /home/user/tododay/.reanimate/premotio/agents/ref-390 --pre-js "var c=document.querySelector('.app-consent');if(c){var rb=[...c.querySelectorAll('button,a')].find(b=>/reject/i.test(b.textContent));if(rb)rb.click()};var st=document.createElement('style');st.textContent='.app-consent{display:none!important}';document.head.appendChild(st);window.scrollTo(0,29200);window.dispatchEvent(new Event('scroll'))" --scroll-to 36800 --scroll-steps 76 --scroll-ms 7600 --duration 8500 --track "section.agents, .agents__talk, .agents__words, .agents__title .reveal-char, .agents__text--first .reveal-line, .agents__caption--0, .agents__caption--1, .agents__caption--2, .agents__chat, .agents__history, .agents__toast:nth-of-type(1), .agents__toast:nth-of-type(2), .agents__outline:nth-of-type(1), .agents__hand"
```

Скорость скролла в обоих: 100 px за 100 мс (1000 px/с), по шагам wheel. Сверка с клоном по scrollY из track.json, не по времени.

## Structure (статика, 1440×900, в покое после всех входов)

| элемент | rect x, y, w, h | шрифт size/weight/line-height | прочее |
|---|---|---|---|
| `section.agents` | 0, 0, 1440, 900 | 16/600/17,6 | overflow hidden, z auto |
| `.agents__frame`, `.agents__talk`, `.agents__words` | 0, 66, 1440, 768 | | контейнеры; talk масштабируется на выходе, origin 50 % 50 % |
| `.agents__title` (h2, 3 строки, 29 символов) | 64, 98, 777, 270 (после сдвига words: y −102) | 100/500/90, letter-spacing normal | символы `.reveal-char` в масках `.reveal-line-mask` |
| `.agents__text--first` | 841, 358, 256, 52,8 (после сдвига: 841, 158) | 16/600/17,6 | 3 строки `.reveal-line` |
| `.agents__text--second` | 1065, 424, 202, 35,2 (после сдвига: 1065, 224) | 16/600/17,6 | 2 строки |
| `.agents__caption--0` | центр 126,9; 441,4; пилюля 121,5 × 48, rotate −5° | 16/500/16 | translate(−50 %, −50 %); padding 12 20; радиус 999; фон #fff; тень 0 8px 24px rgba(29,29,31,.12); иконка 24×24 слева |
| `.agents__caption--1` | центр 355,4; 481,3; 138,6 × 55 (bbox), rotate +3° | 16/500/16 | как выше |
| `.agents__caption--2` | центр 580,3; 432; 118,2 × 52 (bbox), rotate −2° | 16/500/16 | как выше |
| `.agents__chat` | вход: 64, 676, 340, 138; развёрнутый: 64, 180, 340, 540 | 16/600/17,6 | фон #fff, радиус 20, рамка 1px rgba(29,29,31,.1), тень 0 8px 24px rgba(29,29,31,.12), overflow hidden |
| `.agents__head` | 65, 181, 338, 59 | | padding 0 18; `.agents__label` 15/500/15 at 110,9; 202,5; `.agents__label--state` opacity .45 at 311,9 |
| `.agents__body` | 65, 240, 338, 407 | | overflow hidden |
| `.agents__history` | 83, 265, 190, 28 | | `.agents__line` 190 × 10, rgba(29,29,31,.1), радиус 999 |
| `.agents__turn` | 83, 321, 302, 140 | | реплика: message + tool + answer |
| `.agents__message` | правый край 385, высота 35 | 15/500/15 | тёмная пилюля #1D1D1F, текст белый, padding 10 14, радиус 999, выровнена вправо |
| `.agents__tool` | 83, 376,9, 302, 44 | | `.agents__thumb` 44 × 44 радиус 8; `.agents__call` 15/500 opacity .5; `.agents__detail` 15/500 opacity .35 |
| `.agents__answer` | 83, 396,5 | 15/500/15 | |
| `.agents__input` | 81, 655, 306, 48 (в свёрнутом чате y 749) | 15/500/15 | радиус 16, рамка 1px #1D1D1F, padding 0 46 0 16 |
| `.agents__caret` | 98, 668, 2, 22 | | CSS `agents-blink` |
| `.agents__placeholder` | 107,9, 671,5 | 15/500/15 | opacity .4 |
| `.agents__send` | 348, 664, 30, 30 | | круг #1D1D1F |
| `.agents__toast` (4 шт.) | центр ≈ 930, 595; 305,9 × 24,8 (длина зависит от текста) | 15/500/15 | пилюля #fff, радиус 999, padding 8 16, тень как у подписей; `.agents__undo` opacity .45 справа |
| `.agents__outline` #0 | 695,5, 678, 468,7, 38 | | рамка 1px dashed #1D1D1F, радиус 6 |
| `.agents__outline` #1 | 898,6, 678, 265,8, 38 | | |
| `.agents__outline` #2 | 1178, 440, 64,7, 53,7 | | |
| `.agents__outline` #3 | 695,5, 691, 260, 24,4 | | |
| `.agents__hand` | 99 × 43, стартовая точка 768,4; 698 | | `.agents__pointer` 15,9 × 21,6; `.agents__tag` 84,4 × 23 #1D1D1F радиус 999 padding 4 10 4 8, 15/500 белый, `.agents__mark` 14 × 14 |
| `.agents__picture` | 508, 180, 868, 542,5 | | плейсхолдер canvas: развёрнутая картинка |
| `.agents__panel` | 841, 480, 535, 494,6 | | плейсхолдер canvas: картинка в правом нижнем углу, низ уходит за край |
| `.agents__shot`, `.agents__grown` | 688, 358, 675, 421,9; 675, 330, 701, 478 | | промежуточные прямоугольники canvas |
| `canvas.story-scene` | 0, 0, 1440, 900 | | fixed, z −1 |

Z-порядок в секции: canvas (−1) < words/title < подписи < чат < тосты, рамки < рука. Все z auto, порядок по DOM.

## Timeline (1440×900, старт в px scrollY от начала документа)

Сокращения: scrub = значение есть функция scrollY (см. «Задержка скролл-драйва»); easing задан по прогрессу внутри окна.

| # | элемент | свойство | триггер | старт | длительность | задержка | stagger | from → to | easing | примечание |
|---|---|---|---|---|---|---|---|---|---|---|
| 1 | canvas картинка | форма | scrub | 31300 | 1000 px | 0 | нет | сетка постеров из прошлой сцены → скриншот редактора в тёмной рамке #1D1D1F | по кадрам | 32100–32300 смена картинки |
| 2 | canvas картинка | rect | scrub | 32300 | 500 px | 0 | нет | весь экран → `.agents__panel` 841, 480, 535 × 495 | `cubic-bezier(0.45, 0, 0.55, 1)` | по кадрам ref-1440 |
| 3 | `.agents__title .reveal-char` | ty, scaleY, opacity | scrub + сглаживание | 32368 (символ 0); последний, 28-й: 32604 | 430 px на символ | 0 | 8,43 px на символ, сквозной по 29 символам | ty 45 → 0, sy 1,4 → 1, o 0,001 → 1 | колебание ζ 0,5, выбег 16,3 % | см. «Reveal заголовков» |
| 4 | `.agents__text--first .reveal-line` (3) | ty, opacity | scrub + сглаживание | 32628, 32642, 32654 | 276 px | 0 | по строкам | ty 21,1 → 0, o 0 → 1 | `cubic-bezier(0.25, 1, 0.5, 1)` | |
| 5 | `.agents__text--second .reveal-line` (2) | ty, opacity | scrub + сглаживание | 32688, 32701 | 276 px | 0 | по строкам | ty 21,1 → 0, o 0 → 1 | `cubic-bezier(0.25, 1, 0.5, 1)` | |
| 6 | `.agents__caption--0` | opacity, scale | scrub | 32450 | 350 px | 0 | нет | o 0 → 1, s 0,6 → 1 | `cubic-bezier(0.45, 0, 0.55, 1)` | rotate −5° с самого начала |
| 7 | `.agents__caption--1` | opacity, scale | scrub | 32600 | 350 px | 0 | +150 px к #6 | o 0 → 1, s 0,6 → 1 | `cubic-bezier(0.45, 0, 0.55, 1)` | rotate +3° |
| 8 | `.agents__caption--2` | opacity, scale | scrub | 32700 | 550 px | 0 | +250 px к #6 | o 0 → 1, s 0,6 → 1 | `cubic-bezier(0.45, 0, 0.55, 1)` | rotate −2° |
| 9 | `.agents__caption--0..2` | translate | CSS `agents-bob` | с появления | 2800 / 3300 / 3000 мс | 0 / −1200 / −2100 мс | разные delay | translate(0, −5px) ↔ (0, 5px) | ease-in-out, alternate, infinite | идёт всё время, поверх scrub |
| 10 | `.agents__chat` | opacity, ty | scrub | 32500 | 500 px | 0 | нет | o 0 → 1, ty 40 → 0 | `cubic-bezier(0.45, 0, 0.55, 1)` | |
| 11 | `.agents__words` | ty | scrub | 33750 | 900 px | 0 | нет | 0 → −200 | `cubic-bezier(0.45, 0, 0.55, 1)` | заголовок и тексты уезжают вверх вместе |
| 12 | `.agents__caption--0` | tx, ty, rotate | scrub | 33800 | 850 px | 0 | нет | tx −60,7 → 23,4, ty −24 → −79,2, rot −5° → 0 | `cubic-bezier(0.45, 0, 0.55, 1)` | пилюля «прилипает» к заголовку чата |
| 13 | `.agents__caption--1`, `--2` | ty | scrub | 33750 | 900 px | 0 | нет | −24 → −224 | `cubic-bezier(0.45, 0, 0.55, 1)` | уезжают вместе с words |
| 14 | `.agents__caption--0` | opacity | scrub | 34250 | 850 px | 0 | нет | 1 → 0 | `cubic-bezier(0.45, 0, 0.55, 1)` | |
| 15 | `.agents__caption--1`, `--2` | opacity | scrub | 34400 | 500 px | 0 | нет | 1 → 0 | `cubic-bezier(0.45, 0, 0.55, 1)` | |
| 16 | `.agents__chat` | y, height | scrub | 33750 | 1350 px | 0 | нет | y 676 → 180, h 138 → 540 | `cubic-bezier(0.42, 0, 0.58, 1)` | чат раскрывается вверх |
| 17 | `.agents__input` | y | scrub | 33800 | 1250 px | 0 | нет | 749 → 655 | `cubic-bezier(0.42, 0, 0.58, 1)` | едет с низом чата |
| 18 | `.agents__history` | opacity | scrub | 34250 | 850 px | 0 | нет | 0 → 1 | `cubic-bezier(0.45, 0, 0.55, 1)` | |
| 19 | `.agents__input` текст 1 | набор | scrub | 33850 | 400 px | 0 | по символам, равномерно | пусто → полный текст | linear по scroll | плейсхолдер скрыт пока есть текст |
| 20 | `.agents__turn` 1 `.agents__message` | opacity, ty | scrub | 34250 | 300 px | 0 | нет | o 0 → 1, ty 40 → 0 | `cubic-bezier(0.45, 0, 0.55, 1)` | отправка на 34300, инпут очищается |
| 21 | canvas картинка | rect, рамка | scrub | 34100 | 1000 px | 0 | нет | `.agents__panel` → `.agents__picture` 508, 180, 868 × 542; тёмная рамка → тонкая светлая | `cubic-bezier(0.42, 0, 0.58, 1)` | по кадрам |
| 22 | `.agents__toast` 1, 2, 3, 4 | позиция | scrub | 34250 | 850 px | 0 | нет | y 53 → 582 (следует за картинкой) | как #21 | позиция привязана к картинке |
| 23 | turn 1 `.agents__tool`, `.agents__answer` | opacity | scrub | 35050 | 200 px | 0 | нет | 0 → 1 | `cubic-bezier(0.45, 0, 0.55, 1)` | |
| 24 | `.agents__toast` 1 | opacity, scale | scrub | 35200 | 200 px | 0 | нет | o 0 → 1, s 0,8 → 1 | `cubic-bezier(0.65, 0, 0.35, 1)` | |
| 25 | `.agents__outline` #0 | opacity | scrub | 35200 | 200 px | 0 | нет | 0 → 1 | `cubic-bezier(0.65, 0, 0.35, 1)` | |
| 26 | `.agents__hand` | opacity | scrub | 35200 | 200 px | 0 | нет | 0 → 1 | `cubic-bezier(0.65, 0, 0.35, 1)` | стоит в 768,4; 698 |
| 27 | `.agents__input` текст 2 | набор | scrub | 35400 | 400 px | 0 | по символам | пусто → текст | linear | |
| 28 | `.agents__toast` 1, outline #0 | opacity, scale | scrub | 35700 | 150 px | 0 | нет | o 1 → 0, s 1 → 0,8 | `cubic-bezier(0.45, 0, 0.55, 1)` | |
| 29 | turn 1 tool | opacity | scrub | 35800 | 250 px | 0 | нет | 1 → 0 | `cubic-bezier(0.45, 0, 0.55, 1)` | |
| 30 | turn 1 | opacity | scrub | 35850 | 200 px | 0 | нет | 1 → 0,45 | `cubic-bezier(0.45, 0, 0.55, 1)` | прошлая реплика приглушается |
| 31 | turn 2 message | opacity, ty | scrub | 35850 | 200 px | 0 | нет | o 0 → 1, ty 40 → 0 | `cubic-bezier(0.45, 0, 0.55, 1)` | |
| 32 | turn 2 tool, answer | opacity | scrub | 36050 | 150 px | 0 | нет | 0 → 1 | `cubic-bezier(0.45, 0, 0.55, 1)` | |
| 33 | toast 2, outline #1 | opacity, scale | scrub | 36150 | 200 px | 0 | нет | o 0 → 1, s 0,8 → 1 | `cubic-bezier(0.65, 0, 0.35, 1)` | |
| 34 | `.agents__hand` | x | scrub | 36150 | 450 px | 0 | нет | 768 → 1150 | `cubic-bezier(0.45, 0, 0.55, 1)` | |
| 35 | `.agents__input` текст 3 | набор | scrub | 36500 | 400 px | 0 | по символам | пусто → текст | linear | |
| 36 | toast 2, outline #1 | opacity, scale | scrub | 36800 | 150 px | 0 | нет | o 1 → 0, s 1 → 0,8 | `cubic-bezier(0.45, 0, 0.55, 1)` | |
| 37 | `.agents__history` | ty | scrub | 36950 | 250 px | 0 | нет | 0 → −92 | `cubic-bezier(0.45, 0, 0.55, 1)` | лента чата сдвигается на одну реплику |
| 38 | turn 3 message | opacity, ty | scrub | 36950 | 200 px | 0 | нет | o 0 → 1, ty 40 → 0 | `cubic-bezier(0.45, 0, 0.55, 1)` | |
| 39 | turn 3 tool, answer | opacity | scrub | 37150 | 150 px | 0 | нет | 0 → 1 | `cubic-bezier(0.45, 0, 0.55, 1)` | |
| 40 | toast 3, outline #2 | opacity, scale | scrub | 37300 | 150 px | 0 | нет | o 0 → 1, s 0,8 → 1 | `cubic-bezier(0.65, 0, 0.35, 1)` | |
| 41 | `.agents__hand` | x, y | scrub | 37300 | 450 px | 0 | нет | x 1150 → 1220, y 700 → 478 | `cubic-bezier(0.45, 0, 0.55, 1)` | |
| 42 | `.agents__input` текст 4 | набор | scrub | 37650 | 400 px | 0 | по символам | пусто → текст | linear | |
| 43 | toast 3, outline #2 | opacity, scale | scrub | 37900 | 200 px | 0 | нет | o 1 → 0, s 1 → 0,8 | `cubic-bezier(0.45, 0, 0.55, 1)` | |
| 44 | `.agents__history` | ty | scrub | 38050 | 250 px | 0 | нет | −92 → −184 | `cubic-bezier(0.45, 0, 0.55, 1)` | |
| 45 | turn 4 message | opacity, ty | scrub | 38050 | 250 px | 0 | нет | o 0 → 1, ty 40 → 0 | `cubic-bezier(0.45, 0, 0.55, 1)` | |
| 46 | turn 4 tool, answer | opacity | scrub | 38250 | 200 px | 0 | нет | 0 → 1 | `cubic-bezier(0.45, 0, 0.55, 1)` | |
| 47 | toast 4, outline #3 | opacity, scale | scrub | 38400 | 150 px | 0 | нет | o 0 → 1, s 0,8 → 1 | `cubic-bezier(0.65, 0, 0.35, 1)` | четвёртый тост остаётся до выхода секции |
| 48 | `.agents__hand` | x, y | scrub | 38400 | 250 px | 0 | нет | x 1220 → 873, y 478 → 703 | `cubic-bezier(0.45, 0, 0.55, 1)` | |
| 49 | canvas превью | содержимое | scrub | 35200, 36150, 37300, 38400 | 200 px | 0 | нет | картинка меняется (правка) в момент тоста | шаговая смена | по кадрам |
| 50 | `.agents__caret` | opacity | CSS `agents-blink` | всегда | 1060 мс | 0 | нет | 1 → 0 → 1 | steps(1) | бесконечно |
| 51 | `section.agents` | opacity | scrub | 38650 | 350 px | 0 | нет | 1 → 0,013 | `cubic-bezier(0.42, 0, 0.58, 1)` | затем visibility hidden |
| 52 | `.agents__talk` | scale | scrub | 38650 | 350 px | 0 | нет | 1 → 1,04 | `cubic-bezier(0.42, 0, 0.58, 1)` | origin 50 % 50 % |
| 53 | canvas | зум | scrub | 39000 | 300 px | 0 | нет | наезд в превью с хроматической аберрацией | по кадрам | переход в devices |
| 54 | `.agents__title .reveal-char` | выход | scrub | 34450 | 450 px | 0 | по символам | ty 0 → 45, o 1 → 0,001, sy 1 → 1,4 | `cubic-bezier(0.42, 0, 1, 1)` | заголовок уже сдвинут words на −200 |

Количество символов в тексте инпута на клоне своё; окно набора остаётся 400 px, символы распределяются равномерно.

## 390×844: что меняется

- Раскладка в колонку: заголовок 16, 32, 358 × 201,6 (56/500/50,4), тексты 16, 252, 220 × 52,8 и 16, 318, 220 × 35,2. Чат 16, 736, 358 × 138 на входе; развёрнутый 16, 407, 358 × 323. Картинка (`.agents__picture`) 16, 122, 358 × 224 над чатом. `.agents__panel` 16, 336, 358 × 331. Тост 248 × 36,8. Подписи-пилюли размером 0 (скрыты раскладкой, opacity анимируется, но их не видно).
- Все окна сдвинуты на −2000 … −2400 px от 1440: подписи 30400–30750 / 30550–30900 / 30650–31200, уход 32100–32900; чат появляется 30500–30950; words ty 0 → −220 на 31650–32500.
- Только на мобайле: `.agents__frame` ty 0 → −50 на 31450–31700, `cubic-bezier(0.45, 0, 0.55, 1)`.
- Тосты и рамки: 33000–33200 вход / 33450–33650 уход, 33900–34100 / 34500–34650, 34950–35150 / 35550–35700, 36000–36150 (четвёртый остаётся). Рука и первая рамка появляются 33000–33200.
- Выход секции 36250–36600, затем canvas зумится в превью.
- Заголовок над картинкой, чат под ней (по кадрам ref-390).

## Additions (наше)

- Тексты заголовка, подписей, реплик, тостов и плейсхолдера свои (по-русски, про Tododay). Логотипы сервисов в подписях заменяем своими иконками 24 × 24.
- Картинки внутри canvas свои (скриншот Tododay, свои превью правок); логика смены картинки в моменты тостов сохраняется.
- Шрифт Inter Tight (у premotio тоже Inter Tight, так что метрики совпадут); размеры, веса, line-height из таблицы Structure.
- Цвета свои по токенам Tododay; прозрачности (.45, .4, .35, .5) и тени переносим как есть.
- Подпись курсора: своё имя агента.
