# Spec: start (premotio.com → Tododay v13)

- **Target:** https://premotio.com/, `section.start#contact`. 1440×900: y 48338, высота 900, margin-top 32; верх у 0 на 48338, уходит на 49238 (снизу въезжает footer). 390×844: y 46326, высота 844.
- **Destination:** Tododay v13, финальный призыв «начать»: заголовок с бегущим словом в скобках, текст, две кнопки, вокруг летают карточки.
- **Fidelity:** pixel-faithful по раскладке и движению. Шрифт, цвет, текст и картинки на карточках наши.
- **Reference capture:** `.reanimate/premotio/start/ref-1440` (61 кадр, скролл 47400 → 49300), `.reanimate/premotio/start/ref-390` (49 кадров, скролл 45500 → 46800). Листы: `ref-*/sheets`.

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
cd /home/user/tododay/.claude/skills/reanimate/scripts && bun /home/user/tododay/.reanimate/premotio/_tools/capture-gl.ts --url https://premotio.com/ --clock virtual --fps 20 --trigger scroll --wait-before 8000 --pre-roll 200 --viewport 1440x900 --out /home/user/tododay/.reanimate/premotio/start/ref-1440 --pre-js "var c=document.querySelector('.app-consent');if(c){var rb=[...c.querySelectorAll('button,a')].find(b=>/reject/i.test(b.textContent));if(rb)rb.click()};var st=document.createElement('style');st.textContent='.app-consent{display:none!important}';document.head.appendChild(st);window.scrollTo(0,47400);window.dispatchEvent(new Event('scroll'))" --scroll-to 49300 --scroll-steps 19 --scroll-ms 1900 --duration 2800 --track "section.start, .start__title, .start__text, .start__actions, .start__marquee-track, .app-nav__bar"
```

390×844:

```bash
cd /home/user/tododay/.claude/skills/reanimate/scripts && bun /home/user/tododay/.reanimate/premotio/_tools/capture-gl.ts --url https://premotio.com/ --clock virtual --fps 20 --trigger scroll --wait-before 8000 --pre-roll 200 --viewport 390x844 --out /home/user/tododay/.reanimate/premotio/start/ref-390 --pre-js "var c=document.querySelector('.app-consent');if(c){var rb=[...c.querySelectorAll('button,a')].find(b=>/reject/i.test(b.textContent));if(rb)rb.click()};var st=document.createElement('style');st.textContent='.app-consent{display:none!important}';document.head.appendChild(st);window.scrollTo(0,45500);window.dispatchEvent(new Event('scroll'))" --scroll-to 46800 --scroll-steps 13 --scroll-ms 1300 --duration 2200 --track "section.start, .start__title, .start__text, .start__actions, .start__marquee-track, .app-nav__bar"
```

## Structure (статика, 1440×900; y от верха секции)

| элемент | rect x, y, w, h | шрифт | прочее |
|---|---|---|---|
| `section.start` | 0, 0, 1440, 900 | | обычный поток после pricing, фон прозрачный (виден canvas), overflow visible |
| `.start__content` | 0, 0, 1440, 900 | | flex column, center / center, gap 52, padding 0 64 |
| `.start__words` | 64, 234,3, 1312, 327,6 | | |
| `.start__title` (h2, 3 строки) | 335, 234,3, 770, 270 | 100/500/90, center, rgb(29,29,31) на светлом | третья строка: слово в скобках `start__bracket` 433 × 121 |
| `.start__marquee-track` | 431,8, 414,3, 635, 90 | 100/500/90 | бегущая строка внутри скобок, overflow маски hidden |
| `.start__text` | 516,5, 544,2, 407, 17,6 | 16/600/17,6, center | |
| `.start__actions` | 525,9, 613,8, 388,3, 52 | | grid 2 × 188,1, gap 12; `.app-button` 16/500/16, радиус 999; первая тёмная, вторая светлая |
| canvas-карточки | весь вьюпорт | | 3D-карточки (постеры) в `canvas.story-scene`, fixed, z −1, под текстом |

## Timeline (1440×900, старт в px scrollY)

| # | элемент | свойство | триггер | старт | длительность | задержка | stagger | from → to | easing | примечание |
|---|---|---|---|---|---|---|---|---|---|---|
| 1 | `section.start` | top во вьюпорте | скролл (поток) | 47438 | 900 px | 0 | нет | 900 → 0 | linear по scrollY, сглажено Lenis | верх у 0 на 48338 |
| 2 | canvas-карточки | opacity, размытие | scrub | 47850 | 300 px | 0 | нет | прозрачные и размытые (глубина) → чёткие | `cubic-bezier(0.45, 0, 0.55, 1)` | по кадрам: #15 (47848) едва видны, #19 (48046) полупрозрачны, #21 (48146) чёткие |
| 3 | canvas-карточки | позиция, поворот | scrub | 47850 | 1400 px | 0 | нет | разлетаются вокруг заголовка (12–14 карточек, разные углы), поднимаются вверх быстрее страницы и медленно вращаются в 3D | linear по scrollY | параллакс: между #21 (48146) и #29 (48545) карточки поднимаются на ~200 px при сдвиге страницы на 400 |
| 3а | canvas-карточки | позиция, поворот | время, в покое | всегда | бесконечно | 0 | у каждой карточки своя фаза | медленный дрейф и покачивание на несколько px и градусов | плавно, без рывков | видно на ref-pricing-1440 #60–#72 при неподвижном скролле 48400 |
| 4 | `.start__marquee-track` | translateY | CSS `start-marquee` | всегда | 3000 мс | 0 | нет | 0 → −50 % | linear, infinite | слова в скобках сменяются вертикально; трек из двух копий |
| 5 | `section.start` | top во вьюпорте | скролл (поток) | 48338 | 900 px | 0 | нет | 0 → −900 | linear по scrollY | снизу наезжает footer (z 2, фон #000) |
| 6 | `.app-nav__bar` | translateY | тайм, смена направления | при скролле вниз | 450 мс | 0 | нет | 0 → −76 | `cubic-bezier(0.16, 1, 0.3, 1)` | скрыт |

В DOM секции нет scroll-анимаций: свип 1440 47400–49300 с шагом 50 px не дал изменений opacity, transform, clip-path у потомков, кроме марки (#4). Всё движение карточек живёт в canvas.

## 390×844: что меняется

- Секция y 46326; заголовок 16, 233,6, 358 × 151,2 от верха секции (56/500/50,4), текст 16, 424,8, 358 × 17,6, кнопки одной колонкой 188,3 шириной, x 100,8, gap 12 (блок 116 высотой).
- Карточки canvas парят вокруг заголовка и покачиваются по времени даже без скролла.
- Футер въезжает с 46326, документ кончается на 47039.
- Кадр #0 обоих эталонов start снят до прыжка скролла из pre-js (виден верх страницы): при сверке начинать с кадра #2.

## Additions (наше)

- Заголовок, слова в бегущей строке, текст и кнопки свои.
- Картинки на 3D-карточках свои (обложки задач Tododay).
- Шрифт Inter Tight (у premotio тоже Inter Tight). Цвета свои.
