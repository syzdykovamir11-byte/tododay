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
