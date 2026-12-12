# Spec: hero (загрузка + уход при скролле)

## Target / Destination / Fidelity

- Target: https://premotio.com/, первый экран (hero) вместе с анимацией загрузки (app-loader → nav → заголовок → абзацы) и уход hero при скролле 0–650 px.
- Destination: клон Tododay v13 (наша вёрстка, Inter Tight, наши текст и цвета).
- Fidelity: pixel-faithful по раскладке и движению. Шрифт, цвет и текст наши (см. Additions).
- Границы сцены (1440×900 и 390×844): hero 0–600 px скролла; полностью скрыт (`visibility: hidden` на section.hero) с 650 (1440) / 620 (390).

## Reference capture

Запуск из `/home/user/tododay`. Обёртка `.reanimate/premotio/_tools/capture-gl.ts` добавляет init script: снимает `failIfMajorPerformanceCaveat` в `getContext` и подменяет `getParameter(0x9246/0x9245)` на «аппаратный» рендерер. Без неё canvas.story-scene на программном WebGL (SwiftShader) не стартует, и вместо кольца карточек пустой фон. Остальные аргументы те же, что у capture.ts. На клоне меняются только `--url` и `--out`.

```
C=.reanimate/premotio/_tools/capture-gl.ts ; P=.reanimate/premotio
HL=".app-loader__mark, .app-loader__count, .app-nav__bar, .app-nav__right .app-button, .hero__title-group-1 .reveal-line:nth-child(1) .reveal-char:nth-child(1), .hero__title-group-1 .reveal-line:nth-child(2) .reveal-char:last-child, .hero__title-sub-3 .reveal-char, .hero__title-sub-4 .reveal-char, .hero__marquee, .hero__marquee-track, .hero__text-1 .reveal-line, .hero__text-2 .reveal-line, .hero__text-3 .reveal-line, canvas.story-scene"
HT=".hero__title-group-1 .reveal-line:nth-child(1) .reveal-char:nth-child(1), .hero__title-group-1 .reveal-line:nth-child(2) .reveal-char:last-child, .hero__title-sub-3 .reveal-char, .hero__title-sub-4 .reveal-char, .hero__marquee, .hero__text-1 .reveal-line, .hero__text-2 .reveal-line, .hero__text-3 .reveal-line, .app-nav__bar, section.hero"
# загрузка
bun $C --url https://premotio.com/ --out $P/hero/ref-1440 --viewport 1440x900 --trigger load --duration 6000 --fps 30 --clock virtual --seed 1 --track "$HL"
bun $C --url https://premotio.com/ --out $P/hero/ref-390  --viewport 390x844  --trigger load --duration 6000 --fps 30 --clock virtual --seed 1 --track "$HL"
# уход при скролле
bun $C --url https://premotio.com/ --out $P/hero/ref-1440-exit --viewport 1440x900 --trigger scroll --wait-before 4500 --scroll-to 900 --scroll-steps 9 --scroll-ms 900 --duration 2500 --fps 25 --clock virtual --seed 1 --track "$HT"
bun $C --url https://premotio.com/ --out $P/hero/ref-390-exit  --viewport 390x844  --trigger scroll --wait-before 4500 --scroll-to 900 --scroll-steps 9 --scroll-ms 900 --duration 2500 --fps 25 --clock virtual --seed 1 --track "$HT"
# листы
bun .claude/skills/reanimate/scripts/sheet.ts $P/hero/ref-1440 --every 6 --cols 6 --per-sheet 36 --width 240
```

Шкала времени ниже: мс от начала навигации в захвате с WebGL (`t` в track.json ref-1440). В захвате без подмены рендерера всё идёт на 88–99 мс раньше, а относительные интервалы не меняются. Для клона важны интервалы от первого события (старт счётчика).

Steady-state скраб ухода дополнительно снят probe-скриптом: scrollTo(y), ожидание, затем getComputedStyle с шагом 10 px. Скрипт временный и лежит вне репозитория.

## Lenis (общий для всех сцен)

