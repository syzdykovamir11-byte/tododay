# Tododay — дизайн-направление

## Выбранная композиция
Теплый ivory фон, коралловые смысловые поля, navy текст и CTA. Асимметричный hero: слева краткий оффер и основной CTA, справа один пропорциональный телефон. Структура: hero → sticky демонстрация пяти продуктивных режимов → синхронизация phone/laptop → возможности и тарифы → FAQ → финальный CTA. Оформление редакционное, whitespace и типографика задают иерархию.

## Шрифт и отступы
Manrope с локальной загрузкой 400/500/600/700; system UI для скриншотов продукта. Заголовки 72/76 desktop, 40/44 mobile; h2 48/54 → 32/38; h3 24/30; body 18/28 → 17/26; labels 12/16. Без 300 weight и без крайне плотного tracking. Display tracking −0.04em, body −0.015em, labels 0.04em. Ограничить body до 55–65ch.
Шкала: 4, 8, 12, 16, 24, 32, 48, 64, 96, 128. Контейнер 1200px, gutters 24 mobile / 40 desktop. Межсекционные отступы 96–128 desktop / 64–80 mobile. CTA высота 52–56, padding-x 24, gap 12; touch targets 44px.

## Цвета
Canvas #F7F5F0; surface #FFFFFF; soft coral #F4ACA3; ink #20384C; muted #56616A; accent/CTA #244B69; border #DADDD9. Проверить реальный контраст. Внутри макетов: однотонные #FFFDF9 поверхности, #D7634F priority, #48677D completed, #6B795E habits. Не окрашивать каждую карточку.

## Phone
Одна геометрия для всех phone: ratio 393/852, width 300–320 desktop / 260–280 mobile. Черно-графитовый титан frame 8–10px, radius 46, screen 38, hairline edge highlight, физически правдоподобные боковые клавиши и маленький island. Не растягивать телефон по высоте контейнера. Не использовать transform scaleX/scaleY. Без избыточного 3D skew. В hero устойчивый rotateZ −4°, в scroll только rotateY ±9°, rotateZ ±2°, screen читаем большую часть пути. Мягкая ambient тень только у физического устройства.

## Продуктивные режимы виджетов
1. День: дата и «3 главных дела», задачи с контекстом/временем и одной next action; вертикальная повестка 09:30, 11:00, 14:30; компактная сводка 4/7 выполнено + свободно 1ч 20м. Смысл — видно, что делать дальше.
2. Фокус: активная цель, timer 24:08, 2/4 sessions, «Дизайн главного экрана», следующий шаг и queue из 2 задач; маленькая «Не беспокоить» строка. Не декоративный большой круг, а полезный remaining time.
3. Привычки: 7-day matrix с 3–4 привычками, недели 5/7 и streak, low-key weekly progress. Избегать случайных десятков чекбоксов без labels.
4. Бюджет: остаток 42 800 ₸, недельный лимит, расходы по 3 категориям и 2 последних транзакции; тонкие полосы с подписанными значениями. Демоданные должны выглядеть согласованно.
5. Обзор: 12/16 задач, 6ч 40м focus, 4/5 habits, недельный bar-chart с подписанной осью или текущей датой; блок «Следующая неделя» с 2 планами. Продуктовые демочисла допустимы, маркетинговые claims выдумывать нельзя.
Каждый режим: 1 доминирующий виджет, 1 supporting, 2 compact metrics. Все цифры tabular-nums. Строки 32–36px, 12–14px type; подписи не мельче 11px внутри screenshot. Статус всегда текст+иконка, не только цвет.

## Laptop
Экран 16:10, bezel 10–14px, radius 18/10, тонкая camera dot, graphite frame и silver base 4–8px с trackpad lip. Внутри правдоподобная app: sidebar 18–20%, toolbar, центральный today board и правая agenda. Один масштаб продукта, читаемый main heading. Phone располагается сбоку и перекрывает base, но не контент. Для narrow mobile laptop может уменьшаться whole uniformly, а подпись остается снаружи и читабельна.

## Motion
GSAP ScrollTrigger c scrub 0.7–1.0 в одной sticky демонстрации. Один travel путь и 5 четких остановок; смена widget content crossfade 180–240ms + translateY 8px. Независимые out/in сцены не должны проваливаться в пустой экран. Поворот phone симметричный от −9 до +9deg и обратно. Нативный скролл, без hijack и global smooth-scroll. Intro reveal 16px / 400ms один раз. При prefers-reduced-motion убрать pin и 3D, показать статичные режимы или доступный tab switcher. Контент виден без JS.

## Apple materials и иконки
Liquid glass для floating nav, toolbar/overlays и device chrome. Продуктовые виджеты преимущественно solid off-white для плотности и контраста; легкая translucency только поверх спокойного wallpaper, без слоев glass-on-glass. Поддержать reduced-transparency и contrast-more. Одна SVG stroke icon family, 20/24 viewBox, 1.75 stroke, rounded cap/join, без emoji. Для CTA arrow-up-right либо arrow-right, не разнородные заливки.

## CTA и доступность
Первый CTA «Собрать мой день» ведет к реальному выбору платформы/веб-версии. Вторичный «Посмотреть, как работает» к demo. Позже один «Открыть веб-версию». Если реальные store URLs неизвестны, назвать demo честно и не выводить toast «успешно» без действия. Семантические buttons/tabs, aria-selected, keyboard arrows для режима; FAQ button + aria-expanded; focus-visible контрастный 2px; никаких focusable controls внутри aria-hidden макета.

## Проверка установленными скиллами
UI UX Pro Max: проверенный запрос `task management app` дал Product Demo + Features и Flat Design. Подтверждены приоритеты: реальная демонстрация продукта, keyboard alternatives, reduced motion, body ≥16px, единые SVG, отсутствие global scroll hijack. Цвета и шрифты из каталога не применяются поверх существующего бренда. Taste загружен для визуальной дисциплины и реального UI вместо generic screenshot; его запреты на tilt уступают прямому запросу пользователя на вращение phone. Impeccable загружен для типографики, motion, density и critique; бинарный launcher не запускается в рамках установки. Archify/Understand Anything/Diagram Design загружаются по просьбе пользователя; проект не требует отдельного knowledge graph или технической диаграммы.
