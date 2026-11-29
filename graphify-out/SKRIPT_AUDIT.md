# Skript audit

Автоматически из `tools/skmap.py`: подсказки, не приговор. Пустые разделы не выводятся.

## Options, которые не используются

- `custom_enchants.sk -> prefix`

## Несколько обработчиков одного события (порядок = алфавит файлов при загрузке)

- **break**: on break [custom_enchants.sk:1031]; on break [custom_enchants.sk:1049]; on break [custom_enchants.sk:927]; on break [jobs.sk:202]; on break [regions.sk:309]
- **chat**: on chat [anti_spam.sk:70]; on chat [clans.sk:930]
- **damage**: on damage [clans.sk:922]; on damage [custom_enchants.sk:551]; on damage [custom_enchants.sk:583]; on damage [custom_enchants.sk:712]; on damage [jobs.sk:254]; on damage [pvp_mode.sk:125]; on damage [regions.sk:406]
- **death**: on death [custom_enchants.sk:705]; on death [jobs.sk:275]; on death [pvp_mode.sk:170]
- **every 1 minute**: every 1 minute [anti_spam.sk:138]; every 1 minute [pvp_mode.sk:160]
- **every 10 ticks**: every 10 ticks [custom_enchants.sk:692]; every 10 ticks [custom_enchants.sk:782]; every 10 ticks [custom_enchants.sk:791]; every 10 ticks [custom_enchants.sk:817]; every 10 ticks [custom_enchants.sk:945]; every 10 ticks [regions.sk:486]
- **inventory click**: on inventory click [custom_enchants.sk:475]; on inventory click [help_rules.sk:236]; on inventory click [jobs.sk:186]
- **inventory drag**: on inventory drag [custom_enchants.sk:532]; on inventory drag [help_rules.sk:260]; on inventory drag [jobs.sk:195]
- **quit**: on quit [clans.sk:962]; on quit [custom_enchants.sk:701]

