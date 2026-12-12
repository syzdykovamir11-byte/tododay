# categories — motion spec

Target: https://premotio.com/ — `section.categories` внутри `div.story__stage` (sticky, 1440×900), scrollY ≈ 7300–16550 (1440×900) и 6850–15500 (390×844).
Destination: клон Tododay v13, сцена «categories» (наш стек, наш текст/цвет/шрифт).
Fidelity: pixel-faithful по раскладке и движению; additions: текст строк, цвет, шрифт Inter Tight (у premotio тоже Inter Tight) — см. «Additions».
Reference capture: `.reanimate/premotio/categories/ref-1440`, `.reanimate/premotio/categories/ref-390` (virtual clock, 25 fps, WebGL включён через `_tools/capture-gl.ts`).

Источники чисел: track.json обоих захватов (GL-режим, непрерывный wheel-скролл), замеры покоя по позиции (scrollTo + ожидание 1,5–2,2 s, без WebGL), временные пробы (scrollTo-скачок, выборка каждый rAF), фиты `scripts/easing.ts` и фиты степенных кривых по scrollY. Все scrollY — px от начала документа.

## Как повторить захват (на клоне менять только --url и --out)

Запуск из `/home/user/tododay/.claude/skills/reanimate`.

1440×900:
```
bun /home/user/tododay/.reanimate/premotio/_tools/capture-gl.ts --url https://premotio.com/ --out /home/user/tododay/.reanimate/premotio/categories/ref-1440 --viewport 1440x900 --clock virtual --fps 25 --wait-before 4500 --pre-js "document.head.insertAdjacentHTML('beforeend', '<style>[class*=app-consent]{display:none!important}</style>'); window.scrollTo(0, 6900)" --pre-roll 3000 --trigger scroll --scroll-to 16900 --scroll-steps 200 --scroll-ms 20000 --duration 21500 --track ".categories__arrow, .categories__arrow > span, .categories__items > li:nth-child(1), .categories__items > li:nth-child(2), .categories__items > li:nth-child(4), .categories__items > li:nth-child(7), .categories__items > li:nth-child(1) .categories__letter, .categories__items > li:nth-child(1) .categories__letter:last-child, .categories__items > li:nth-child(2) .categories__letter, .categories__items > li:nth-child(2) .categories__letter:last-child, .categories__items > li:nth-child(1) .reveal-line, .categories__items > li:nth-child(7) .reveal-line, .categories__still, .shortcut__ride"
```
390×844:
```
bun /home/user/tododay/.reanimate/premotio/_tools/capture-gl.ts --url https://premotio.com/ --out /home/user/tododay/.reanimate/premotio/categories/ref-390 --viewport 390x844 --clock virtual --fps 25 --wait-before 4500 --pre-js "document.head.insertAdjacentHTML('beforeend', '<style>[class*=app-consent]{display:none!important}</style>'); window.scrollTo(0, 6400)" --pre-roll 3000 --trigger scroll --scroll-to 15700 --scroll-steps 186 --scroll-ms 18600 --duration 20000 --track ".categories__arrow, .categories__arrow > span, .categories__items > li:nth-child(1), .categories__items > li:nth-child(2), .categories__items > li:nth-child(4), .categories__items > li:nth-child(7), .categories__items > li:nth-child(1) .categories__letter, .categories__items > li:nth-child(1) .categories__letter:last-child, .categories__items > li:nth-child(2) .categories__letter, .categories__items > li:nth-child(2) .categories__letter:last-child, .categories__items > li:nth-child(1) .reveal-line, .categories__items > li:nth-child(7) .reveal-line, .categories__still, .shortcut__ride"
```
Кадры: ref-1440 — 614 кадров, triggerFrame 75 (t=0 на кадре 75, pre-roll 3000 ms); ref-390 — 576 кадров, triggerFrame 75. Скролл: 200 (186) wheel-шагов по 50 px каждые 100 ms, Lenis сглаживает их в ~460–500 px/s. Сравнивать по `scrollY` из track.json, не по времени.
Листы: `ref-1440/sheets/`, `ref-390/sheets/` (`sheet.ts filmstrip --every 6 --per-sheet 30 --cols 6 --width 240`).

