# v13 — токены premotio.com (референс)

Источник: скилл `extract-design-system` (`--extract-only`) и собственный проход getComputedStyle по всем узлам на 21 позиции скролла (шаг 2500 px) при 1440×900 и 390×844, плюс значения custom properties с `:root`.
Сырые данные (в .gitignore): `.extract-design-system/raw.json`, `.extract-design-system/normalized.json`, `.reanimate/premotio/structure/tokens-1440.json`, `tokens-390.json`.
Это числа референса; в Tododay свои цвета и тексты (раздел Additions в spec сцен).

## 0. Запуск скилла

- Команда: `npx -y extract-design-system https://premotio.com/ --extract-only` из /home/user/tododay.
- Первый запуск упал: `browserType.launch: Executable doesn't exist at /opt/pw-browsers/chromium_headless_shell-1259/chrome-headless-shell-linux64/chrome-headless-shell` (dembrandt тянет Playwright, которому нужна сборка 1259; установлена 1243, `playwright install` по брифу запрещён).
- Обход без установки: каталог-алиас в scratchpad с симлинками `chromium_headless_shell-1259 → /opt/pw-browsers/chromium_headless_shell-1243`, `chromium-1259 → chromium-1243` и `PLAYWRIGHT_BROWSERS_PATH` на него. Второй запуск прошёл: «Saved 2 palette colors… Fonts detected: Inter Tight».
- Ограничения вывода скилла: `normalized.json` дал primary rgb(255,255,255), secondary transparent, пустые radius и shadows; все размеры в raw.json в 1,333 раза больше, чем при 1440 (например H1 133,333 px). Причина измерена: корневой font-size = 16·(ширина/1440) при ширине > 1024 (1920 → 21,33 px). Поэтому таблицы ниже взяты из собственного прохода при 1440 и 390; из скилла взяты только совпадающие по составу списки (рамки, тени, брейкпоинты).

## 1. Масштаб

| Ширина вьюпорта | font-size html | H1 |
|---|---|---|
| 1920 | 21,333 px | 133,333 px |
| 1440 | 16 px | 100 px |
| 1280 | 14,222 px | 88,889 px |
| 1024 | 16 px | 80 px (планшетный размер) |
| 768 | 16 px | 80 px |
| 390 | 16 px | 56 px (мобильный размер) |

Все размеры заданы в rem; выше 1024 px вся вёрстка масштабируется пропорционально ширине относительно 1440.

## 2. Цвета (значения custom properties на :root, совпадают на 1440 и 390)

| Роль | Значение | Где замечено |
|---|---|---|
| фон страницы | #f5f5f7 | body, story__stage, handoff |
| основной текст / тёмные кнопки | #1d1d1f | 8154 текстовых узла; фон app-button__skin |
| текст на тёмном | #ffffff | подписи кнопок, активные переключатели |
| текст на медиа | #f5f5f7 | заголовки поверх WebGL |
| стекло | rgba(255,255,255,.5) | nav bar, кнопка меню |
| тонкая линия | rgba(29,29,31,.1) | рамки nav, разделители пунктов цен |
| приглушённый текст | #6e6e73 | примечания цен, fine print |
| вторичный текст | rgba(29,29,31,.8) | описания шагов customization |
| рамка | #e5e5ea | трек handoff, поле Amount |
| трек | #ededf0 | — |
| поле | #f0f0f2 | заливка Amount |
| риска линейки | #d9d9d9 | scroll-ruler (в canvas rgb(216,216,216)) |
| скрим | rgba(0,0,0,.2) | distortion__scrim |
| сцена / инверсный фон | #000000 | footer |
| инверсный текст | #f5f5f7 | footer |
| инверсный приглушённый | #98989d | заголовки колонок футера |
| инверсная рамка | #2c2c2e | объявлен на :root |
| белые поверхности | #ffffff | карточки цен, app-switch, плашка cookies, капсула handoff |
| серый тумблер | #d9d9d9 (rgb(217,217,217)) | app-toggle |
| кнопка вторичная | rgb(239,239,239) | app-button |

