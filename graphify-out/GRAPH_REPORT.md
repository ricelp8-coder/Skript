# Graph Report - Skript  (2026-11-29)

## Corpus Check
- 7 files · ~15,882 words
- Verdict: corpus is large enough that graph structure adds value.

## Summary
- 279 nodes · 622 edges · 19 communities (11 shown, 8 thin omitted)
- Extraction: 100% EXTRACTED · 0% INFERRED · 0% AMBIGUOUS
- Token cost: 0 input · 0 output

## Community Hubs (Navigation)
- custom_enchants #0
- custom_enchants #1
- clans #2
- jobs #3
- pvp_mode #4
- help_rules #5
- anti_spam #6
- regions #7
- regions #8
- regions #9
- regions #10
- regions #11
- regions #12
- regions #13
- regions #14
- regions #15
- regions #16
- regions #17
- regions #18

## God Nodes (most connected - your core abstractions)
1. `/clan [<text>] [<text>] [<text>]` - 21 edges
2. `{@enchant-tag}` - 18 edges
3. `rgIsProtectedBlock(block: block)` - 18 edges
4. `on inventory click [custom_enchants.sk:470]` - 17 edges
5. `/rg [<text>] [<text>]` - 17 edges
6. `applyCustomEnchant(p: player, enchantId: text)` - 15 edges
7. `jobsOpenMenu(p: player)` - 15 edges
8. `on inventory click [help_rules.sk:235]` - 14 edges
9. `rgIsProtectedLocation(location: location)` - 13 edges
10. `on chat [anti_spam.sk:70]` - 12 edges

## Surprising Connections (you probably didn't know these)
- `/clan [<text>] [<text>] [<text>]` --calls--> `rgIsProtectedLocation(location: location)`  [EXTRACTED]
  scripts/clans.sk → scripts/regions.sk
- `on chat [clans.sk:930]` --handles--> `event: chat`  [EXTRACTED]
  scripts/clans.sk → scripts/anti_spam.sk
- `on damage [custom_enchants.sk:546]` --calls--> `pvpStart(first: player, second: player)`  [EXTRACTED]
  scripts/custom_enchants.sk → scripts/pvp_mode.sk
- `on projectile hit [custom_enchants.sk:647]` --calls--> `pvpStart(first: player, second: player)`  [EXTRACTED]
  scripts/custom_enchants.sk → scripts/pvp_mode.sk
- `on inventory click [jobs.sk:186]` --handles--> `event: inventory click`  [EXTRACTED]
  scripts/jobs.sk → scripts/custom_enchants.sk

## Import Cycles
- None detected.

## Communities (19 total, 8 thin omitted)

### Community 0 - "custom_enchants #0"
Cohesion: 0.07
Nodes (41): event: boots change, event: damage, event: entity potion effect changed, event: entity potion effect of blindness added, event: entity potion effect of nausea added, timer: every 10 ticks, event: helmet change, event: item damage (+33 more)

### Community 1 - "custom_enchants #1"
Cohesion: 0.18
Nodes (35): /custom_enchants, applyCustomEnchant(p: player, enchantId: text), decorateEnchantMenu(inv: inventory), handleCategoryMenuClick(p: player, clicked: item type), openArmorEnchantMenu(p: player), openBowEnchantMenu(p: player), openEnchantTutorial(p: player), openMainEnchantMenu(p: player) (+27 more)

### Community 2 - "clans #2"
Cohesion: 0.14
Nodes (28): /clan [<text>] [<text>] [<text>], event: chat, event: join, event: quit, clanNameToId(rawName: text), getElders(clan: text), on damage [clans.sk:922], on chat [clans.sk:930] (+20 more)

### Community 3 - "jobs #3"
Cohesion: 0.16
Nodes (28): /jobs, event: death, jobsGiveXP(p: player, amount: number, label: text), jobsIsUnlocked(p: player, job: text), jobsName(job: text), jobsOpenMenu(p: player), jobsProgress(p: player, job: text), jobsSelect(p: player, job: text) (+20 more)

### Community 4 - "pvp_mode #4"
Cohesion: 0.15
Nodes (28): event: command, event: consume of chorus fruit, event: entity potion effect of invisibility added, event: entity potion effect of invisibility changed, timer: every 1 second, event: toggling gliding, every 1 second [pvp_mode.sk:151], every 1 minute [pvp_mode.sk:160] (+20 more)

### Community 5 - "help_rules #5"
Cohesion: 0.30
Nodes (18): /help [<text>], /rules, event: inventory click, event: inventory drag, ssHelpDecorate(inv: inventory), ssHelpOpenClans(p: player), ssHelpOpenEnchants(p: player), ssHelpOpenJobs(p: player) (+10 more)

### Community 6 - "anti_spam #6"
Cohesion: 0.19
Nodes (17): timer: every 1 minute, every 1 minute [anti_spam.sk:138], antiSpamAddHeat(p: player, amount: number), antiSpamFingerprint(input: text), antiSpamMute(p: player), on chat [anti_spam.sk:70], {@antispam-prefix}, {@burst-window} (+9 more)

### Community 7 - "regions #7"
Cohesion: 0.24
Nodes (17): /rg [<text>] [<text>], rgContainsBlock(block: block, id: text), rgFindId(name: text), rgSelectionsOverlap(world: world, minX: number, maxX: number, minY: number, maxY: number, minZ: number, maxZ: number), {rg.ids}, {rg.key}, {rg.max-x}, {rg.max-y} (+9 more)

### Community 8 - "regions #8"
Cohesion: 0.15
Nodes (16): event: break, event: bucket empty, event: bucket fill, event: place, event: sign change, breakBoreTarget(p: player, target: block, origin: block), mineBoreArea(p: player, origin: block), rgCanModifyBlock(p: player, block: block) (+8 more)

### Community 9 - "regions #9"
Cohesion: 0.18
Nodes (14): event: break of item frame, event: heal, event: left click, event: right click, event: right click on entity, rgIdAtBlock(block: block), rgNameAtBlock(block: block), rgSendInfo(p: player, block: block) (+6 more)

### Community 10 - "regions #10"
Cohesion: 0.18
Nodes (14): event: block form, event: dispense, event: explode, event: falling block land, event: piston extend, event: piston retract, rgIsProtectedBlock(block: block), rgTouchesProtectedBlock(block: block) (+6 more)

## Knowledge Gaps
- **55 isolated node(s):** `{antispam.last-mute-at}`, `{antispam.strikes}`, `{antispam.last-fingerprint}`, `{antispam.last-message-at}`, `{clan_leader}` (+50 more)
  These have ≤1 connection - possible missing edges. (Counts symbols only; 55 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **8 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `rgIsProtectedBlock(block: block)` connect `regions #10` to `regions #9`?**
  _High betweenness centrality (0.006) - this node is a cross-community bridge._
- **What connects `{antispam.last-mute-at}`, `{antispam.strikes}`, `{antispam.last-fingerprint}` to the rest of the system?**
  _55 weakly-connected nodes found - possible missing edges._
- **Should `custom_enchants #0` be split into smaller, more focused modules?**
  _Cohesion score 0.06951219512195123 - nodes in this community are weakly interconnected._
- **Why does `rgIdAtBlock(block: block)` connect `regions #9` to `regions #7`?**
  _High betweenness centrality (0.006) - this node is a cross-community bridge._
- **Should `clans #2` be split into smaller, more focused modules?**
  _Cohesion score 0.1354679802955665 - nodes in this community are weakly interconnected._