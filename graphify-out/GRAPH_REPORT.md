# Graph Report - Skript  (2026-11-29)

## Summary
- 198 nodes · 416 edges · 12 communities

## Community Hubs (Navigation)
- regions #0
- clans #1
- pvp_mode #2
- jobs #3
- custom_enchants #4
- regions #5
- anti_spam #6
- custom_enchants #7
- help_rules #8
- custom_enchants #9
- custom_enchants #10
- custom_enchants #11

## God Nodes (most connected - your core abstractions)
1. `rgIsProtectedBlock(block: block)` - 18 edges
2. `/clan [<text>] [<text>] [<text>]` - 16 edges
3. `/rg [<text>] [<text>]` - 16 edges
4. `rgIsProtectedLocation(location: location)` - 13 edges
5. `rgIsProtectedPlayer(p: player)` - 12 edges
6. `rgCanModifyBlock(p: player, block: block)` - 11 edges
7. `clanAreTeammates(first: player, second: player)` - 10 edges
8. `rgSelectionsOverlap(world: world, minX: number, maxX: number, minY: number, maxY: number, minZ: number, maxZ: number)` - 10 edges
9. `on chat [anti_spam.sk:70]` - 9 edges
10. `on join [clans.sk:942]` - 9 edges

## Surprising Connections (you probably didn't know these)
- `/clan [<text>] [<text>] [<text>]` --calls--> `rgIsProtectedLocation(location: location)`  [EXTRACTED]
  scripts/clans.sk → scripts/regions.sk
- `on damage [custom_enchants.sk:552]` --calls--> `pvpStart(first: player, second: player)`  [EXTRACTED]
  scripts/custom_enchants.sk → scripts/pvp_mode.sk
- `on damage [custom_enchants.sk:552]` --calls--> `rgIsProtectedPlayer(p: player)`  [EXTRACTED]
  scripts/custom_enchants.sk → scripts/regions.sk
- `on damage [custom_enchants.sk:584]` --calls--> `rgIsProtectedPlayer(p: player)`  [EXTRACTED]
  scripts/custom_enchants.sk → scripts/regions.sk
- `on projectile hit [custom_enchants.sk:719]` --calls--> `pvpStart(first: player, second: player)`  [EXTRACTED]
  scripts/custom_enchants.sk → scripts/pvp_mode.sk

## Communities (12 total, 0 thin omitted)

### Community 0 - "regions #0"
Cohesion: 0.11
Nodes (38): every 10 ticks [regions.sk:486], rgCanModifyBlock(p: player, block: block), rgIdAtBlock(block: block), rgIsProtectedBlock(block: block), rgIsProtectedLocation(location: location), rgIsProtectedPlayer(p: player), rgNameAtBlock(block: block), rgSendInfo(p: player, block: block) (+30 more)

### Community 1 - "clans #1"
Cohesion: 0.16
Nodes (23): /clan [<text>] [<text>] [<text>], clanAreTeammates(first: player, second: player), clanNameToId(rawName: text), getElders(clan: text), on damage [clans.sk:922], on chat [clans.sk:930], on join [clans.sk:942], on quit [clans.sk:962] (+15 more)

### Community 2 - "pvp_mode #2"
Cohesion: 0.22
Nodes (20): every 1 second [pvp_mode.sk:151], every 1 minute [pvp_mode.sk:160], pvpClearLinks(uuid: text), pvpEndAfterDeath(p: player), pvpIsActive(p: player), pvpIsPrivateMessageCommand(commandText: text), pvpRemoveOpponentLinks(p: player), pvpShowBar(p: player) (+12 more)

### Community 3 - "jobs #3"
Cohesion: 0.21
Nodes (18): /jobs, jobsGiveXP(p: player, amount: number, label: text), jobsIsUnlocked(p: player, job: text), jobsName(job: text), jobsOpenMenu(p: player), jobsProgress(p: player, job: text), jobsSelect(p: player, job: text), on inventory click [jobs.sk:186] (+10 more)

