# shortcut — motion spec

Target: https://premotio.com/ — `section.shortcut` внутри `div.story__stage` (sticky 1440×900), scrollY ≈ 15900–18420 (1440×900) и 14910–17280 (390×844).
Destination: клон Tododay v13, сцена «shortcut» (наш стек, наш текст/цвет/шрифт).
Fidelity: pixel-faithful по раскладке и движению; additions: фраза, цвет, шрифт Inter Tight (у premotio тоже Inter Tight) — см. «Additions».
Reference capture: `.reanimate/premotio/shortcut/ref-1440`, `.reanimate/premotio/shortcut/ref-390` (virtual clock, 25 fps, WebGL включён через `_tools/capture-gl.ts`).

Источники чисел: track.json обоих захватов (GL-режим, непрерывный wheel-скролл), замер покоя по позиции (67 позиций × 37 букв на 1440, 44 позиции на 390; scrollTo + 3 s / 2,5 s ожидания), временные пробы (scrollTo-скачок 16000 → 16400, выборка каждый rAF), фит пространственной пружины методом наименьших квадратов (2479 точек, rmse 0,115 % от 50 %), `scripts/easing.ts`.

## Как повторить захват (на клоне менять только --url и --out)

Запуск из `/home/user/tododay/.claude/skills/reanimate`.

1440×900:
```
bun /home/user/tododay/.reanimate/premotio/_tools/capture-gl.ts --url https://premotio.com/ --out /home/user/tododay/.reanimate/premotio/shortcut/ref-1440 --viewport 1440x900 --clock virtual --fps 25 --wait-before 4500 --pre-js "document.head.insertAdjacentHTML('beforeend', '<style>[class*=app-consent]{display:none!important}</style>'); window.scrollTo(0, 15600)" --pre-roll 3000 --trigger scroll --scroll-to 18700 --scroll-steps 62 --scroll-ms 6200 --duration 7500 --track ".shortcut__ride, .shortcut .reveal-word:nth-child(1) .reveal-char:nth-child(1), .shortcut .reveal-word:nth-child(1) .reveal-char:nth-child(4), .shortcut .reveal-word:nth-child(3) .reveal-char:nth-child(1), .shortcut .reveal-word:nth-child(4) .reveal-char:nth-child(1), .shortcut .reveal-word:nth-child(7) .reveal-char:nth-child(4), .categories__still, .categories__items > li:nth-child(1) .reveal-line"
```
390×844:
```
bun /home/user/tododay/.reanimate/premotio/_tools/capture-gl.ts --url https://premotio.com/ --out /home/user/tododay/.reanimate/premotio/shortcut/ref-390 --viewport 390x844 --clock virtual --fps 25 --wait-before 4500 --pre-js "document.head.insertAdjacentHTML('beforeend', '<style>[class*=app-consent]{display:none!important}</style>'); window.scrollTo(0, 14600)" --pre-roll 3000 --trigger scroll --scroll-to 17600 --scroll-steps 60 --scroll-ms 6000 --duration 7300 --track ".shortcut__ride, .shortcut .reveal-word:nth-child(1) .reveal-char:nth-child(1), .shortcut .reveal-word:nth-child(1) .reveal-char:nth-child(4), .shortcut .reveal-word:nth-child(3) .reveal-char:nth-child(1), .shortcut .reveal-word:nth-child(4) .reveal-char:nth-child(1), .shortcut .reveal-word:nth-child(7) .reveal-char:nth-child(4), .categories__still, .categories__items > li:nth-child(1) .reveal-line"
```
Кадры: ref-1440 — 264 кадра, ref-390 — 259 кадров, triggerFrame 75 (pre-roll 3000 ms). Скролл 62 (60) wheel-шага по 50 px каждые 100 ms. Сравнивать по `scrollY` из track.json.
Листы: `ref-1440/sheets/`, `ref-390/sheets/` (`sheet.ts filmstrip --every 4 --per-sheet 30 --cols 6 --width 240`).

