# Skript
skript custom plugins

## Скрипты и тесты

- `scripts/` — все `.sk` файлы (кладутся в `plugins/Skript/scripts/`).
- `tests/` — интеграционные тесты: поднимают Paper + Skript и гоняют двух ботов (mineflayer).
  ```
  cd tests && npm i && npm run setup && npm test
  ```
  Версии: `PAPER_VERSION=1.21.11 SKRIPT_VERSION=2.17.1 npm run setup`. Нужны Java 21+ и Node 20+.
  `DEBUG=1 npm test` показывает последние сообщения ботов при падении теста.