## 3. Шрифт

- Семейство: `"Inter Tight"` (вариативный, 100–900), fallback-цепочка с метриками под BlinkMacSystemFont / Segoe UI / Helvetica Neue / Arial / Noto Sans, затем sans-serif. Второй загруженный шрифт: «Loader Digits» 500 (цифры загрузчика).
- letter-spacing: normal во всех текстовых узлах. text-transform: none.

Шкала (измерено; число узлов — по 21 позиции скролла):

| Роль (по :root) | 1440: размер / вес / line-height | 390 | Примеры узлов |
|---|---|---|---|
| H1 (6,25rem; моб. 3,5rem; планш. 5rem) | 100 / 500 / 90 (0,9) | 56 / 500 / 50,4 | заголовки сцен, pricing, start |
| H1-цифры | 100 / 500 / 100 (1,0) | 56 / 500 / 56 | цены `price-roll` |
| H2 (3,25rem; моб. 2rem; планш. 2,75rem) | 52 / 500 / 52 | 32 / 500 / 32 | customization__more, pricing__claim, строка футера |
| H3 (2,25rem; моб. 1,5rem; планш. 1,875rem) | 36 / 500 / 36 | 24 / 500 / 24 | названия шагов customization |
| control (1,75rem) | 28 / 500 / 35 (1,25) | 15 / 500 / 18,75 | подписи app-switch в distortion |
| value (1,3125rem) | 21 / 600 / 21 | 12 / 600 / 12 | значение Amount |
| paragraph (1rem) | 16 / 600 / 17,6 (1,1) | 16 / 600 / 17,6 | абзацы всех сцен |
| link / button M | 16 / 500 / 16 | 16 / 500 / 16 | ссылки футера, кнопки цен, капсула handoff |
| label (0,9375rem) | 15 / 500 / 15 | 15 / 500 / 15 | nav, кнопки, подписи, чат agents |
| consent title | 17 / 600 / 25,5 | 17 / 600 / 25,5 | плашка cookies |
| sr-only h2 | 24 / 700 / 26,4 | 24 / 700 / 26,4 | скрытые заголовки |
| meta (0,75rem) | 12 | 12 | объявлен, в видимых узлах не встречен |
| body (1,0625rem) | 17 | моб. 16 | объявлен; видимые абзацы — 16 |

## 4. Отступы и сетка

- Шкала :root (rem → px при 16): 2, 4, 6, 8, 10, 12, 14, 16, 20, 22, 28, 32, 36, 40, 48, 52, 64.
- Встречено в gap/padding: gap 8, 10, 12, 14, 20, 22, 28, 36, 40, 52, 64; padding 8 16 (тосты), 12 20 (пузыри, капсула), 20 (шаги), 28 (карточки цен), 32 64 64 (pricing), 64 64 32 (footer), 96 0 (library), 129 64 25 (hero).
- Ширина макета 1440 (90rem), контент 1312 (82rem), поле max(4rem, safe-area) = 64; на 390 поле 16 (1rem).
- Колонки 12, gutter 20 (1,25rem); на ≤ 640: 6 колонок, gutter 12 (0,75rem).
- Абзацный отступ (indent-paragraph): 112 px (7rem).
- Размеры: nav 56 (3,5rem); кнопки S 32, M 40, L 52.

## 5. Радиусы

| Токен / узел | 1440 | 390 |
|---|---|---|
| xs | 6 | 6 |
| s | 8 (agents__thumb) | 8 |
| card | 10 (categories__card) | 10 |
| m | 12 | 12 |
| l | 16 (поле чата, тосты, кнопка-скин) | 16 |
| xl | 20 (карточки цен, чат, кнопки-скин) | 20 |
| pill | 999 (nav bar, кнопки, app-switch, треки) | 999 |
| круг | 50 % (свотчи, кольцо выбора) | 50 % |
| прочие измеренные | 26 (app-button__skin), 22 (плашка cookies), 20,05 (customization__picture), 30,303 (экран handoff), 6 (agents__outline) | 26; плашка cookies 20 20 0 0; customization__picture 8,77–9,48 |