- Колесо: `duration 0.5 s`, easing `1 − (1 − t)³`, wheelMultiplier 1. Измерено: шаг колеса 100 px затухает по кадрам до 90, 81, 73, 65 px…; хвост до 1 px ≈ 417 мс.
- Скраб-анимации идут не по сырому scrollY, а с дополнительным сглаживанием. Оно эквивалентно фильтру первого порядка с τ ≈ 120 мс поверх позиции Lenis (подбор по уходу hero: RMSE 0.041 при τ 120 против 0.129 без сглаживания и 0.070 при τ 200). В GSAP это ближе всего к `scrub: ~0.3`.
- Корневой font-size = 16·ширина/1440 при ширине > 1024. Все px в этом spec даны для 1440 и 390 как измерены.

## Structure (статика)

### 1440×900
| Элемент | Позиция / размер | Прочее |
|---|---|---|
| app-loader (ground) | fixed, 0,0, 1440×900, z 200 | фон #f5f5f7 |
| app-loader__mark | 688,418, 64×64 (центр вьюпорта) | |
| app-loader__count | y 498, высота 15, по центру | шрифт «Loader Digits» 500, цифры в клипе высотой 15 |
| app-nav__bar | 16 px от краёв, логотип-марка 87,37, 22×22 | фон rgba(255,255,255,.5), backdrop-filter blur(10px), radius 999, overflow clip, padding 0 8 0 22 |
| app-nav кнопка (app-button) | справа в баре, высота 40 | |
| hero__container | flex column, padding 129 64 25, z 2 | mix-blend-mode: difference, color #f5f5f7 (над карточками текст инвертируется) |
| hero__title | 64,129, 1312×180 | Inter Tight 100/90 px, w500, ls normal, padding 0 3 0 2 |
| hero__title-group-1 | 66,129, 417×180, align start | две reveal-line по 90 |
| hero__title-group-2 | 903,129, 470×180, align right | вторая строка содержит marquee «(…)» |
| reveal-char | inline-block, white-space nowrap | transform-origin 50% 0 |
| hero__marquee | clip-path inset(−50px 0) | слово продублировано, padding-right 25 px |
| hero__texts | 425,745, 590×130, gap 12 | лесенка вправо |
| hero__text-1 | 425,745, 278×53 (3 строки) | 16/600/17.6 |
| hero__text-2 | 647,810, 257×35 (2 строки) | |
| hero__text-3 | 869,857, 146×18 (1 строка) | |
| reveal-line-mask | overflow clip, clip-path inset(0 −2.4px −3.2px) | маска строки абзаца |
| canvas.story-scene | fixed 0,0, 1440×900, WebGL2, под hero__container | кольцо карточек, см. transition spec |
| scroll-ruler | x 1426, 14×900, 2D canvas | |

z-порядок снизу вверх: body #f5f5f7 → canvas.story-scene → hero__container (z 2, difference) → nav → app-loader (z 200).

### 390×844 (что меняется)
| Элемент | Значение |
|---|---|
| app-loader__mark | 163,390, 64×64 (центр вьюпорта по тому же правилу), count y 470 |
| nav | 16,16, 358×56; прячется на −72 (на 1440 на −76) |
| hero__container | padding 104 16 32 |
| hero__title | 16,104, 358×209.6, 56/50.4 px, w500 |
| group-1 | 16,104, 233.5×100.8 |
| group-2 | 110.8,212.8, 263.2×100.8 |
| marquee | padding-right 14 px |
| hero__texts | 16,664.8, 358×147.2 |
| text-1 / 2 / 3 | 16,664.8 236×52.8 (3 строки) / 122,729.6 230×52.8 (3 строки) / 228,794.4 146×17.6 (1 строка) |
| scroll-ruler | x 376 |

## Timeline: загрузка (trigger load, мс от навигации, 1440)

