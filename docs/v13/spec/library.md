# Spec: library (появление и уход)

## Target / Destination / Fidelity

- Target: https://premotio.com/, секция section.library. Слева (на 390 сверху) наклонная стена карточек. Справа заголовок library__title в 3 строки (на 390 в 2), два абзаца library__copy-1/-2 лесенкой и кнопка app-button.
- Границы (агент структуры): 1440 — 2900–5700 px, 390 — 2700–5300 px. Section.library видима с 3050–3100 до 5800 (1440).
- Destination: клон Tododay v13.
- Fidelity: pixel-faithful по раскладке и движению. Шрифт, цвет и текст наши.

### Стена: наклон — это transform или нет
- library__wall — DOM-заготовка: absolute −115,0, 825×900 (1440), внутри img object-fit cover, натуральный размер 816×760 (webp).
- **transform у стены и картинки нет (none).** «Наклонённая сетка карточек» запечена в картинку.
- В рабочем режиме (WebGL) стену рисует canvas.story-scene: те же 37–39 карточек после раскладки барабана (transition spec, фаза 5). Наклон там — 3D-поза карточек, не CSS.
- DOM-картинка видна как фолбэк. Её opacity анимируется скроллом (строки ниже) и в WebGL-режиме тоже.

## Reference capture

Запуск из `/home/user/tododay`. `capture-gl.ts` — capture.ts с подменой строки рендерера, иначе WebGL-стена не рисуется. На клоне меняются только `--url` и `--out`.

```
C=.reanimate/premotio/_tools/capture-gl.ts ; P=.reanimate/premotio
LT=".library__wall, .library__title .reveal-line:nth-child(1) .reveal-char, .library__title .reveal-line:nth-child(2) .reveal-char, .library__title .reveal-line:nth-child(3) .reveal-word:last-child .reveal-char:last-child, .library__copy-1 .reveal-line, .library__copy-2 .reveal-line, .library__action .app-button, section.library, canvas.story-scene"
# появление (скролл колесом 2600 → 4000)
bun $C --url https://premotio.com/ --out $P/library/ref-1440 --viewport 1440x900 --trigger scroll --wait-before 4500 --pre-js "window.scrollTo(0,2600)" --scroll-to 4000 --scroll-steps 14 --scroll-ms 1400 --duration 4000 --fps 25 --clock virtual --seed 1 --gl --track "$LT"
bun $C --url https://premotio.com/ --out $P/library/ref-390  --viewport 390x844  --trigger scroll --wait-before 4500 --pre-js "window.scrollTo(0,2600)" --scroll-to 4000 --scroll-steps 14 --scroll-ms 1400 --duration 4000 --fps 25 --clock virtual --seed 1 --gl --track "$LT"
# появление при непрерывном скролле от hero (основной источник таймингов заголовка, без прыжка сцены)
bun $C --url https://premotio.com/ --out $P/library/ref-1440-cont --viewport 1440x900 --trigger scroll --wait-before 4500 --pre-js "window.scrollTo(0,600)" --scroll-to 3600 --scroll-steps 30 --scroll-ms 3000 --duration 5000 --fps 25 --clock virtual --seed 1 --track "$LT"
# уход
bun $C --url https://premotio.com/ --out $P/library/ref-1440-exit --viewport 1440x900 --trigger scroll --wait-before 4500 --pre-js "window.scrollTo(0,4800)" --scroll-to 7500 --scroll-steps 27 --scroll-ms 2700 --duration 4500 --fps 25 --clock virtual --seed 1 --gl --track "$LT"
bun $C --url https://premotio.com/ --out $P/library/ref-390-exit  --viewport 390x844  --trigger scroll --wait-before 4500 --pre-js "window.scrollTo(0,4400)" --scroll-to 6800 --scroll-steps 24 --scroll-ms 2400 --duration 4200 --fps 25 --clock virtual --seed 1 --gl --track "$LT"
```

В ref-1440 и ref-390 (pre-js scrollTo 2600) WebGL-сцена в первом кадре ещё в состоянии hero и за 0.2–1.0 с догоняет стену. Тайминги заголовка там совпадают с ref-1440-cont в пределах 20–70 мс, но основной источник — ref-1440-cont.

Важно для захвата ухода: `--pre-js scrollTo` прыгает мимо триггера появления заголовка. Заголовок тогда остаётся скрытым, а его уход не виден. Поэтому уход заголовка снят steady-state пробой: скролл с шагом 50 px от 2600 до 6200, на каждом шаге ожидание и getComputedStyle. Строки и кнопка в exit-захвате видны.

## Lenis

- `duration 0.5 s`, easing `1 − (1 − t)³`. Скраб сглажен поверх Lenis, τ ≈ 120 мс (как в hero).

## Structure (статика)

