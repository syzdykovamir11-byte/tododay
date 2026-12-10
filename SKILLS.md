# Команда Tododay

Первый агент — билдер: шесть инженерных наборов. Второй агент — дизайнер: шесть дизайнерских наборов. Отдельно работали независимый design-critic, frontend-reviewer и frontend-qa. Apple Design и design-loop использованы дополнительно.

Новые навыки зарегистрированы в /Users/ami_0/.codex/skills и автоматически доступны со следующего хода. В этой работе инструкции прочитаны напрямую соответствующими агентами.

# Наборы билдера

Все шесть наборов скачаны из официальных GitHub-источников целиком. Сторонние setup, shell hooks и телеметрия не запускались. Основной процесс редизайна — design-loop с независимой проверкой.

| Набор | Источник | Скачанный каталог | Установлено в Codex |
|---|---|---|---|
| Matt Pocock Skills | https://github.com/mattpocock/skills | `/Users/ami_0/.agents/skill-packs/matt-pocock` | 40 скиллов `~/.codex/skills/matt-pocock-*` |
| Superpowers | https://github.com/obra/superpowers | `/Users/ami_0/.agents/skill-packs/superpowers` | 15 скиллов `~/.codex/skills/superpowers-*` |
| Ponytail | https://github.com/DietrichGebert/ponytail | `/Users/ami_0/.agents/skill-packs/ponytail` | 6 скиллов `~/.codex/skills/ponytail*` |
| GStack | https://github.com/garrytan/gstack | `/Users/ami_0/.agents/skill-packs/gstack` | router + полный набор в `/Users/ami_0/.codex/skills/gstack` |
| BMAD Method | https://github.com/bmad-code-org/BMAD-METHOD | `/Users/ami_0/.agents/skill-packs/bmad-method` | 31 скилл `~/.codex/skills/bmad-*`, `bmod-*` |
| GSD | https://github.com/open-gsd/gsd-core | `/Users/ami_0/.agents/skill-packs/gsd-core` | 72 скилла `~/.codex/skills/gsd-*` |

GSD: исходный `gsd-build/get-shit-done` архивирован и в собственном README направляет в `open-gsd/gsd-core`. Скачан этот актуальный преемник. GSD wrappers сохранены как upstream; полный runtime и его hooks не инициализировались. BMAD проектная папка `_bmad` не создавалась, GStack browser runtime не собирался. Поэтому установлены инструкции, а не активированы все сторонние runtime-команды.

Прочитанные entrypoints и применимые инструкции:

- Matt Pocock: `/Users/ami_0/.agents/skill-packs/matt-pocock/skills/engineering/implement-spec/SKILL.md`, `prototype/SKILL.md`, `prototype/UI.md` — локальный интерактивный пример с прозрачным состоянием, использование общей спецификации.
- Superpowers: `/Users/ami_0/.agents/skill-packs/superpowers/skills/using-superpowers/SKILL.md`, `verification-before-completion/SKILL.md` — требование доказательств до заявления о готовности; subagent-stop прочитан.
- Ponytail: `/Users/ami_0/.agents/skill-packs/ponytail/skills/ponytail/SKILL.md` — минимальная полная реализация без лишних зависимостей, сохранение accessibility.
- GStack: `/Users/ami_0/.agents/skill-packs/gstack/SKILL.md`, `plan-design-review/SKILL.md` — router и проверка полноты решений; setup/preamble scripts не запускались по ограничению задачи.
- BMAD: `/Users/ami_0/.agents/skill-packs/bmad-method/skills/core-tools/bmad/SKILL.md`, `skills/method/bmad-build/SKILL.md` — структура plan/code/review/verify; project-specific runtime не вызывался.
- GSD: `/Users/ami_0/.agents/skill-packs/gsd-core/skills/gsd-execute-phase/SKILL.md`, `gsd-ui-phase/SKILL.md` — UI-контракт и фазная верификация; orchestration выполняет root.
- Дополнительно: `/Users/ami_0/.agents/skills/apple-design/SKILL.md` — читаемые материалы, иерархия типографики, reduced motion/transparency, предсказуемость интеракций.

Машиночитаемый полный список установленных путей: `/Users/ami_0/.agents/skill-packs/builder-manifest.json`.

Новые скиллы будут доступны в каталоге навыков Codex со следующего хода; в текущей работе применимые инструкции прочитаны напрямую.


# Дизайнер: шесть установленных наборов

Все шесть имеют локальный SKILL.md. Инструкции загружены дизайнером для текущего задания; специальные режимы построения графов/диаграмм применяются только по релевантности. Новые скиллы будут автоматически доступны в следующем ходе; в текущем ходе они прочитаны напрямую.

| Набор | Официальный источник | Локальная установка | Статус |
|---|---|---|---|
| UI UX Pro Max | [https://github.com/nextlevelbuilder/ui-ux-pro-max-skill](https://github.com/nextlevelbuilder/ui-ux-pro-max-skill) | `/Users/ami_0/.codex/skills/ui-ux-pro-max` | локальная копия установленного plugin 2.15.0; SKILL.md загружен; поиск task management app выполнен |
| Taste | [https://github.com/Leonxlnx/taste-skill](https://github.com/Leonxlnx/taste-skill) | `/Users/ami_0/.codex/skills/taste-skill` | установлен official helper; SKILL.md прочитан; hooks не запускались |
| Impeccable | [https://github.com/pbakaus/impeccable](https://github.com/pbakaus/impeccable) | `/Users/ami_0/.codex/skills/impeccable` | установлен official helper из .agents/skills/impeccable; SKILL.md прочитан; launcher/setup не запускались |
| Archify | [https://github.com/tt-a1i/archify](https://github.com/tt-a1i/archify) | `/Users/ami_0/.codex/skills/archify` | установлен official helper из archify/; SKILL.md прочитан |
| Understand Anything | [https://github.com/Egonex-AI/Understand-Anything](https://github.com/Egonex-AI/Understand-Anything) | `/Users/ami_0/.codex/skills/understand-anything` | установлен official helper из understand-anything-plugin/skills/understand; SKILL.md entrypoint и pre-flight загружены; отдельный graph build для HTML не запускался |
| Diagram Design | [https://github.com/luffy666code/diagram-design-skill](https://github.com/luffy666code/diagram-design-skill) | `/Users/ami_0/.codex/skills/diagram-design` | установлен official helper; SKILL.md прочитан; отдельная диаграмма не требуется |

Дополнительно прочитан `/Users/ami_0/.agents/skills/apple-design/SKILL.md`: физичность motion, materials как функциональный слой, tracking/leading по размеру, reduced motion/transparency/contrast.

Полные исходные коллекции успешно сохранены: `/Users/ami_0/.agents/skill-packs/taste-skill` (1665 файлов), `impeccable` (5277), `archify` (2371), `Understand-Anything` (538), `diagram-design-skill` (231). Пути для последних четырёх относительны к тому же `/Users/ami_0/.agents/skill-packs/`. UI UX Pro Max скопирован из уже установленного plugin 2.15.0, включая data/references/scripts. Runtime сборка Understand Anything не запускалась; исходники полного plugin доступны в pack. Установочные скрипты репозиториев и hooks не запускались; глобальные инструкции и настройки не менялись.
