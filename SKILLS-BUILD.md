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