### 1440×900
| Элемент | Позиция / размер | Шрифт / прочее |
|---|---|---|
| section.library | overflow hidden, высота 900 на экран | фон #f5f5f7 |
| library__wall | absolute −115,0, 825×900 | img object-fit cover, transform none |
| контейнер | grid 12 колонок, padding 0 64, y 208 | текст в колонках с x 841, ширина 535 |
| library__title (h2) | 841,207.8, 453×270 | Inter Tight 100/90, w500, ls normal, цвет rgb(29,29,31); 3 reveal-line (9 + 7 + 4 = 20 символов), char transform-origin 50% 0 |
| library__copy-1 | 841,518, 234×35 (2 строки) | 16/17.6, w600; reveal-line-mask |
| library__copy-2 | 1062,565, 232×35 (2 строки) | то же; лесенка вправо и вниз |
| library__action | 841,652, 169×40 | clip-path inset(−6px) |
| app-button | 169×40 | 15/15, w500, белый текст, подложка rgb(29,29,31), radius 20 (skin 999), isolation isolate |
| app-ruler | 2D canvas 20×690 на x 64 y 111 и x 841 y 105 | линейки (не анимируются в этой сцене) |

z-порядок: canvas.story-scene (стена) под текстом. library__wall (DOM) в потоке секции, под контейнером.

### 390×844 (что меняется)
| Элемент | Значение |
|---|---|
| library__wall | 0,0, 390×473.7, сверху |
| контейнер | с y 473.7, padding 32 16 0 |
| title | 16,505.7, 56/50.4, w500, 2 строки (9 + 11 символов) |
| copy-1 | 16,626.4 (3 строки вместе с copy-2 всего 6) |
| copy-2 | 154,691.2 |
| кнопка | 16,772, 169×40 |

## Timeline: появление

Тип: **по времени, запуск по позиции скролла.** Один timeline стартует при скролле вниз, когда позиция Lenis проходит порог. Дальше он идёт по часам: кнопка доигрывает 1.6 с после остановки скролла.

Порог: 1440 — scrollY 3260 (захват ref-1440-cont: непрерывный скролл 600 → 3600, первый сдвиг первого символа на 3267; в ref-1440 на 3251). 390 — 3060 (первый сдвиг на 3055–3069; steady-state срабатывает между 2950 и 3000).

**Разгон timeline.** Заголовок играет внутренний timeline с равным stagger, но timeScale этого timeline растёт линейно 0 → 1 за 415 мс от старта. Поэтому первые символы стартуют реже и движутся медленнее:
- первый символ доходит до пика за 480 мс, символы 2-й и 3-й строк за 280 мс;
- реальные старты (1440): k0 0, k9 330, k19 500 мс;
- проверка модели по пикам: k0 500, k9 633, k19 783 мс, расхождение ≤ 6 мс.

На 390 то же: k9 на 331 мс.

| Элемент × свойство | Триггер | Старт, мс от порога | Длит., мс | Stagger | from → to | Easing | Примечание |
|---|---|---|---|---|---|---|---|
| title timeline, timeScale | scroll ≥ 3260 (390: 3060) | 0 | 415 | — | 0 → 1 | linear | разгон внутреннего timeline заголовка |
| title char k (0…19), translateY | внутренний timeline | k·15 мс внутреннего времени (реально: k0 0, k9 330, k19 500) | 800 внутреннего (пик на 285, второй экстремум на 570) | 15 мс внутреннего времени, порядок документа | 45 px (50 % строки) → 0; 390: 25.2 → 0 | пружина ζ 0.5, ωn 12.7 rad/s (stiffness 161, damping 12.7, mass 1): overshoot 16.2 % (−7.3 px), второй экстремум +2.7 % (+1.2 px) | форма та же, что у hero (16.3 %), но в 1.35 раза быстрее; начальное состояние translate(0,50%) scale(1,1.4), opacity 0 |
| title char k, scaleY | то же | то же | 800 внутр. | то же | 1.4 → 1 (минимум 0.935) | та же пружина | origin 50% 0 |
| title char k, opacity | то же | старт символа + 100 внутр. | 200 внутр. | то же | 0 → 1 | sine.out | |
| copy-1 строки, translateY | тот же timeline (timeScale уже 1) | 1440: +617 (390: +573) | 500 | 0 / 33 мс между строками | 21.11 → 0 px | power4.out = cubic-bezier(0.23,1,0.32,1) (RMSE 0.001; power3.out 410 мс почти так же) | внутри reveal-line-mask |
| copy-1 строки, opacity | то же | то же | 560 | то же | 0 → 1 | power4.out | |
| copy-2 строки, translateY / opacity | тот же | 1440: +717 (390: +662) | 510 / 580 | 33 мс | 21.11 → 0 / 0 → 1 | power4.out | |
| кнопка, translateY | тот же | 1440: +933 (390: +856) | 770 | — | 44 → 0 px (110 % от 40) | expo.out = cubic-bezier(0.16,1,0.3,1) (RMSE 0.0025) | |
| кнопка, opacity | тот же | то же | 870 | — | 0 → 1 | expo.out | |
| library__wall (DOM), opacity | scrub | 1440: 2700 | до 3650 | — | 0 → 1: 0.062 (2900), 0.352 (3100), 0.815 (3300), 1 (3650) | power2.inOut | 390: 2600 → 3395: 0.046 (2697), 0.158 (2807), 0.337 (2901), 0.61 (2998), 0.818 (3097), 0.935 (3196), 0.987 (3296) |
| WebGL-стена | scrub | 2800 | до 3300 | — | раскладка барабана в стену | см. transition spec, фаза 5 | 390: 2740–3290 |

