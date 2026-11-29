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

- **event: break**: on break [custom_enchants.sk:851]; on break [custom_enchants.sk:869]; on break [jobs.sk:202]; on break [regions.sk:309]
- **event: chat**: on chat [anti_spam.sk:70]; on chat [clans.sk:930]
- **event: damage**: on damage [clans.sk:922]; on damage [custom_enchants.sk:546]; on damage [custom_enchants.sk:578]; on damage [jobs.sk:254]; on damage [pvp_mode.sk:125]; on damage [regions.sk:406]
- **event: death**: on death [jobs.sk:275]; on death [pvp_mode.sk:170]
- **event: inventory click**: on inventory click [custom_enchants.sk:470]; on inventory click [help_rules.sk:235]; on inventory click [jobs.sk:186]
- **event: inventory drag**: on inventory drag [custom_enchants.sk:527]; on inventory drag [help_rules.sk:259]; on inventory drag [jobs.sk:195]
- **timer: every 1 minute**: every 1 minute [anti_spam.sk:138]; every 1 minute [pvp_mode.sk:160]
- **timer: every 10 ticks**: every 10 ticks [custom_enchants.sk:711]; every 10 ticks [custom_enchants.sk:720]; every 10 ticks [custom_enchants.sk:746]; every 10 ticks [custom_enchants.sk:765]; every 10 ticks [regions.sk:486]