## 6. Тени, рамки, фильтры

| Что | Значение |
|---|---|
| caption (пузыри, app-switch, плашка cookies) | 0 8px 24px rgba(29,29,31,.12) |
| card glow (превью categories) | 0 6px 14px −8px rgba(255,255,255,.35) |
| small (Amount, ручка тумблера) | 0 2px 4px rgba(0,0,0,.08) |
| экран handoff | 0 3,03px 6,06px rgba(0,0,0,.08) |
| inset hairline (свотчи) | inset 0 0 0 1px rgba(29,29,31,.1) |
| рамка hairline | 1px solid rgba(29,29,31,.1) — nav bar, кнопка меню |
| рамка тёмная | 1px solid #1d1d1f — номер шага, кольцо выбора |
| рамка пунктир | 1px dashed #1d1d1f — контуры форматов export, agents__outline |
| разделитель пунктов цен | border-top 1px rgba(29,29,31,.1) |
| backdrop-filter | blur(10px) — nav bar, кнопка меню (токен blur-glass 1,25rem объявлен) |
| filter | не используется |

## 7. Длительности и кривые

CSS-переходы (все прочие узлы — `all 0s`):

| Узел | Свойство | Длительность | Кривая |
|---|---|---|---|
| app-nav__bar (прятать/показывать) | transform | 0,45 s | cubic-bezier(0.16, 1, 0.3, 1) |
| app-toggle__knob | transform | 0,35 s | cubic-bezier(0.16, 1, 0.3, 1) |
| app-toggle__fill | clip-path | 0,35 s | cubic-bezier(0.16, 1, 0.3, 1) |
| app-menu-button__bar | transform | 0,2 s | cubic-bezier(0.16, 1, 0.3, 1) |
| handoff-layer__fill | transform | 0,12 s | linear |

CSS-анимации (@keyframes, всего 4):

| Анимация | Узел | Длительность | Кривая |
|---|---|---|---|
| бегущее слово hero | hero__marquee-track | 3 s, бесконечно | linear |
| бегущее слово start | start__marquee-track | 3 s, бесконечно | linear |
| покачивание пузырей | agents__caption--0 / --1 / --2 | 2,8 / 3,3 / 3,0 s | ease-in-out |
| мигание каретки | agents__caret | 1,06 s | steps(1) |

Скролл (Lenis 1.3.26, замер): wheel — 0,5 s, кривая 1−(1−t)³ (≈ cubic-bezier(0.33, 1, 0.68, 1)); тач — инерция 0,041 остатка за кадр. Подробно: structure.md, раздел 7.

Анимации раскрытия текста (reveal-line / reveal-word / reveal-char), сцены и WebGL ведёт JS (GSAP 3.15.0, тикер GSAP); в computed style их кривые не видны, они снимаются в spec каждой сцены.

## 8. Брейкпоинты (media-запросы в CSS)

`width ≤ 1024`, `≤ 768`, `≤ 640`, `≤ 640 and aspect-ratio ≤ 1/1`, `≤ 460`, `< 390`, `< 800 or (≤ 1024 and height < 600)`, `≤ 1024 and height < 948`, `≤ 1024 and height ≥ 608`, `640 < width ≤ 1024 and height < 608`, `≤ 1024 and aspect-ratio > 1/1 (and height < 620 / < 300)`, `≤ 768 and aspect-ratio > 1/1 and height < 620`, `≥ 1100 and hover and pointer: fine and no-preference` (десктопные эффекты наведения), `prefers-reduced-motion: reduce`.
Скилл дополнительно перечислил 300, 600, 608, 620, 800, 948, 1100 px.

## 9. Что не снято
- Значения кривых JS-анимаций (GSAP) — не видны через getComputedStyle; это часть spec сцен.
- Цвета внутри WebGL-кадров (фото карточек) — не токены, не переносим.