## Timeline: уход (scrub, px от начала документа, 1440)

| Элемент × свойство | Триггер | Старт, px | Длит., px | Stagger | from → to | Easing | Примечание |
|---|---|---|---|---|---|---|---|
| кнопка, translateY | scrub | 5230 | 210 | — | 0 → 44 px | power2.in (RMSE 0.003) | уходит первой |
| кнопка, opacity | scrub | 5250 | 200 | — | 1 → 0 | power2.in | |
| copy-2 строки (2), translateY / opacity | scrub | 5360 | 180 / 190 | 0 | 0 → 21.11 / 1 → 0 | power2.in | второй абзац уходит раньше первого |
| copy-1 строки (2), translateY / opacity | scrub | 5410 | 180 / 190 | 0 | 0 → 21.11 / 1 → 0 | power2.in | |
| title char k (0…19), translateY | scrub | start_k = 5360 − 7.9·k | 430 | обратный, −7.9 px на символ (последний уходит первым) | 0 → 45 px | power1.in (RMSE 0.0027) | тот же приём, что у hero |
| title char k, scaleY | scrub | start_k | 430 | то же | 1 → 1.4 | power1.in | |
| title char k, opacity | scrub | 5550 − 7.9·k | 160 | то же | 1 → 0 | power1.in | |
| library__wall (DOM), opacity | scrub | 5160 | 630 | — | 1 → 0 | power2.inOut (RMSE 0.0004) | |
| WebGL-стена | scrub | 5800 | до 7300 | — | стена распадается, карточки улетают вправо-вверх | — | следующая сцена (library→categories) |
| section.library, visibility | scroll | 5800 | 0 | — | visible → hidden | step | |

### 390 (уход)
Измерено steady-state пробой с подменой рендерера (шаг 50 px, 2600–5800) и подтверждено захватом ref-390-exit.

| Элемент × свойство | Старт, px | Длит., px | Stagger | from → to | Easing |
|---|---|---|---|---|---|
| кнопка, translateY / opacity | 4870 | 220 | — | 0 → 44 / 1 → 0 | power3.in (RMSE 0.002) |
| copy-2 строки (3), translateY / opacity | 5000 | 200 | 0 | 0 → 21.11 / 1 → 0 | power2.in (RMSE 0.0012) |
| copy-1 строки (3), translateY / opacity | 5050 | 200 | 0 | 0 → 21.11 / 1 → 0 | power2.in (RMSE 0.0016) |
| title char k (0…19), translateY / scaleY | 5020 − 6.8·k | 410 | обратный, −6.8 px на символ (k19 4890) | 0 → 25.2 / 1 → 1.4 | power1.in (RMSE 0.002) |
| title char k, opacity | 5210 − 6.8·k | 150 | то же | 1 → 0 | sine.in |
| library__wall (DOM), opacity | 4840 | 590 | — | 1 → 0 | power2.inOut |

Появление на 390 в steady-state: заголовок срабатывает между 2950 и 3000. В захвате колесом первый сдвиг виден на 3055–3069: к порогу добавляется задержка timeline ≈ 60 мс.

## Style facts

- Заголовок Inter Tight 100/90 w500 (390: 56/50.4), цвет rgb(29,29,31) на #f5f5f7. Деление line → word → char.
- Абзацы 16/17.6 w600, маска строки (overflow clip + clip-path inset(0 −2.4px −3.2px)).
- Кнопка: 40 px высота, radius 20 / 999, подложка rgb(29,29,31), текст белый 15/15 w500, обёртка с clip-path inset(−6px), чтобы кнопка выезжала из-под маски снизу.

## Additions (наше)

- Текст заголовка, абзацев и кнопки наш. Stagger заголовка: 15 мс внутреннего времени на символ при разгоне timeScale 0 → 1 за 415 мс, независимо от числа символов.
- Карточки стены — наши скрины Tododay. Фолбэк-картинка стены рендерится из нашей же WebGL-сцены (кадр стены), без картинки premotio.
- Шрифт Inter Tight, цвета по палитре Tododay.
