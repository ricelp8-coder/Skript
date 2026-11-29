# Skript audit

Автоматически из `tools/skmap.py` — это подсказки, а не приговор.

## Функции, которые нигде не вызываются

- нет

## Переменные, которые только пишутся (никто не читает)

- нет

## Переменные, которые только читаются (никто не пишет) — частая причина опечаток

- нет

## Options, которые не используются

- `custom_enchants.sk → prefix`

## Переменные, которыми пользуются несколько файлов

- нет

## Обработчики по событиям (порядок = алфавитный порядок файлов при загрузке Skript)

- **event: break**: on break [custom_enchants.sk:961]; on break [custom_enchants.sk:979]; on break [jobs.sk:202]; on break [regions.sk:309]
- **event: chat**: on chat [anti_spam.sk:70]; on chat [clans.sk:930]
- **event: damage**: on damage [clans.sk:922]; on damage [custom_enchants.sk:550]; on damage [custom_enchants.sk:582]; on damage [custom_enchants.sk:711]; on damage [jobs.sk:254]; on damage [pvp_mode.sk:125]; on damage [regions.sk:406]
- **event: death**: on death [custom_enchants.sk:704]; on death [jobs.sk:275]; on death [pvp_mode.sk:170]
- **event: inventory click**: on inventory click [custom_enchants.sk:474]; on inventory click [help_rules.sk:236]; on inventory click [jobs.sk:186]
- **event: inventory drag**: on inventory drag [custom_enchants.sk:531]; on inventory drag [help_rules.sk:260]; on inventory drag [jobs.sk:195]
- **event: quit**: on quit [clans.sk:962]; on quit [custom_enchants.sk:700]
- **timer: every 1 minute**: every 1 minute [anti_spam.sk:138]; every 1 minute [pvp_mode.sk:160]
- **timer: every 10 ticks**: every 10 ticks [custom_enchants.sk:691]; every 10 ticks [custom_enchants.sk:781]; every 10 ticks [custom_enchants.sk:790]; every 10 ticks [custom_enchants.sk:816]; every 10 ticks [custom_enchants.sk:862]; every 10 ticks [custom_enchants.sk:875]; every 10 ticks [regions.sk:486]