### Community 4 - "custom_enchants #4"
Cohesion: 0.14
Nodes (17): /custom_enchants, every 10 ticks [custom_enchants.sk:783], every 10 ticks [custom_enchants.sk:792], every 10 ticks [custom_enchants.sk:818], every 10 ticks [custom_enchants.sk:977], applyCustomEnchant(p: player, enchantId: text), applyInfinityAura(wearer: player), handleCategoryMenuClick(p: player, clicked: item type) (+9 more)

### Community 5 - "regions #5"
Cohesion: 0.24
Nodes (17): /rg [<text>] [<text>], rgContainsBlock(block: block, id: text), rgFindId(name: text), rgSelectionsOverlap(world: world, minX: number, maxX: number, minY: number, maxY: number, minZ: number, maxZ: number), {rg.ids}, {rg.key}, {rg.max-x}, {rg.max-y} (+9 more)

### Community 6 - "anti_spam #6"
Cohesion: 0.26
Nodes (12): every 1 minute [anti_spam.sk:138], antiSpamAddHeat(p: player, amount: number), antiSpamFingerprint(input: text), antiSpamMute(p: player), on chat [anti_spam.sk:70], {antispam.heat}, {antispam.history}, {antispam.last-fingerprint} (+4 more)

### Community 7 - "custom_enchants #7"
Cohesion: 0.27
Nodes (12): every tick [custom_enchants.sk:915], every 4 ticks [custom_enchants.sk:921], ceBlockKey(b: block), ceBoreAxis(p: player, origin: block), ceLavaBlocked(b: block, p: player), ceLavaPlace(b: block), ceLavaSource(b: block), ceLavaWalk(p: player) (+4 more)

### Community 8 - "help_rules #8"
Cohesion: 0.42
Nodes (10): /help [<text>], /rules, ssHelpDecorate(inv: inventory), ssHelpOpenClans(p: player), ssHelpOpenEnchants(p: player), ssHelpOpenJobs(p: player), ssHelpOpenMain(p: player), ssHelpOpenRegions(p: player) (+2 more)

### Community 9 - "custom_enchants #9"
Cohesion: 0.39
Nodes (8): every 10 ticks [custom_enchants.sk:693], ceClearTempArrows(p: player), ceTempArrow(), on right click using bow [custom_enchants.sk:655], on player shoot bow [custom_enchants.sk:666], on quit [custom_enchants.sk:702], on death [custom_enchants.sk:706], {ce.det-draw}

### Community 10 - "custom_enchants #10"
Cohesion: 0.29
Nodes (8): breakBoreTarget(p: player, target: block, origin: block), ceLavaPlate(b: block), mineBoreArea(p: player, origin: block), on break [custom_enchants.sk:1067], on break [custom_enchants.sk:944], on explode [custom_enchants.sk:949], on piston extend [custom_enchants.sk:954], on piston retract [custom_enchants.sk:959]

### Community 11 - "custom_enchants #11"
Cohesion: 0.43
Nodes (8): decorateEnchantMenu(inv: inventory), openArmorEnchantMenu(p: player), openBowEnchantMenu(p: player), openEnchantTutorial(p: player), openShieldEnchantMenu(p: player), openSwordEnchantMenu(p: player), openToolsEnchantMenu(p: player), on inventory click [custom_enchants.sk:476]

## Knowledge Gaps
- **23 isolated node(s):** `{antispam.last-mute-at}`, `{antispam.strikes}`, `{antispam.last-fingerprint}`, `{antispam.last-message-at}`, `{clan_leader}` (+18 more)
  These have ≤1 connection - possible missing edges. (Counts symbols only; 23 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `rgIdAtBlock(block: block)` connect `regions #0` to `regions #5`?**
  _High betweenness centrality (0.013) - this node is a cross-community bridge._
- **What connects `{antispam.last-mute-at}`, `{antispam.strikes}`, `{antispam.last-fingerprint}` to the rest of the system?**
  _23 weakly-connected nodes found - possible missing edges._
- **Should `regions #0` be split into smaller, more focused modules?**
  _Cohesion score 0.10661268556005399 - nodes in this community are weakly interconnected._
- **Should `custom_enchants #4` be split into smaller, more focused modules?**
  _Cohesion score 0.13725490196078433 - nodes in this community are weakly interconnected._