## Lenis
Как в categories: Lenis `duration: 0.5`, `easing: t => 1 - (1 - t) ** 3` (замер wheel 400 px на 1440: easeOutCubic 500 ms, rmse 0,007; на 390 в desktop-браузере wheel без сглаживания). Сцена реагирует на scrollY с задержкой ≈50 px при ~500 px/s (≈100 ms): поэтому в таблице два значения — «покой» и «захват».

## Structure (static)
| element | selector (ref → clone) | box at rest 1440 (x,y,w,h) | box at rest 390 | notes |
|---|---|---|---|---|
| сцена | `section.shortcut` → `.shortcut` | 0,0,1440,900 | 0,0,390,844 | relative, overflow hidden, z-index 2, **mix-blend-mode: difference**, color #fff; visibility hidden вне сцены; класс `is-on` с 16300 |
| ездок | `.shortcut__ride` | layout x −177.24 (центр по ширине), y 405, 1794.5×90 | layout x −307.5, y 396.8, 1005.1×50.4 | весь сдвиг — inline `transform: translateX(...)` |
| заголовок | `h2.shortcut__title > .reveal-line > .reveal-word ×7 > .reveal-char ×37` | 1794.5×90 | 1005.1×50.4 | nowrap; reveal-word и reveal-char inline-block, position relative; у reveal-char кернинг через margin-right в em; transform-origin 50% 0% |
| шрифт | — | Inter Tight 100px / 500 / line-height 90px / letter-spacing normal / #fff | 56px / 500 / 50.4px | на светлом фоне rgb(245,245,247) из-за difference виден почти чёрным, над карточками — инверсия их цветов |
| фон | canvas.story-scene (z −1 в контексте stage) | 1440×900 | 390×844 | WebGL-стопка карточек справа от центра; к этой сцене относится только как фон для difference |
| экранная копия | `span.sr-only` | – | – | полный текст для читалок |

## Timeline

| # | element | property | trigger | start (scrollY) | duration | delay / stagger | from → to | easing | source / notes |
|---|---|---|---|---|---|---|---|---|---|
| 1 | section.shortcut | visibility | scroll | 1440: 15950 (покой, между 15900 и 15950); 390: 15000 | ступенька | – | hidden → visible; обратно на 18400 (390: 17300) | step | sweep 50/100 px |
| 2 | `.shortcut__ride` | translateX | scroll-linked | покой 15901.2 (захват 15952); 390: 14912 (захват 14962) | 2457 px (390: 2304) = 2,73 экрана; конец 18358.2 (захват 18410), 390: 17216 (захват 17275) | – | +1617.24px → −1617.24px (390: +697.54 → −697.54); = ±(ширина экрана + ширина ездока)/2: фраза входит из-за правого края и уходит за левый | linear по scrollY: −1.31644 px на px скролла (390: −0.6055) | sweep 100 px + track.json (наклон −1.316 в захвате) |
| 2b | то же | сглаживание | после рывка скролла | – | visible 381–397 ms до 1 % | – | догоняет целевое значение | ease-out, fit easeOutCirc cubic-bezier(0.075,0.82,0.165,1) 774 ms (rmse 0,04) | tp-sh: скачок 16000→16400 |
| 3 | каждая `.reveal-char` | исходное состояние | – | – | – | – | opacity 0.001, transform translate(0%, 50%) scale(1, 1.4) | – | inline style |
| 4 | каждая `.reveal-char` | translateY (%) и scaleY | позиция буквы на экране (пространственная пружина) | s = ширина экрана − x центра буквы (px), s ≤ 0 — исходное состояние | до успокоения ±0,1 %: s ≈ 720 px = 0,50 ширины экрана | «stagger» пространственный: каждая буква по своему x; в захвате ~460 px/s соседние буквы стартуют через 30–60 ms | translateY = 50 % · (1 − y(s)), scaleY = 1 + 0.4 · (1 − y(s)) (= 1 + 0.008 · translateY%) | затухающая пружина по расстоянию: y(s) = 1 − e^(−ζωs)·(cos ω_d s + ζ/√(1−ζ²)·sin ω_d s), ζ = 0.5, ω = 19.8 / ширина экрана рад/px (1440: 0.0138; 390: 0.0505), ω_d = ω·√(1−ζ²). Overshoot 16.3 %: минимум translateY −8.15 %, scaleY 0.935 на s ≈ 295 px (390: ≈ 80 px); второй пик +1.33 % (2.7 %) на s ≈ 560 px; ноль на s ≈ 205 и 475 px | фит 2479 точек (rmse 0,115 % из 50 %), 390: 1628 точек (rmse 0,034 %) |
| 5 | каждая `.reveal-char` | opacity | позиция буквы, u = s / ширина экрана | – | – | – | u ≤ 0.038: 0.001; 0.0625: 0.14; 0.083: 0.45; 0.104: 0.67; 0.125: 0.84; 0.146: 0.96; ≥ 0.163: 1 | кусочно-линейно по таблице (390 даёт те же значения в долях ширины: 0 при 0.04, 1 при 0.155) | бины по 10 px |
| 6 | каждая `.reveal-char` | временное сглаживание | движение ездока | – | visible 762 ms до 1 % после остановки | – | значения #4–#5 догоняют целевые с задержкой | ease-out, fit easeOutCirc 762 ms, остаточный overshoot 1.9 % | tp-sh, буква 7 |
| 6b | то же в захвате (скролл ~460 px/s) | opacity > 0.01 | – | буква начинает проявляться при левом крае x ≈ 1230–1240 px (390: 307–312) | – | – | минимум translateY −7.3 px = −8.1 % высоты 90 (390: −4.1 px = −8.1 % от 50.4), scaleY 0.935, при левом крае x ≈ 1045–1053 (390: 257–260) | – | track.json: слово 1 буквы 1 и 4, слово 3 буква 1, слово 4 буква 1, слово 7 буква 4 |
| 7 | все `.reveal-char` | сброс | сцена скрывается | 18400 (390: 17300) | ступенька | – | → исходное состояние #3 | step | sweep |
| 8 | categories (перекрытие) | выход строк и стрелки | 15901–16550 | – | – | – | см. categories.md #13–#15: строки уезжают вниз, пока фраза въезжает | – | кадры ref-1440 #95–#130 |

