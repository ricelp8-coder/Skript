# Graph Report - Skript  (2026-11-29)

## Corpus Check
- 7 files · ~16,288 words
- Verdict: corpus is large enough that graph structure adds value.

## Summary
- 286 nodes · 643 edges · 10 communities
- Extraction: 100% EXTRACTED · 0% INFERRED · 0% AMBIGUOUS
- Token cost: 0 input · 0 output

## Community Hubs (Navigation)
- regions #0
- custom_enchants #1
- custom_enchants #2
- pvp_mode #3
- clans #4
- jobs #5
- regions #6
- help_rules #7
- anti_spam #8
- regions #9

## God Nodes (most connected - your core abstractions)
1. `/clan [<text>] [<text>] [<text>]` - 21 edges
2. `{@enchant-tag}` - 18 edges
3. `rgIsProtectedBlock(block: block)` - 18 edges
4. `on inventory click [custom_enchants.sk:472]` - 17 edges
5. `/rg [<text>] [<text>]` - 17 edges
6. `applyCustomEnchant(p: player, enchantId: text)` - 15 edges
7. `jobsOpenMenu(p: player)` - 15 edges
8. `on inventory click [help_rules.sk:236]` - 14 edges
9. `rgIsProtectedLocation(location: location)` - 13 edges
10. `on chat [anti_spam.sk:70]` - 12 edges

## Surprising Connections (you probably didn't know these)
- `on chat [clans.sk:930]` --handles--> `event: chat`  [EXTRACTED]
  scripts/clans.sk → scripts/anti_spam.sk
- `/clan [<text>] [<text>] [<text>]` --calls--> `rgIsProtectedLocation(location: location)`  [EXTRACTED]
  scripts/clans.sk → scripts/regions.sk
- `on damage [custom_enchants.sk:548]` --calls--> `clanAreTeammates(first: player, second: player)`  [EXTRACTED]
  scripts/custom_enchants.sk → scripts/clans.sk
- `on damage [custom_enchants.sk:548]` --calls--> `pvpStart(first: player, second: player)`  [EXTRACTED]
  scripts/custom_enchants.sk → scripts/pvp_mode.sk
- `on damage [custom_enchants.sk:580]` --calls--> `clanAreTeammates(first: player, second: player)`  [EXTRACTED]
  scripts/custom_enchants.sk → scripts/clans.sk

## Import Cycles
- None detected.

## Communities (10 total, 0 thin omitted)

### Community 0 - "regions #0"
Cohesion: 0.08
Nodes (49): /rg [<text>] [<text>], event: block flow, event: block form, event: block ignite, event: burn, event: dispense, event: entity change block, event: explode (+41 more)

### Community 1 - "custom_enchants #1"
Cohesion: 0.18
Nodes (35): /custom_enchants, applyCustomEnchant(p: player, enchantId: text), decorateEnchantMenu(inv: inventory), handleCategoryMenuClick(p: player, clicked: item type), openArmorEnchantMenu(p: player), openBowEnchantMenu(p: player), openEnchantTutorial(p: player), openMainEnchantMenu(p: player) (+27 more)

### Community 2 - "custom_enchants #2"
Cohesion: 0.09
Nodes (30): event: boots change, event: death, event: entity potion effect of blindness added, event: entity potion effect of nausea added, timer: every 10 ticks, event: helmet change, event: item damage, event: leggings change (+22 more)

### Community 3 - "pvp_mode #3"
Cohesion: 0.14
Nodes (29): event: command, event: consume of chorus fruit, event: entity potion effect of invisibility added, event: entity potion effect of invisibility changed, timer: every 1 second, event: toggling gliding, every 1 second [pvp_mode.sk:151], every 1 minute [pvp_mode.sk:160] (+21 more)

### Community 4 - "clans #4"
Cohesion: 0.14
Nodes (28): /clan [<text>] [<text>] [<text>], event: join, applyInfinityAura(wearer: player), clanAreTeammates(first: player, second: player), clanNameToId(rawName: text), getElders(clan: text), on damage [clans.sk:922], on chat [clans.sk:930] (+20 more)

### Community 5 - "jobs #5"
Cohesion: 0.16
Nodes (28): /jobs, jobsGiveXP(p: player, amount: number, label: text), jobsIsUnlocked(p: player, job: text), jobsName(job: text), jobsOpenMenu(p: player), jobsProgress(p: player, job: text), jobsSelect(p: player, job: text), on inventory click [jobs.sk:186] (+20 more)

### Community 6 - "regions #6"
Cohesion: 0.08
Nodes (28): event: break of item frame, event: break of painting, event: damage, event: entity hooked, event: entity potion effect added, event: entity potion effect changed, event: heal, event: place of item frame (+20 more)

### Community 7 - "help_rules #7"
Cohesion: 0.30
Nodes (18): /help [<text>], /rules, event: inventory click, event: inventory drag, ssHelpDecorate(inv: inventory), ssHelpOpenClans(p: player), ssHelpOpenEnchants(p: player), ssHelpOpenJobs(p: player) (+10 more)

### Community 8 - "anti_spam #8"
Cohesion: 0.18
Nodes (18): event: chat, timer: every 1 minute, every 1 minute [anti_spam.sk:138], antiSpamAddHeat(p: player, amount: number), antiSpamFingerprint(input: text), antiSpamMute(p: player), on chat [anti_spam.sk:70], {@antispam-prefix} (+10 more)

### Community 9 - "regions #9"
Cohesion: 0.15
Nodes (16): event: break, event: bucket empty, event: bucket fill, event: place, event: sign change, breakBoreTarget(p: player, target: block, origin: block), mineBoreArea(p: player, origin: block), rgCanModifyBlock(p: player, block: block) (+8 more)

## Knowledge Gaps
- **54 isolated node(s):** `{antispam.last-mute-at}`, `{antispam.strikes}`, `{antispam.last-fingerprint}`, `{antispam.last-message-at}`, `{clan_leader}` (+49 more)
  These have ≤1 connection - possible missing edges. (Counts symbols only; 54 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **What connects `{antispam.last-mute-at}`, `{antispam.strikes}`, `{antispam.last-fingerprint}` to the rest of the system?**
  _54 weakly-connected nodes found - possible missing edges._
- **Should `regions #0` be split into smaller, more focused modules?**
  _Cohesion score 0.07673469387755102 - nodes in this community are weakly interconnected._
- **Should `custom_enchants #2` be split into smaller, more focused modules?**
  _Cohesion score 0.08735632183908046 - nodes in this community are weakly interconnected._
- **Should `pvp_mode #3` be split into smaller, more focused modules?**
  _Cohesion score 0.14482758620689656 - nodes in this community are weakly interconnected._
- **Should `clans #4` be split into smaller, more focused modules?**
  _Cohesion score 0.14285714285714285 - nodes in this community are weakly interconnected._
- **Should `regions #6` be split into smaller, more focused modules?**
  _Cohesion score 0.082010582010582 - nodes in this community are weakly interconnected._