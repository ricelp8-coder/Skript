# Skript audit

Автоматически из `tools/skmap.py`: подсказки, не приговор. Пустые разделы не выводятся.

## Options, которые не используются

- `custom_enchants.sk -> prefix`

## Несколько обработчиков одного события (порядок = алфавит файлов при загрузке)

- **break**: on break [custom_enchants.sk:1067]; on break [custom_enchants.sk:1087]; on break [custom_enchants.sk:944]; on break [jobs.sk:202]; on break [regions.sk:309]
- **chat**: on chat [anti_spam.sk:70]; on chat [clans.sk:930]
- **damage**: on damage [clans.sk:922]; on damage [custom_enchants.sk:552]; on damage [custom_enchants.sk:584]; on damage [custom_enchants.sk:713]; on damage [jobs.sk:254]; on damage [pvp_mode.sk:125]; on damage [regions.sk:406]
- **death**: on death [custom_enchants.sk:706]; on death [jobs.sk:275]; on death [pvp_mode.sk:170]
- **every 1 minute**: every 1 minute [anti_spam.sk:138]; every 1 minute [pvp_mode.sk:160]
- **every 10 ticks**: every 10 ticks [custom_enchants.sk:693]; every 10 ticks [custom_enchants.sk:783]; every 10 ticks [custom_enchants.sk:792]; every 10 ticks [custom_enchants.sk:818]; every 10 ticks [custom_enchants.sk:977]; every 10 ticks [regions.sk:486]
- **explode**: on explode [custom_enchants.sk:949]; on explode [regions.sk:353]
- **inventory click**: on inventory click [custom_enchants.sk:476]; on inventory click [help_rules.sk:236]; on inventory click [jobs.sk:186]
- **inventory drag**: on inventory drag [custom_enchants.sk:533]; on inventory drag [help_rules.sk:260]; on inventory drag [jobs.sk:195]
- **left click**: on left click [custom_enchants.sk:1061]; on left click [regions.sk:273]
- **piston extend**: on piston extend [custom_enchants.sk:954]; on piston extend [regions.sk:335]
- **piston retract**: on piston retract [custom_enchants.sk:959]; on piston retract [regions.sk:343]
- **quit**: on quit [clans.sk:962]; on quit [custom_enchants.sk:702]