Trigger: scroll-linked (#2, #4, #5), с временным сглаживанием (#2b, #6).
Total length (1440): 15901–18410. Last visible change: 18410 (последняя буква фразы уходит за левый край).

## Проверка по track.json захвата (`easing.ts --track … --from-ms --to-ms`)
| element | prop | окно t, ms | delay | visible до 1 % | overshoot | лучший фит |
|---|---|---|---|---|---|---|
| первая буква (`.reveal-word:nth-child(1) .reveal-char:nth-child(1)`, 1440) | translateY | 900–2200 | 83 | 1017 | 16.3 % | по времени при скролле ~460 px/s похоже на cubic-bezier(0.34,1.56,0.64,1) easeOutBack 1017 ms (rmse 0,086); точная модель — пространственная пружина #4 |
| первая буква (1440) | opacity | 900–2200 | 200 | 267 | 0 | ease 347 ms (rmse 0,021) |
| первая буква (390) | translateY | 900–2200 | 117 | 600 | 16.3 % | easeOutBack 600 ms (rmse 0,081): волна короче в 1440/390 раз по px, при той же скорости скролла проходит быстрее |

## Мобильный 390×844: что меняется
- Шрифт 56/50.4, ездок 1005.1×50.4 на y 396.8, ход ±697.54 px; длина хода в экранах та же (2,73).
- Пружина и opacity букв масштабируются шириной экрана (ω·ширина = 19.8 в обоих вьюпортах), поэтому «волна» на мобильном в 3,7 раза короче в px.

## Additions (наше)
- Фраза — наша (одна строка, nowrap). Ход ездока пересчитать по нашей ширине: ±(ширина экрана + ширина фразы)/2, длина хода 2,73 экрана.
- Цвет: оставляем белый текст + mix-blend-mode difference, если фон светлый; иначе наш токен.
- Шрифт Inter Tight 100/500/90 (390: 56/500/50.4).