## Lenis (общий для страницы)
| параметр | 1440×900 | 390×844 | источник |
|---|---|---|---|
| режим | duration-easing | wheel без сглаживания: scrollY прыгает на всю дельту за один кадр (в desktop-браузере 390 px шириной; на настоящем таче — инерция, см. docs/v13/structure.md §7) | замер отставания scrollY после одного wheel |
| wheel 100 px | 0→100 px, visible 390 ms, fit easeOutCubic cubic-bezier(0.33,1,0.68,1) за 527 ms (rmse 0,020) | мгновенно | easing.ts --series |
| wheel 400 px | visible 417 ms, easeOutCubic 500 ms (rmse 0,007) | мгновенно | easing.ts --series |
| итог для клона | Lenis `duration: 0.5`, `easing: t => 1 - (1 - t) ** 3`, wheelMultiplier 1 | то же значение, но в замере эффект не виден | совпадает с docs/v13/structure.md |

Реакция сцены: все скролл-зависимые значения в GL-режиме отстают от фактического scrollY на ≈50 px при скорости ~500 px/s (≈100 ms): переключения строк, ride, вход и выход. В таблицах ниже пороги даны «по покою» (точный порог) и «в захвате» (scrollY в момент первого движения).

## Structure (static)
| element | selector (ref → clone) | box at rest 1440 (x,y,w,h) | box at rest 390 | notes |
|---|---|---|---|---|
| сцена | `section.categories` → `.categories` | 0,0,1440,900 | 0,0,390,844 | relative, overflow hidden, padding 32 0 20 (390: 18 0 24), visibility hidden вне сцены; класс `is-on` пока сцена активна; transition none |
| тело | `.categories__body` | 0,111,1440,690 | 0,18,390,802 | container, padding 0 64 (390: 0 16) |
| список | `.categories__list` | 64,111,1312,690 | 16,470,358,350 | flex, gap 10; mask-image linear-gradient(transparent var(--mask-top), #000 var(--mask-top), #000 var(--mask-bottom), transparent var(--mask-bottom)), значения −111 / 789 (390: 0 / 350), не анимируются; 390: overflow hidden |
| линейка | `.app-ruler.categories__ruler > canvas.app-ruler__canvas` | 64,111,20,690 (буфер 20×690) | 16,470,20,350 | 2D canvas, 63 штриха с шагом 11 px, первый на y 114 (390: шаг 11, 32 штриха) |
| колонка строк | `.categories__rows` | 94,111,439,690 | 46,470,246,350 (сдвигается, см. #12) | relative |
| стрелка | `span.categories__arrow > span` («→») | 94,111,111.2,90; глиф 91.2 | 46,620,63.1,50.4 | absolute, padding-right 20 (390: 12), clip-path inset(−6px), origin 55.6 45 |
| строки | `ul.categories__items > li.categories__item` ×7 | x 94, y 111 + 100·i, 439×90 | x 46, y 620 + 70.33·i, 246×50.4 | gap 10 (390: 20); внутри `button.categories__pick > span.categories__name > .reveal-line-mask (overflow clip) > .reveal-line > span.categories__letter` (по букве, с кернингом margin-right) |
| шрифт строк | — | Inter Tight 100px / 500 / line-height 90px / letter-spacing normal / rgb(29,29,31) | 56px / 500 / 50.4px | корневой font-size 16·(ширина/1440) при ширине > 1024 |
| правая зона | `.categories__cards` | 841,0,599,900 | 16,18,358,439 | absolute; в GL-режиме внутри только пустой `.categories__field`, картинку даёт `canvas.story-scene` (fixed, z −1 в контексте stage) |
| фолбэк без WebGL | `.categories__still > img.categories__card` ×9 | 841,108,599,684; карточки (x,y,w,h): 1073,112,86,115 · 1207,144,134,178 · 1369,108,71,94 · 1071,320,118,157 · 1318,386,94,126 · 841,551,102,136 · 1035,629,79,105 · 1177,579,126,168 · 1361,658,71,94 | — | radius 10, object-fit cover, aspect 3/4, shadow 0 6px 14px −8px rgba(255,255,255,.35); top 50% + translateY(−342.24px); позиции заданы CSS-переменными --d-x/--d-y/--d-w в % (desktop), --t-* и --p-* для других раскладок; от активной строки не зависят |

z-порядок: фон stage rgb(245,245,247) → canvas.story-scene → секция categories → shortcut (z 2, mix-blend-mode difference) → scroll-ruler (z 90) → app-nav (z 100).

## Timeline

Пин сцены (1440): индекс активной строки = floor((scrollY − 7964) / 1133.8), 0…6. Шаг 1133.8 px = 1,26 экрана; диапазон 7964–15901 = 7·1133.8. 390: start 7468.7, шаг 1063.3 (=1,26·844), конец 14912.

| # | element | property | trigger | start (scrollY / ms) | duration | delay / stagger | from → to | easing | source / notes |
|---|---|---|---|---|---|---|---|---|---|
| 1 | section.categories | visibility | scroll | 1440: 7340 (покой; захват 7400); 390: 6880 | ступенька | – | hidden → visible | step | sweep 50 px; выход: visible → hidden на 16530 (390: 15490) |
| 2 | правая зона (фолбэк `.categories__still`) | opacity | scroll-linked | 1440: 7333; 390: 6877 | 630 px (390: 591) = 0,70 экрана | – | 0 → 1 | linear по scrollY | покой, шаг 20 px; в GL-режиме вместо этого появляется WebGL-форма (#16) |
| 3 | линейка, все штрихи | длина штриха | scroll-linked | 1440: 7400 (захват 7433); 390: пропорционально | до 7990: ≈590 px | – | 0 → 10 px (неактивные) и 0 → 20 px (полоса) | linear по scrollY | кадры ref-1440 #104–#132 (длина 2→20 px) |
| 4 | строка k (k=1…7) `.reveal-line` | translateY, opacity | scroll-linked (scrub) | без WebGL: 7334 + 55·(k−1) (390: 6878 + 51.3·(k−1)); GL-захват: строка 1 — 7501, строка 7 — 8026 (390: 7046 / 7541), промежуточные линейно | без WebGL 278 px (390: 260); GL-захват: строка 1 413 px, строка 7 444 px (390: 389 / 330) | stagger 55 px (≈0,061 экрана); GL: 87.5 px (390: 82.5) | translateY 108px → 0 (390: 60.47px → 0; =120 % высоты строки), opacity 0 → 1 | без WebGL: power4.out = cubic-bezier(0.25,1,0.5,1) (rmse 0,14 %); GL строка 1: power2.out cubic-bezier(0.5,1,0.89,1) (rmse 2,5 %), строка 7: expo.out cubic-bezier(0.16,1,0.3,1) по scrollY / power4.out за 659 ms по времени | ee-1440 sweep + track.json; маска `.reveal-line-mask` обрезает строку снизу |
| 5 | стрелка `.categories__arrow > span` | translateY (%), opacity | scroll-linked | без WebGL: 7636 (390: 7162); GL: 7994 (390: 7514) | 274 px (390: 252); GL 308 px (390: 310) | после строки 6 | translateY 110% → 0, opacity 0 → 1 | power4.out cubic-bezier(0.25,1,0.5,1) (rmse 0,04–0,7 %) | ee sweep + track.json |
| 6 | стрелка `.categories__arrow` | translateY | смена активной строки | порог вниз 1440: 9098, 10232, 11365, 12500, 13634, 14767 (захват: 9148, 10283, 11425, 12558, 13691, 14825); 390: 8532, 9594, 10659, 11722, 12786, 13849 (захват 8583, 9648, 10717, 11775, 12841, 13908) | 1200 ms (visible 744 ms до 1 %) | реакция ≈100 ms после пересечения порога | (k−1)·100px → k·100px (390: ·70.33px) | ease-out-quint cubic-bezier(0.23,1,0.32,1) за 1188–1228 ms (rmse 0,017) | tp-9400, tp-row, easing.ts; по времени, не scrub: при остановке скролла доезжает |
| 7 | то же | порог вверх (гистерезис) | скролл вверх | порог вниз − 115 px (1440: 8983, 10117, 11251, 12385, 13519, 14653); 390: − 108 px (11614 для 4→3) | как #6 | как #6 | обратно | как #6 | бинарный поиск по покою; гистерезис = 0,128 экрана |
| 8 | строки `li` | opacity | смена активной строки | вместе с #6 | 1200 ms | – | активная 1; расстояние d≥1: 0.7 − 0.1·d (0.6/0.5/0.4/0.3/0.2/0.1) | как #6, тот же прогресс что у стрелки | tp-row: op строки 1 и стрелка совпадают по прогрессу |
| 9 | буквы уходящей строки `span.categories__letter` | translateX | смена | +106 ms от порога | 380 ms + 85·u ms (u = i/(n−1), i — индекс буквы с начала) | delay 63·u ms (первая буква первой) | 111.2px → 0 (390: 63.1px → 0, ширина стрелки) | u=0: cubic-bezier(0.4,0,0.2,1) 379 ms; u≥0.5: ease cubic-bezier(0.25,0.1,0.25,1) 404–463 ms | tp-row, easing.ts по каждой букве |
| 10 | буквы новой активной строки | translateX | смена | +106 ms | 380 ms + 85·u ms, u = 1 − i/(n−1) | delay 63·u ms (последняя буква первой) | 0 → 111.2px (390: 63.1px) | как #9 | tp-row: кривая буквы i новой строки = кривой уходящей строки при том же u |
| 11 | линейка, полоса | центр полосы | scroll-linked (непрерывно) | весь пин | – | – | центр = 111 + 690·p, p = (scrollY − 7964)/7937 (390: 470 + 350·p) | linear по scrollY | кадры ref-1440 #150–#560 |
| 11b | линейка, профиль штриха | длина и тон | – | – | – | – | |y − центр| ≤ 45: 20 px, rgb(110,110,115); 50…95: плавно до 10 px, rgb(217,217,217) (≈ #1d1d1f с alpha .63 → .14); дальше 10 px | smoothstep по расстоянию | профиль по 40 кадрам, шаг 5 px |
| 12 | 390: `.categories__rows` | translateY | смена (390) | как #6 | 1200 ms | – | 0 → −70.33·k px; стрелка внутри едет +70.33·k, на экране стоит на y 620 | ease-out-quint, как #6 | track ref-390: li1 y 620 → 198, стрелка y 620 весь пин |
| 13 | строка k `.reveal-line` | translateY, opacity | выход, scroll-linked | без WebGL: строка 7 — 15932, строка 1 — 16246 (390: 14936 / 15236); GL: 15987 / 16307 (390: 14994 / 15299) | 266 px (390: 252); GL 268 px (390: 248–254) | stagger 52 px снизу вверх (390: 50) | 0 → 108px (390: 60.47px), opacity 1 → 0 | power4.in cubic-bezier(0.5,0,0.75,0) (rmse 0,14–0,5 %) | ee sweep + track.json |
| 14 | стрелка `span` | translateY, opacity | выход | без WebGL 15952 (390: 14964); GL 16016 (390: 15021) | 270 px (390: 248–252) | – | 0 → 110%, 1 → 0 | power4.in cubic-bezier(0.5,0,0.75,0) | – |
| 15 | правая зона (фолбэк) / линейка | opacity / длина штриха | выход, scroll-linked | 15901 (390: 14912) | 615 px (390: 578) | – | 1 → 0; штрихи 20/10 px → 0, последние гаснут внизу (на 16548 видны только y 675–796) | linear по scrollY | ee sweep, кадры #520–#564 |
| 16 | WebGL-форма активной категории (canvas.story-scene, правая половина x ≈ 840–1440) | смена формы | смена активной строки | вместе с #6 | перестройка 480–600 ms (12–15 кадров), затем форма живёт в цикле | – | до входа (pre-roll, кадры #0–#110): карточки стены library улетают вправо-вверх и собираются в кольцо. строка 1 — горизонтальное кольцо ~14 карточек в перспективе, медленно вращается вокруг вертикальной оси; строка 2 — кольцо поднимается в плоскость экрана и становится «розеткой» ~24 карточек по кругу (кадры #198–#210), вращается; строка 3 — одна карточка во весь правый край (x 840–1440, на всю высоту), колонка карточек едет вверх; строка 4 — крупная карточка ~330×420 по центру правой половины, следующая въезжает снизу как рулон; строка 5 — стопка в центре + облако ~60 мелких карточек вокруг (глубина резкости, дальние размыты); строка 6 — крупная карточка ~350×420, следующие проявляются поверх шторкой; строка 7 — цепочка карточек по диагонали снизу-слева вверх-вправо. Выход (кадры #540–#570, ≈1,2 s): форма собирается в стопку карточек под фразой shortcut | по кадрам, сравнение — только визуально | только в GL-режиме; шейдер и параметры — сцена canvas, не эта |

Trigger: scroll-linked (вход, выход, линейка, фолбэк), по времени с порогом по скроллу (переключение строк).
Total length (1440): 7333–16530 scrollY. Last visible change: 16550.

## Проверка по track.json захвата (`easing.ts --track … --from-ms --to-ms`)
| element | prop | окно t, ms | delay | visible до 1 % | overshoot | лучший фит |
|---|---|---|---|---|---|---|
| `.categories__arrow` (1440, 1→2) | translateY | 4400–6400 | 200 | 750 | 0 | cubic-bezier(0.2,0,0,1) 863 ms (rmse 0,018); проба без захвата: cubic-bezier(0.23,1,0.32,1) 1188–1228 ms, visible 744 ms — обе кривые совпадают в пределах 2 %, для клона берём (0.23,1,0.32,1) 1200 ms |
| `li:nth-child(1)` (1440) | opacity | 4400–6400 | 200 | 767 | 0 | cubic-bezier(0.2,0,0,1) 882 ms (rmse 0,019) — тот же прогресс, что у стрелки |
| `.categories__arrow` (390, 1→2) | translateY | 4300–6300 | 167 | 750 | 0 | cubic-bezier(0.2,0,0,1) 863 ms (rmse 0,018) |
| первая буква строки 2 (1440) | translateX | 4400–6400 | 283 | 450 | 0 | ease 450 ms (rmse 0,007) — совпадает с #10 (u = 1) |

## Мобильный 390×844: что меняется
- Раскладка вертикальная: правая зона сверху (16,18,358×439), список снизу (y 470, высота маски 350 = 5 строк), шрифт 56/50.4, шаг строк 70.33.
- Стрелка на экране неподвижна (y 620), едет колонка строк (#12).
- Пороги и длительности в долях экрана те же: шаг 1,26 экрана, вход 0,70 экрана, гистерезис 0,128 экрана.
- Нет класса `has-ruler` у html (правой scroll-ruler нет); линейка списка есть (20×350).

## Additions (наше)
- Тексты 7 строк — наши категории Tododay (число строк 7 сохраняем, иначе пересчитать шаг пина и opacity 0.7 − 0.1·d).
- Цвет текста и фона — наши токены; правило opacity строк и тон полосы линейки — как в таблице.
- Шрифт Inter Tight (как у premotio); если ширина слов другая, сдвиг букв = ширине нашей стрелки + её padding-right.
- Правая зона: наши превью. Если WebGL нет, используем фолбэк-карточки (#2, #15) с нашими картинками.

## Не снято / ограничения
- Шейдер и сцена WebGL правой зоны не разбирались (это canvas-сцена), здесь только тайминг смены.
- В GL-режиме вход строк отличается от режима без WebGL (позже и длиннее по скроллу, #4); даны оба набора, эталон — GL-захват.
