# Spec: footer-handoff (premotio.com → Tododay v13)

- **Target:** https://premotio.com/, `footer.app-footer`, `div.handoff`, fixed `div.handoff-layer`. 1440×900: footer y 49238, высота 749, въезжает с 48338, верх у 0 на 49238; `div.handoff` y 49987, высота 747; слой виден (visibility) с 49100 до конца, max scrollY 49834. 390×844: footer y 47170, высота 712, max scrollY 47039, handoff нет.
- **Destination:** Tododay v13, подвал и переход «тяни дальше, чтобы открыть приложение».
- **Fidelity:** pixel-faithful по раскладке и движению. Шрифт, цвет, текст, логотип и кадр приложения наши.
- **Reference capture:** `.reanimate/premotio/footer-handoff/ref-1440` (95 кадров, скролл 48300 → 49834 и два wheel-шага сверх максимума), `.reanimate/premotio/footer-handoff/ref-390` (75 кадров, скролл 46300 → 47039). Листы: `ref-*/sheets`. Отдельный замер оверскролла: прямые wheel-события на max scrollY (handoff2), ряды по кадрам rAF.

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
cd /home/user/tododay/.claude/skills/reanimate/scripts && bun /home/user/tododay/.reanimate/premotio/_tools/capture-gl.ts --url https://premotio.com/ --clock virtual --fps 20 --trigger scroll --wait-before 8000 --pre-roll 200 --viewport 1440x900 --out /home/user/tododay/.reanimate/premotio/footer-handoff/ref-1440 --pre-js "var c=document.querySelector('.app-consent');if(c){var rb=[...c.querySelectorAll('button,a')].find(b=>/reject/i.test(b.textContent));if(rb)rb.click()};var st=document.createElement('style');st.textContent='.app-consent{display:none!important}';document.head.appendChild(st);window.scrollTo(0,48300);window.dispatchEvent(new Event('scroll'))" --scroll-to 50034 --scroll-steps 18 --scroll-ms 1800 --duration 4500 --track "footer.app-footer, .app-footer__sign, .logo-carousel, .app-footer__wordmark, div.handoff, div.handoff-layer, .handoff-layer__screen, .handoff-layer__capsule, .handoff-layer__fill, .app-nav__bar"
```

390×844:

```bash
cd /home/user/tododay/.claude/skills/reanimate/scripts && bun /home/user/tododay/.reanimate/premotio/_tools/capture-gl.ts --url https://premotio.com/ --clock virtual --fps 20 --trigger scroll --wait-before 8000 --pre-roll 200 --viewport 390x844 --out /home/user/tododay/.reanimate/premotio/footer-handoff/ref-390 --pre-js "var c=document.querySelector('.app-consent');if(c){var rb=[...c.querySelectorAll('button,a')].find(b=>/reject/i.test(b.textContent));if(rb)rb.click()};var st=document.createElement('style');st.textContent='.app-consent{display:none!important}';document.head.appendChild(st);window.scrollTo(0,46300);window.dispatchEvent(new Event('scroll'))" --scroll-to 47239 --scroll-steps 10 --scroll-ms 1000 --duration 3500 --track "footer.app-footer, .app-footer__sign, .logo-carousel, .app-footer__wordmark, div.handoff, div.handoff-layer, .handoff-layer__screen, .handoff-layer__capsule, .handoff-layer__fill, .app-nav__bar"
```

Оверскролл (раздел «Handoff» ниже) повторяется так: дойти до max scrollY, подождать 1 с, послать один `mouse.wheel(0, 100)` или `mouse.wheel(0, 300)` и каждый кадр rAF 1,5 с писать `getComputedStyle(...).transform` у `.handoff-layer__screen`, `.handoff-layer__fill`, `footer.app-footer`, `.handoff-layer__capsule`.

## Structure (статика, 1440×900; y футера от его верха)

| элемент | rect x, y, w, h | шрифт | прочее |
|---|---|---|---|
| `footer.app-footer` | 0, 0, 1440, 748,8 | | фон #000, z 2, flex column, gap 64, padding 64 64 32 |
| `.app-footer__top` | 64, 64, 1312, 236,9 | | flex, gap 20, padding-bottom 32 |
| `.app-footer__line` | 64, 64, 327,8, 104 | 52/500/52, rgb(245,245,247) | 2 строки |
| `.app-footer__mail` | 64, 188, 168, 16 | 16/500/16 | |
| `.app-footer__column` (3) | первая 730, 72, 202, 196,9; legal 1174, 97 | заголовки 15/500/15 rgb(152,152,157); ссылки 16/500/16 | |
| `.app-footer__sign` | 64, 364,9, 1312, 352 | | gap 40 |
| `.app-footer__lockup` | 64, 364,9, 1312, 297 | | gap 4,81 % |
| `.logo-carousel` | 64, 364,9, 297, 297 | | `canvas.logo-carousel__canvas` 297 × 297 поверх `.logo-carousel__still` (картинка), overflow clip |
| `.app-footer__wordmark` | 424,1, 399,5, 951,9, 227,6 | | словесный знак, overflow clip |
| `.app-footer__bottom` | 64, 701,8, 1312, 15 | 15/500/15 | justify space-between: `__small` 527,8, `__hint` 224,5 по центру (608), `__credit` 527,8 |
| `div.handoff` | 0, 749 (документ y 49987), 1440, 747 | | фон rgb(245,245,247), z 1; на max scrollY верх на 152,9 |
| `div.handoff-layer` | 0, 0, 1440, 900 | | fixed, z 1, visibility hidden до 49100 |
| `.handoff-layer__screen` | 244,8, 153, 950,4, 594 | | кадр 1440 × 900 в масштабе 0,66: transform matrix(0.66, 0, 0, 0.66, 244.8, 153), origin 0 0; радиус 30,303; тень 0 3,03px 6,06px rgba(0,0,0,.08); фон rgb(245,245,247); overflow hidden; внутри картинка приложения во весь кадр |
| `.handoff-layer__capsule` | 602,9, 836, 234,2, 40 | | центр по x через translateX(−117); flex, gap 12, padding 12 20, фон #fff, радиус 999 |
| `.handoff-layer__label` | 622,9, 848, 126,3, 16 | 16/500/16 | |
| `.handoff-layer__track` | 761,1, 854,5, 56, 3 | | фон rgb(229,229,234), радиус 999, overflow hidden |
| `.handoff-layer__fill` | 761,1, 854,5, 56 × 3 при scaleX 1 | | transform-origin 0 50 %; transition transform 0,12 s linear |

Z-порядок: handoff-layer (fixed, z 1) и div.handoff (z 1) под футером (z 2). Футер своим низом закрывает верх слоя; при подъёме футера открывается кадр приложения.

## Timeline (1440×900)

| # | элемент | свойство | триггер | старт | длительность | задержка | stagger | from → to | easing | примечание |
|---|---|---|---|---|---|---|---|---|---|---|
| 1 | `footer.app-footer` | top во вьюпорте | скролл (поток) | 48338 | 900 px | 0 | нет | 900 → 0 | linear по scrollY, сглажено Lenis | наезжает на start |
| 2 | `div.handoff-layer` | visibility | порог scrollY | 49100 | 0 | 0 | нет | hidden → visible | шаг | слой fixed, кадр уже в покое: scale 0,66, fill 0 |
| 3 | `footer.app-footer` | top во вьюпорте | скролл (поток) | 49238 | 596 px | 0 | нет | 0 → −596 | linear по scrollY | под футером открывается div.handoff с кадром 950 × 594 и капсулой |
| 4 | `.logo-carousel` | содержимое | canvas | всегда | 1600 мс наблюдения | 0 | нет | в эталоне кадр логотипа не менялся за 1,6 с видимости | статично | |
| 5 | оверскролл: «тяга» P | значение | wheel на max scrollY | событие wheel | спад до 0 за 550–600 мс после пика | 40–80 мс | нет | P растёт на величину шага колеса | спад плавный, без выбега | P не двигает scrollY; одна величина управляет #6–#8 |
| 6 | `footer.app-footer` | translateY | от P | wheel | пик на 200 мс (шаг 100) / 330–370 мс (шаг 300) | 40 мс | нет | 0 → −P/4: −11,3 (шаг 100), −73,8 (шаг 300) → 0 | рост ease-out, спад `cubic-bezier(0.45, 0, 0.55, 1)` за ~500 мс | возврат к 0 к 700 мс (100) и 880 мс (300) |
| 7 | `.handoff-layer__fill` | scaleX | от P (с опережением) | wheel | пик на 197 мс (100) / 240–270 мс (300) | 80 мс | нет | 0 → 0,057 (100) / 0,30 (300) → 0 | рост ступенями по 0,06 за кадр, спад linear через transition 0,12 s | к 0 раньше футера: 520 мс (100), 670 мс (300) |
| 8 | `.handoff-layer__screen` | scale (origin 0 0, сдвиг держит центр) | от P | wheel | пик 200 мс (100) / 367 мс (300) | 40 мс | нет | 0,66 → 0,6638 (100) / 0,6886 (300) → 0,66 | как #6 | |
| 9 | `.handoff-layer__screen` | scale, x, y | серия wheel 300–600 px каждые 50 мс | первая серия | ~1700 мс | 0 | нет | 0,66 → 1; x 244,8 → 0; y 153 → 0; радиус уходит в 0 | ускоряется к концу | кадр приложения растёт во весь экран |
| 10 | `html` | класс `is-opening`, Lenis stop | scale = 1 | конец #9 | 370 мс | 0 | нет | | | затем переход на app.premotio.com |

Ряд для сверки, шаг 300 (мс: screen scale / fill / footer ty): 5: 0,66 / 0 / 0; 82: 0,6621 / 0 / −6,1; 142: 0,6722 / 0,238 / −34,3; 210: 0,6823 / 0,298 / −59,5; 271: 0,6877 / 0,300 / −71,8; 367: 0,6886 / 0,252 / −73,8; 471: 0,682 / 0,173 / −58,9; 574: 0,6725 / 0,045 / −35,3; 672: 0,6653 / 0 / −15,5; 775: 0,6614 / 0 / −4,2; 883: 0,66 / 0 / 0.

Капсула (`.handoff-layer__capsule`) при оверскролле не двигается и не меняет opacity (ряд handoff2: ty 0, opacity 1 на всём протяжении).

## 390×844: что меняется

- Handoff нет: документ кончается футером, max scrollY 47039, оверскролл ничего не делает.
- Футер y 47170, высота 712, padding 48 16 32, gap 48; бренд 358 × 96 над ссылками 358 × 332 (gap 40); локап 358 × 81: `.logo-carousel` 16, 695,5, 81 × 81, wordmark 114,3, 705, 259,7 × 62,1. `.app-footer__hint` скрыт (размер 0).
- Header bar на −72.

## Additions (наше)

- Тексты футера, ссылки, подпись капсулы, подсказка «тяни дальше» свои.
- Логотип и словесный знак Tododay вместо логотипа premotio; карусель логотипа делаем своей (canvas или CSS).
- Кадр в `.handoff-layer__screen`: скриншот Tododay. Финальный переход ведёт в наше приложение (конечный кадр оригинала не снят: хост закрыт).
- Шрифт Inter Tight (у premotio тоже Inter Tight). Цвета свои; фон футера тёмный.