| Элемент × свойство | Триггер | Старт, мс | Длит., мс | Задержка | Stagger | from → to | Easing | Примечание |
|---|---|---|---|---|---|---|---|---|
| loader count, число | load | 140 | 1220 | — | — | 0 → 100 | linear | шрифт цифр Loader Digits 500 |
| loader count, цифры translateY | count = 100 | 1621 | 450 | 260 после 100 | 25 мс по цифрам | 0 → −20.25 px (−135 % от 15) | power3.out = cubic-bezier(0.165,0.84,0.44,1) | уходят за клип счётчика |
| loader count, цифры scaleY | то же | 1621 | 450 | — | 25 мс | 1 → 1.3 | power3.out | |
| loader ground, display | старт полёта mark | 1772 | 0 | — | — | block → none | step | |
| loader mark, translate + scale | после цифр | 1772 | 900 | 150 после старта цифр | — | центр (688,418, 64) → rect логотип-марки nav (87,37, 22); scale 1 → 0.344 | power3.inOut = cubic-bezier(0.77,0,0.175,1) | RMSE 0.0007–0.0012 |
| app-nav__bar, translateY | вместе с mark | 1772 | 450 | — | — | −76 → 0 px | cubic-bezier(0.16,1,0.3,1) (CSS transition transform .45s) | |
| nav logo / ссылки / sign-in, visibility | конец полёта mark | 2671 | 0 | — | — | hidden → visible | step | mark подменяется логотипом; loader удаляется из DOM |
| nav кнопка, translateY (установка) | удаление loader | 2570 | 0 | — | — | → +44 px (110 % от 40) | step | |
| nav кнопка, translateY | | 2883 | 700 | — | — | 44 → 0 px | power3.out | RMSE 0.0007 |
| title reveal-char, translateY | после nav | 2379 (первый символ) | ≈1150 до успокоения | — | 20.8 мс, порядок документа, 27 элементов (L1 8, L2 7, правая L1 3+4, правая L2 «it», «(», marquee одним элементом, «)») | 50 % высоты строки (45 px) → 0 | пружина ζ 0.5, ωn 9.3 rad/s (stiffness 86.5, damping 9.3, mass 1); overshoot 16.3 % (−7.33 px) на +383 мс, второй экстремум +2.7 % (+1.2 px) на +766, успокоение ≈1150 мс | ближайший беззье по easing.ts: easeOutBack 950 мс (RMSE 0.086) |
| title reveal-char, scaleY | то же | 2379 | ≈1150 | — | 20.8 мс | 1.4 → 1 | та же пружина (минимум 0.935) | transform-origin 50% 0 |
| title reveal-char, opacity | то же | старт символа +110 | 235 | 110 | 20.8 мс | 0 → 1 | sine.out = cubic-bezier(0.61,1,0.88,1) (RMSE 0.007) | |
| hero__marquee-track, translateX | сразу, бесконечно | 0 | 3000 цикл | — | — | 0 → −50 % | linear, infinite | CSS-анимация |
| hero__text-1 строки, translateY | после заголовка | 2972 | 670 | — | 33 мс внутри абзаца | 120 % (21.11 px) → 0 | power3.out | строки внутри reveal-line-mask |
| hero__text-1 строки, opacity | то же | 2972 | 730 | — | 33 мс | 0 → 1 | power3.out | |
| hero__text-2 строки, translateY / opacity | | 2972 + 148 | 670 / 730 | 148 от text-1 | 33 мс | 21.11 → 0 / 0 → 1 | power3.out | |
| hero__text-3 строка, translateY / opacity | | 2972 + 286 | 670 / 730 | 286 от text-1 | — | 21.11 → 0 / 0 → 1 | power3.out | |
| canvas.story-scene, кольцо | | ≈2600 (появление) | непрерывно | — | — | вращение по времени | — | единственное, что в hero движется само без скролла (за 1.5 с меняется 32 % пикселей); детали в transition spec |

Начальное состояние символов до старта: opacity 0, `translate(0, 50%) scale(1, 1.4)`, transform-origin 50% 0. Строк абзацев: opacity 0, translateY 120 %.

html-классы по ходу загрузки: `is-loading` → `is-landing` → без класса.

### 390 (загрузка)
- Те же длительности, кривые и stagger.
- Первый символ стартует на 2416 мс.
- Сдвиг символов 50 % от 50.4 = 25.2 px, overshoot −4.10 px (те же 16.3 %).
- Первая строка абзацев стартует на 2988. Строки по абзацам 3 + 3 + 1: text-1 на 0 / 33 / 66, text-2 на 148 / 181 / 214, text-3 на 286 мс от первой строки.
- Nav прячется на −72, translateY nav −72 → 0.
- Mark летит в rect логотип-марки nav (брать getBoundingClientRect на клоне).

