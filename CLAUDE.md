# Skript-проект (Minecraft, Aternos)

Скрипты на Skript 2.17.x / Paper лежат в `scripts/`. Описание, комментарии и чат — на русском.

## Карта кода (graphify)
Graphify сам не читает `.sk`, поэтому карту строит `tools/skmap.py`
(функции, команды, обработчики событий, options, глобальные переменные, кто кого вызывает).
- Перед поиском по коду загляни в `graphify-out/GRAPH_REPORT.md` и `graphify-out/SKRIPT_AUDIT.md`.
- Вопросы по структуре: `graphify query "..."`, `graphify explain "имяФункции"`, `graphify path "A" "B"`,
  `graphify affected "имяФункции"` (кого заденет правка).
- После правок в `scripts/` пересобери карту: `bash tools/skmap.sh`.
- Если CLI нет: `uv tool install graphifyy` (в SessionStart-хуке это уже делается).

## Проверка
- `cd tests && npm i && npm run setup && npm test` — Paper + Skript + боты mineflayer.
  Это единственная реальная проверка: на ней нашлись баги, невидимые при чтении кода.
- Всегда прогоняй тесты после правок скриптов и выводи итог честно.

## Особенности Skript 2.17 (проверены тестами)
- Не последние `<text>`-аргументы команд = Brigadier word(): `&`, `<`, `!`, кириллица уходят в «жадный» последний аргумент.
- Функции со `text`-параметром не принимают число: передавай `"%var%"`.
- `give {n} xp` не парсится — используй `add {n} to total experience of player`.
- Скрипты грузятся по алфавиту файлов: так упорядочены обработчики одного события (см. аудит).
- `break ... naturally`, `set block ... to ...` и т.п. НЕ вызывают BlockBreakEvent: защита в `on break` их не видит.
  Любая массовая ломалка (Бур) обязана сама проверять `ceLavaPlate()`, регионы, бедрок (`wither_immune`) и жидкости.
- `set {_param} to stone` меняет переменную, а не блок. Блок ставят через `set block at {_loc} to ...`.
- Грань, по которой бьют блок: `on left click:` + `event-direction` (`up/down/north/south/east/west`).
  В `on break` грани нет. `clicked blockface` и `event-blockface` в 2.17 не существуют.
- Защитные обработчики, которые должны идти раньше остальных, ставь с `with priority lowest`.
- Тесты Бура и Стихии берут грань у mineflayer (`blockAtCursor`) и шлют её в пакете копания — как настоящий клиент.
  `tests/support.sk` копируется на тестовый сервер как `zz_support.sk` и в `scripts/` не попадает.