## Timeline: уход при скролле (trigger scroll, scrub, px от начала документа)

| Элемент × свойство | Триггер | Старт, px | Длит., px | Stagger | from → to | Easing | Примечание |
|---|---|---|---|---|---|---|---|
| title reveal-char i (0…26 по документу), translateY | scrub | start_i = max(122, end_i − 380) | до end_i = 642 − 6.77·i | обратный: −6.77 px на символ, последний уходит первым | 0 → 45 px | power1.in = cubic-bezier(0.55,0.085,0.68,0.53) | |
| title reveal-char i, scaleY | scrub | start_i | до end_i | то же | 1 → 1.4 | power1.in | origin 50% 0 |
| title reveal-char i, opacity | scrub | start_i + 170 | 140 | то же | 1 → 0 | sine.in = cubic-bezier(0.12,0,0.39,0) | |
| hero__texts строки 1…6, translateY | scrub | 272, 256, 250, 220, 208, 174 | 178 | обратный, последняя строка первой | 0 → 21.11 px | power2.in = cubic-bezier(0.55,0.055,0.675,0.19) | |
| hero__texts строки, opacity | scrub | старт строки − 16 | 195 | то же | 1 → 0 | power2.in | |
| section.hero, visibility | scroll | 650 | 0 | — | visible → hidden | step | между 640 и 660 |
| app-nav__bar, translateY | направление скролла | первый скролл вниз | 450 мс | — | 0 → −76 px; вверх обратно | cubic-bezier(0.16,1,0.3,1) | по времени, не scrub |
| canvas.story-scene | scroll | 0 | см. transition | — | кольцо разлетается | — | transition spec |

Все скраб-значения проходят через Lenis и сглаживание τ ≈ 120 мс.

### 390 (уход)
| Элемент × свойство | Старт, px | Длит., px | from → to | Easing |
|---|---|---|---|---|
| reveal-char i, translateY / scaleY | start_i = max(118, end_i − 355), end_i = 603 − 6.4·i | до end_i | 0 → 25.2 px / 1 → 1.4 | power1.in |
| reveal-char i, opacity | start_i + 160 | 130 | 1 → 0 | sine.in |
| строки абзацев 1…7, translateY | 254, 244, 234, 210, 200, 190, 166 | 165 | 0 → 21.11 px | power2.in |
| строки абзацев, opacity | старт − 15 | 180 | 1 → 0 | power2.in |
| section.hero, visibility | 620 | 0 | visible → hidden | step |
| app-nav__bar | первый скролл вниз | 450 мс | 0 → −72 px | cubic-bezier(0.16,1,0.3,1) |

Опорные точки 390 по измерению: символ i=0 уходит 248→603, символ i=26 уходит 118→438. Все длины ухода ≈ длины 1440 × 844/900.

## Style facts

- Шрифты: «Inter Tight» 100–900 (заголовок w500, абзацы w600) и «Loader Digits» 500 (только счётчик лоадера).
- body background #f5f5f7, основной текст rgb(29,29,31). Текст hero #f5f5f7 с mix-blend-mode: difference: на светлом фоне он тёмный, над карточками светлый.
- Заголовок 1440: 100/90, ls normal. 390: 56/50.4.
- Абзацы: 16/17.6, w600. На 390 тот же размер.
- Деление текста: line → word → char (inline-block). Маска строки абзаца: overflow clip плюс clip-path inset(0 −2.4px −3.2px), чтобы не резались выносные элементы.

## Additions (наше)

- Текст заголовка, абзацев и marquee наш. Число символов и строк будет другим, поэтому stagger считать по фактическому числу символов: 20.8 мс на символ, порядок документа, marquee одним элементом.
- Шрифт Inter Tight (как у референса). Цифры лоадера тоже Inter Tight, tabular-nums.
- Цвета и логотип наши. Лоадер-марка 64×64 летит в нашу логотип-марку nav.
- Карточки в кольце WebGL наши (картинки Tododay).
