// Интеграционные тесты скриптов из ../scripts на живом Paper + Skript.
// Запуск: npm i && npm run setup && npm test
// Поднимает сервер в ./server, подключает двух ботов (Alpha — OP, Bravo — обычный игрок)
// и прогоняет сценарии. Проверяются реальные сообщения, окна, блоки и здоровье.
const { spawn } = require('child_process')
const fs = require('fs')
const path = require('path')
const mineflayer = require('mineflayer')
const { Vec3 } = require('vec3')

const ROOT = __dirname
const SRV = path.join(ROOT, 'server')
const SCRIPTS = path.join(ROOT, '..', 'scripts')
const PORT = 25598
const VERSION = process.env.MC_VERSION || '1.21.11'

const sleep = ms => new Promise(r => setTimeout(r, ms))
const strip = s => String(s).replace(/§./g, '')

// ---------------------------------------------------------------- сервер
let srv
const srvLog = []
function startServer() {
  if (!fs.existsSync(path.join(SRV, 'paper.jar'))) throw new Error('нет tests/server/paper.jar — запусти npm run setup')
  fs.rmSync(path.join(SRV, 'world'), { recursive: true, force: true })
  fs.rmSync(path.join(SRV, 'world_nether'), { recursive: true, force: true })
  fs.rmSync(path.join(SRV, 'world_the_end'), { recursive: true, force: true })
  fs.rmSync(path.join(SRV, 'plugins', 'Skript', 'variables.csv'), { force: true })
  const sdir = path.join(SRV, 'plugins', 'Skript', 'scripts')
  fs.mkdirSync(sdir, { recursive: true })
  for (const f of fs.readdirSync(sdir)) if (f.endsWith('.sk')) fs.rmSync(path.join(sdir, f))
  for (const f of fs.readdirSync(SCRIPTS)) if (f.endsWith('.sk')) fs.copyFileSync(path.join(SCRIPTS, f), path.join(sdir, f))
  if (fs.existsSync(path.join(ROOT, 'support.sk'))) fs.copyFileSync(path.join(ROOT, 'support.sk'), path.join(sdir, 'zz_support.sk'))
  if (process.env.EXTRA_SK) fs.copyFileSync(process.env.EXTRA_SK, path.join(sdir, path.basename(process.env.EXTRA_SK)))
  fs.writeFileSync(path.join(SRV, 'server.properties'), [
    'online-mode=false', 'enforce-secure-profile=false', `server-port=${PORT}`,
    'level-type=minecraft\\:flat', 'generate-structures=false', 'spawn-protection=0',
    'spawn-monsters=false', 'spawn-animals=false', 'difficulty=peaceful', 'gamemode=survival',
    'view-distance=6', 'max-tick-time=-1'
  ].join('\n') + '\n')
  srv = spawn('java', ['-Xmx2G', '-jar', 'paper.jar', '--nogui'], { cwd: SRV })
  const onData = d => { for (const l of String(d).split('\n')) if (l.trim()) srvLog.push(strip(l.replace(/\x1b\[[0-9;]*m/g, ''))) }
  srv.stdout.on('data', onData); srv.stderr.on('data', onData)
}
const cmd = c => srv.stdin.write(c + '\n')
async function waitLog(re, ms = 120000) {
  const t = Date.now()
  let i = 0
  while (Date.now() - t < ms) {
    for (; i < srvLog.length; i++) if (re.test(srvLog[i])) return srvLog[i]
    await sleep(100)
  }
  throw new Error('сервер: не дождался ' + re)
}

// ---------------------------------------------------------------- боты
const bots = {}
const chat = {} // имя -> массив строк (чат + action bar)
function makeBot(name) {
  return new Promise((resolve, reject) => {
    const b = mineflayer.createBot({ host: 'localhost', port: PORT, username: name, version: VERSION, auth: 'offline' })
    chat[name] = []
    b.on('messagestr', m => chat[name].push(strip(m)))
    const nbt = n => { try { return require('prismarine-nbt').simplify(n) } catch { return n } }
    const text = d => { try { const v = nbt(d); return typeof v === 'string' ? v : JSON.stringify(v) } catch { return '' } }
    // Action Bar: mineflayer не пробрасывает его в messagestr, ловим сырые пакеты
    b._client.on('action_bar', p => chat[name].push(strip(text(p.text))))
    b._client.on('system_chat', p => { if (p.isActionBar) chat[name].push(strip(text(p.content))) })
    b.on('kicked', r => console.log('KICK', name, JSON.stringify(r)))
    b.on('error', e => console.log('ERR', name, e.message))
    b.once('spawn', () => { bots[name] = b; resolve(b) })
    setTimeout(() => reject(new Error('бот не зашёл ' + name)), 60000)
  })
}
async function waitChat(name, re, ms = 6000, from = 0) {
  const t = Date.now()
  while (Date.now() - t < ms) {
    const hit = chat[name].slice(from).find(l => re.test(l))
    if (hit) return hit
    await sleep(100)
  }
  return null
}
const mark = name => chat[name].length
function windowTitle(w) { try { return strip(typeof w.title === 'string' ? w.title : JSON.stringify(w.title)) } catch { return '' } }
// выполняет действие и ждёт открытия нового окна
async function openWin(bot, action, ms = 5000) {
  const p = new Promise(res => {
    const t = setTimeout(() => res(null), ms)
    bot.once('windowOpen', w => { clearTimeout(t); res(w) })
  })
  await action()
  const w = await p
  await sleep(250)
  return w
}
const click = async (bot, slot) => { try { await bot.clickWindow(slot, 0, 0) } catch {} }
// Копание сырыми пакетами: bot.dig в mineflayer падает на предметах с чарами 1.21
// ("enchantments is not iterable"), а нам нужен именно реальный путь BlockBreakEvent.
async function rawDig(bot, pos, ms = 1500, face = 4, between = null, settle = 600) {
  const loc = { x: pos.x, y: pos.y, z: pos.z }
  const base = { location: loc, face }
  bot._client.write('block_dig', { status: 0, ...base, sequence: 1 })
  if (between) await between()
  await sleep(ms)
  bot._client.write('block_dig', { status: 2, ...base, sequence: 2 })
  await sleep(settle)
}
async function heldItem(bot, slot, item) { // выдать предмет в хотбар-слот и взять в руку
  cmd(`item replace entity ${bot.username} hotbar.${slot} with ${item}`)
  await sleep(500)
  bot.setQuickBarSlot(slot)
  await sleep(300)
}

// ---------------------------------------------------------------- тесты
const results = []
async function test(name, fn) {
  const t = Date.now()
  try { await fn(); results.push([name, true, '']); console.log('  PASS', name) }
  catch (e) {
    results.push([name, false, e.message]); console.log('  FAIL', name, '—', e.message)
    if (process.env.DEBUG) for (const n of Object.keys(chat)) console.log('    [' + n + ']', JSON.stringify(chat[n].slice(-8)))
  }
  void t
}
function ok(cond, msg) { if (!cond) throw new Error(msg) }

async function main() {
  startServer()
  await waitLog(/Done \(/)
  await waitLog(/Loaded \d+ scripts|All scripts loaded/, 20000).catch(() => {})
  const skriptErrors = srvLog.filter(l => /\[Skript\].*(Line \d+|error)/i.test(l))
  const A = await makeBot('Alpha'), B = await makeBot('Bravo')
  cmd('op Alpha')
  for (const n of ['Alpha', 'Bravo']) { cmd(`gamemode survival ${n}`); cmd(`tp ${n} 0 -60 0`) }
  for (const g of ['doMobSpawning', 'spawn_mobs']) cmd(`gamerule ${g} false`); for (const g of ['naturalRegeneration', 'natural_health_regeneration', 'natural_regeneration']) cmd(`gamerule ${g} false`); cmd('time set day')
  await sleep(2500)

  console.log('\n== загрузка')
  await test('Skript загрузил все скрипты без ошибок', async () => {
    ok(srvLog.some(l => /All scripts loaded without errors/.test(l)), 'нет строки "All scripts loaded without errors"; ' + skriptErrors.join(' | '))
  })

  console.log('\n== меню и команды')
  await test('/rules печатает правила', async () => {
    const m = mark('Bravo'); B.chat('/rules')
    ok(await waitChat('Bravo', /ПРАВИЛА/, 4000, m), 'нет текста правил')
  })
  await test('/help открывает меню и вложенные меню', async () => {
    let w = await openWin(B, () => B.chat('/help'))
    ok(w && /Sigma Squad/.test(windowTitle(w)), 'главное меню не открылось: ' + (w && windowTitle(w)))
    w = await openWin(B, () => click(B, 14))
    ok(w && /Зачарования/.test(windowTitle(w)), 'меню зачарований: ' + (w && windowTitle(w)))
    w = await openWin(B, () => click(B, 22))
    ok(w && /Sigma Squad/.test(windowTitle(w)), 'кнопка назад не работает')
    B.closeWindow(B.currentWindow); await sleep(300)
  })
  await test('/jobs открывает меню, заблокированная работа не выбирается', async () => {
    const w = await openWin(B, () => B.chat('/jobs'))
    ok(w && /Работы/.test(windowTitle(w)), 'меню работ: ' + (w && windowTitle(w)))
    const m = mark('Bravo'); await click(B, 10)
    ok(await waitChat('Bravo', /заблокирована/, 3000, m), 'нет сообщения о блокировке')
    B.closeWindow(B.currentWindow); await sleep(300)
  })

  console.log('\n== кастомные зачарования')
  const enchant = async (bot, catSlot, itemSlot) => {
    let w = await openWin(bot, () => bot.chat('/ce'))
    ok(w && /Кастомные зачарования/.test(windowTitle(w)), 'меню /ce: ' + (w && windowTitle(w)))
    w = await openWin(bot, () => click(bot, catSlot))
    ok(w, 'категория не открылась')
    await click(bot, itemSlot)
    await sleep(600)
    bot.closeWindow(bot.currentWindow); await sleep(300)
  }
  await test('чар на неподходящий предмет отклоняется', async () => {
    cmd('experience set Alpha 300 levels'); await heldItem(A, 0, 'iron_pickaxe')
    const m = mark('Alpha'); await enchant(A, 10, 10) // Вампиризм на кирку
    ok(await waitChat('Alpha', /только на меч/, 3000, m), 'нет отказа')
  })
  await test('не хватает уровней — отказ, уровни не списаны', async () => {
    cmd('experience set Alpha 10 levels'); await sleep(400); await heldItem(A, 0, 'diamond_sword')
    const m = mark('Alpha'); await enchant(A, 10, 10)
    ok(await waitChat('Alpha', /Нужно уровней/, 3000, m), 'нет сообщения о нехватке уровней')
    ok(A.experience.level === 10, 'уровни изменились: ' + A.experience.level)
  })
  await test('Вампиризм: наносится, списывает 175 уровней, второй чар отклоняется', async () => {
    cmd('experience set Alpha 400 levels'); await sleep(400)
    let m = mark('Alpha'); await enchant(A, 10, 10)
    ok(await waitChat('Alpha', /нанесено/, 3000, m), 'нет сообщения об успехе')
    await sleep(500); ok(A.experience.level === 225, 'уровень после покупки: ' + A.experience.level)
    m = mark('Alpha'); await enchant(A, 10, 12) // Сокрушимость на тот же меч
    ok(await waitChat('Alpha', /уже есть кастомное/, 3000, m), 'второй чар не отклонён')
  })
  await test('Автоплавильня: руда падает слитком', async () => {
    cmd('experience set Alpha 300 levels'); await sleep(400); await heldItem(A, 1, 'diamond_pickaxe')
    const m = mark('Alpha'); await enchant(A, 16, 11)
    ok(await waitChat('Alpha', /нанесено/, 3000, m), 'чар не нанесён')
    cmd('tp Alpha 20 -60 20'); cmd('setblock 22 -60 20 iron_ore'); await sleep(1200)
    const b = A.blockAt(new Vec3(22, -60, 20)); ok(b && b.name === 'iron_ore', 'руда не поставилась: ' + (b && b.name))
    await rawDig(A, b.position)
    const ingots = A.inventory.items().filter(i => i.name === 'iron_ingot').reduce((s, i) => s + i.count, 0)
    const raw = A.inventory.items().some(i => i.name === 'raw_iron')
    ok(ingots >= 1 && !raw, `слитков: ${ingots}, сырого железа: ${raw}`)
  })
  // Бур: квадрат 3×3 строго перпендикулярен грани, в которую бьёшь. Грань берём у самого
  // клиента (blockAtCursor) и отправляем в пакете копания, как это делает настоящий клиент.
  const FACES = [[0, -1, 0], [0, 1, 0], [0, 0, -1], [0, 0, 1], [-1, 0, 0], [1, 0, 0]] // нормали граней протокола
  const FACE_NAME = ['низ', 'верх', 'север', 'юг', 'запад', 'восток']
  const boreCase = async (label, cube, stand, look, { bedrock = null, between = null } = {}) => {
    const [x0, y0, z0, x1, y1, z1] = cube
    cmd(`fill ${x0} ${y0} ${z0} ${x1} ${y1} ${z1} stone`)
    if (bedrock) cmd(`setblock ${bedrock.join(' ')} bedrock`)
    cmd(`tp Alpha ${stand.join(' ')}`); await sleep(1500)
    A.setQuickBarSlot(2)
    await A.lookAt(new Vec3(...look), true); await sleep(300)
    const cur = A.blockAtCursor(6)
    ok(cur && cur.name === 'stone', `${label}: курсор не на камне (${cur && cur.name})`)
    const o = cur.position, n = FACES[cur.face]
    const around = () => {
      const r = {}
      for (let dx = -1; dx <= 1; dx++) for (let dy = -1; dy <= 1; dy++) for (let dz = -1; dz <= 1; dz++) r[[dx, dy, dz]] = A.blockAt(o.offset(dx, dy, dz)).name
      return r
    }
    const before = around()
    await rawDig(A, o, 1500, cur.face, between)
    const after = around()
    const bad = []; let planeStone = 0
    for (const k of Object.keys(before)) {
      const [dx, dy, dz] = k.split(',').map(Number)
      const along = dx * n[0] + dy * n[1] + dz * n[2]
      if (along === 0 && before[k] === 'stone') { planeStone++; if (after[k] !== 'air') bad.push(`цел ${k}`) }
      if (along === -1 && before[k] === 'stone' && after[k] !== 'stone') bad.push(`сломан позади ${k}`)
      if (before[k] === 'bedrock' && after[k] !== 'bedrock') bad.push(`бедрок сломан ${k}`)
    }
    ok(bad.length === 0, `${label} (грань ${FACE_NAME[cur.face]}): ${bad.join('; ')}`)
    return { planeStone, face: cur.face }
  }
  await test('Бур: стена, грань «запад» — вертикальный квадрат YZ, ровно 9 блоков', async () => {
    cmd('experience set Alpha 300 levels'); await sleep(400); await heldItem(A, 2, 'diamond_pickaxe')
    const m = mark('Alpha'); await enchant(A, 16, 15)
    ok(await waitChat('Alpha', /нанесено/, 3000, m), 'чар не нанесён')
    const r = await boreCase('стена X', [38, -60, -3, 44, -54, 3], [36.5, -60, 0.5], [38.5, -57.5, 0.5])
    ok(r.planeStone === 9, `в плоскости было ${r.planeStone} блоков, ждали 9`)
  })
  await test('Бур: пол, грань «верх» — горизонтальный слой XZ (9 блоков), бедрок цел', async () => {
    const r = await boreCase('пол', [48, -60, -3, 54, -55, 3], [51.5, -54, 0.5], [51.5, -54, 0.5], { bedrock: [52, -55, 1] })
    ok(r.face === 1 && r.planeStone === 8, `грань ${r.face}, камня в слое ${r.planeStone} (ждали грань 1 и 8 камней + бедрок)`)
  })
  await test('Бур: стена, грань «юг» — вертикальный квадрат XY (9 блоков)', async () => {
    const r = await boreCase('стена Z', [60, -60, -10, 66, -54, -4], [63.5, -60, -1.5], [63.5, -57.5, -3.5])
    ok(r.planeStone === 9, `в плоскости было ${r.planeStone} блоков, ждали 9`)
  })
  await test('Бур: взгляд под углом на угол стены — плоскость всё равно по реальной грани', async () => {
    await boreCase('угол', [70, -60, -10, 76, -54, -4], [68.5, -60, -1.5], [70.4, -57.5, -3.8])
  })
  await test('Бур: если клик не запомнился, грань считается по положению игрока', async () => {
    await boreCase('запасной расчёт', [80, -60, -3, 86, -54, 3], [78.5, -60, 0.5], [80.5, -57.5, 0.5],
      { between: async () => { A.chat('/testclearbore'); await sleep(500) } })
  })

  await test('Стихия: 195 уровней, лава под ногами становится камнем и потом возвращается', async () => {
    cmd('experience set Alpha 300 levels'); await sleep(400); await heldItem(A, 4, 'netherite_boots')
    const m = mark('Alpha'); await enchant(A, 12, 16)
    ok(await waitChat('Alpha', /нанесено/, 3000, m), 'чар не нанесён')
    ok(await waitChat('Alpha', /Списано 195/, 500, m), 'списано не 195 уровней')
    cmd('item replace entity Alpha armor.feet from entity Alpha weapon.mainhand'); await sleep(300)
    cmd('fill 77 -61 80 82 -61 83 lava'); cmd('tp Alpha 76.5 -60 81.5'); await sleep(1500)
    const at = (x, y, z) => A.blockAt(new Vec3(x, y, z)).name
    ok(at(77, -61, 81) === 'stone', 'лава рядом не стала камнем: ' + at(77, -61, 81))
    ok(at(82, -61, 81) === 'lava', 'далёкая лава изменилась: ' + at(80, -61, 81))
    cmd('tp Alpha 60.5 -60 40.5'); await sleep(2500)
    ok(at(77, -61, 81) === 'lava', 'камень не вернулся в лаву: ' + at(77, -61, 81))
    // падение с высоты на лаву: платформа под ногами, урона нет
    cmd('effect give Alpha instant_health 1 10 true'); await sleep(500)
    const hp0 = A.health
    cmd('tp Alpha 80.5 -50 81.5'); await sleep(3000)
    ok(A.health >= hp0, `урон от падения на лаву: ${hp0} -> ${A.health}`)
    ok(at(80, -61, 81) === 'stone', 'под приземлившимся нет плиты: ' + at(80, -61, 81))
    ok(Math.abs(A.entity.position.y - (-60)) < 0.3, 'Alpha не стоит на плите: y=' + A.entity.position.y)
  })
  await test('Стихия: плиту не сломать ни киркой, ни Буром, ни взрывом', async () => {
    const at = (x, y, z) => A.blockAt(new Vec3(x, y, z)).name
    // 1) обычная кирка: бьём плиту под ногами
    cmd('tp Alpha 80.5 -55 81.5'); await sleep(2500)
    await heldItem(A, 5, 'iron_pickaxe')
    await A.lookAt(new Vec3(A.entity.position.x, -60, A.entity.position.z), true); await sleep(300)
    const cur = A.blockAtCursor(6)
    ok(cur && cur.name === 'stone', 'под ногами нет плиты: ' + (cur && cur.name))
    await rawDig(A, cur.position, 1500, cur.face, null, 300)
    ok(at(cur.position.x, cur.position.y, cur.position.z) === 'stone', 'плиту сломали обычной киркой')
    // 2) Бур: ломаем траву рядом с плитой, горизонтальный слой 3×3 захватывает плиты x=77
    cmd('tp Alpha 76.5 -60 81.5'); await sleep(1200)
    A.setQuickBarSlot(2)
    await A.lookAt(new Vec3(76.5, -60, 81.5), true); await sleep(300)
    const floor = A.blockAtCursor(6)
    ok(floor && floor.position.x === 76 && floor.position.y === -61, 'курсор не на траве у плит: ' + JSON.stringify(floor && floor.position))
    ok(at(77, -61, 80) === 'stone' && at(77, -61, 82) === 'stone', 'плит рядом нет: ' + at(77, -61, 80))
    await rawDig(A, floor.position, 1500, floor.face, null, 150)
    ok(at(75, -61, 81) === 'air', 'Бур не сработал: трава рядом цела (' + at(75, -61, 81) + ')')
    for (const z of [80, 81, 82]) ok(at(77, -61, z) === 'stone', `Бур сломал плиту (77,-61,${z}): ${at(77, -61, z)}`)
    // 3) взрыв: плита остаётся, обычные блоки рядом разрушаются
    cmd('effect give Alpha resistance 20 4 true')
    cmd('tp Alpha 80.5 -55 81.5'); await sleep(2500)
    cmd('setblock 80 -60 83 dirt'); cmd('setblock 80 -60 79 dirt'); await sleep(300)
    ok(at(80, -61, 81) === 'stone', 'перед взрывом нет плиты: ' + at(80, -61, 81))
    cmd('summon tnt 80.5 -60 81.5 {fuse:0}'); await sleep(250)
    ok(at(80, -60, 83) !== 'dirt' || at(80, -60, 79) !== 'dirt', 'взрыва не было (грязь цела)')
    ok(at(80, -61, 81) === 'stone', 'плиту разрушил взрыв: ' + at(80, -61, 81))
  })

  console.log('\n== Детонатор')
  const arrowsLeft = () => A.inventory.items().filter(i => i.name === 'arrow').reduce((n, i) => n + i.count, 0)
    + (A.inventory.slots[45] && A.inventory.slots[45].name === 'arrow' ? A.inventory.slots[45].count : 0)
  let spawned = 0
  A.on('entitySpawn', e => { if (e.name === 'arrow') { spawned++; if (process.env.DEBUG) console.log('    arrow spawn', Date.now() % 100000, JSON.stringify(e.position)) } })
  await test('Детонатор: натяжение как у обычного лука, без стрел в инвентаре', async () => {
    cmd('clear Alpha arrow'); cmd('experience set Alpha 300 levels'); await sleep(400); await heldItem(A, 3, 'bow')
    const m = mark('Alpha'); await enchant(A, 14, 11)
    ok(await waitChat('Alpha', /нанесено/, 3000, m), 'чар не нанесён')
    cmd('tp Alpha 200 -60 0'); cmd('tp Bravo 200 -60 6'); cmd('effect clear Bravo'); await sleep(1800)
    ok(arrowsLeft() === 0, 'у бота уже есть стрелы')
    const hp0 = B.health, n0 = spawned
    await A.lookAt(B.entity.position.offset(0, 1.3, 0), true); await sleep(300)
    A.activateItem(); await sleep(1300)
    // пока тетива натянута, служебная стрела должна лежать у игрока (иначе натяжения не было бы)
    ok(arrowsLeft() === 1, 'во время натяжения нет служебной стрелы: ' + arrowsLeft())
    A.deactivateItem(); await sleep(2800)
    ok(spawned - n0 === 1, 'выпущено стрел: ' + (spawned - n0))
    ok(B.health <= hp0 - 2.5, `взрыв не нанёс урон: ${hp0} -> ${B.health}`)
    ok(B.health >= hp0 - 4, `урон больше 1.5 сердца (обычная стрела?): ${hp0} -> ${B.health}`)
    ok(arrowsLeft() === 0, 'служебная стрела осталась в инвентаре: ' + arrowsLeft())
  })
  // Отменённый выстрел Paper всё равно показывает клиенту спавн стрелы, поэтому считаем стрелы на сервере.
  const serverArrows = async () => {
    const n = srvLog.length; cmd('execute if entity @e[type=arrow]'); await sleep(500)
    const l = srvLog.slice(n).find(x => /Test (passed|failed)/.test(x))
    return !l ? 0 : /failed/.test(l) ? 0 : Number(/Count: (\d+)/.exec(l)[1])
  }
  await test('Детонатор: быстрый клик без натяжения не стреляет и ничего не оставляет', async () => {
    cmd('kill @e[type=arrow]'); await sleep(300)
    A.activateItem(); await sleep(150); A.deactivateItem(); await sleep(3000)
    const nArr = await serverArrows()
    if (process.env.DEBUG && nArr) { const n = srvLog.length; cmd('data get entity @e[type=arrow,limit=1] Pos'); cmd('data get entity @e[type=arrow,limit=1] Tags'); cmd('data get entity @e[type=arrow,limit=1] inGround'); await sleep(600); console.log('    ', srvLog.slice(n).join(' | ').slice(0, 400)) }
    ok(nArr === 0, 'слабый выстрел оставил стрелу в мире')
    ok(arrowsLeft() === 0, 'служебная стрела осталась: ' + arrowsLeft())
  })
  await test('Детонатор: слабый выстрел сразу после полного не создаёт стрелы', async () => {
    cmd('kill @e[type=arrow]'); await sleep(300)
    A.activateItem(); await sleep(1100); A.deactivateItem(); await sleep(100)
    A.activateItem(); await sleep(150); A.deactivateItem(); await sleep(3000)
    ok(await serverArrows() === 0, 'в мире осталась лишняя стрела')
    ok(arrowsLeft() === 0, 'служебная стрела осталась: ' + arrowsLeft())
  })

  await sleep(11000) // дождаться конца PvP-режима после попаданий по Bravo
  console.log('\n== регионы')
  await test('Регион защищает блоки от обычного игрока', async () => {
    cmd('tp Alpha 60 -60 60'); await sleep(800); A.chat('/rg pos1'); await sleep(500)
    cmd('tp Alpha 70 -40 70'); await sleep(800); A.chat('/rg pos2'); await sleep(500)
    const m = mark('Alpha'); A.chat('/rg create testzone')
    ok(await waitChat('Alpha', /создан/, 3000, m), 'регион не создан')
    cmd('tp Bravo 65 -60 65'); await sleep(1500)
    if (process.env.EXTRA_SK) { const m0 = mark('Alpha'); A.chat('/dbg'); await sleep(800); console.log('    ' + chat.Alpha.slice(m0).join(' | ')) }
    cmd('setblock 65 -60 66 dirt'); await sleep(800)
    const target = B.blockAt(new Vec3(65, -60, 66)); ok(target && target.name === 'dirt', 'нет блока: ' + (target && target.name))
    try {
      await rawDig(B, target.position, 1500)
      ok(B.blockAt(new Vec3(65, -60, 66)).name === 'dirt', 'блок в регионе сломан обычным игроком')
    } finally { A.chat('/rg delete testzone'); await sleep(600) }
    // после удаления региона тот же блок ломается
    await rawDig(B, target.position, 1500)
    ok(B.blockAt(new Vec3(65, -60, 66)).name === 'air', 'после удаления региона блок не ломается')
  })

  console.log('\n== кланы')
  if (process.env.EXTRA_SK) for (const t of ['&lBold', 'a&lBold', '&6Gold', 'Gold', '<red>x']) { const m0 = mark('Bravo'); B.chat('/t ' + t); await sleep(700); console.log('    probe', t, '→', chat.Bravo.slice(m0).join(' | ')) }
  await test('Название клана: форматирование и <теги> запрещены, цвета разрешены', async () => {
    for (const bad of ['&lBold', '<obfuscated>abc', '&kMagic', '&x&f&f&0&0&0&0Hex']) {
      const m = mark('Bravo'); B.chat('/clan create ' + bad)
      const hit = await waitChat('Bravo', /Название:|успешно создан/, 3000, m)
      ok(hit && /Название:/.test(hit), 'недопустимое название «' + bad + '» → ' + JSON.stringify(chat.Bravo.slice(m)))
      await sleep(300)
    }
    const m = mark('Bravo'); B.chat('/clan create &6Gold &bName')
    ok(await waitChat('Bravo', /успешно создан/, 3000, m), 'цветное название отклонено')
    B.chat('/clan delete'); await sleep(800)
  })
  await test('Приглашение, вступление и защита от урона по соклановцам', async () => {
    A.chat('/clan create TestClan'); await sleep(800)
    let m = mark('Alpha'); A.chat('/clan invite Bravo')
    ok(await waitChat('Alpha', /Приглашение отправлено/, 3000, m), 'приглашение не отправлено')
    m = mark('Bravo'); B.chat('/clan join testclan')
    await sleep(800); ok(chat.Bravo.slice(m).some(l => /вступил/.test(l)) || await waitChat('Alpha', /вступил/, 3000), 'вступление не прошло')
    cmd('tp Alpha 100 -60 0'); cmd('tp Bravo 100 -60 2'); await sleep(1500)
    const e = B.players.Alpha && B.players.Alpha.entity; ok(e, 'Bravo не видит Alpha')
    m = mark('Bravo'); B.attack(e)
    ok(await waitChat('Bravo', /Урон по соклановцам отключен/, 3000, m), 'урон по соклановцу не заблокирован')
    B.chat('/clan leave'); await sleep(800)
  })

  console.log('\n== бой')
  await test('Вампиризм лечит, удар включает PvP-режим, команды блокируются', async () => {
    cmd('effect clear Alpha'); cmd('effect give Alpha instant_health 1 10 true'); await sleep(800); A.setQuickBarSlot(0)
    cmd('tp Alpha 120 -60 0'); cmd('tp Bravo 120 -60 2'); await sleep(1500)
    cmd('damage Alpha 6 minecraft:generic'); await sleep(800)
    cmd('data get entity Alpha Health'); await sleep(500)
    if (process.env.DEBUG) console.log('    server:', srvLog.filter(l => /Alpha has the following entity data/.test(l)).pop())
    const before = A.health; if (process.env.DEBUG) console.log('    health before', before); ok(before < 17, 'не удалось снять здоровье: ' + before)
    const e = A.players.Bravo && A.players.Bravo.entity; ok(e, 'Alpha не видит Bravo')
    const ma = mark('Alpha'), mb = mark('Bravo')
    if (process.env.EXTRA_SK) { B.chat('/ab'); await sleep(600); console.log('    ab:', chat.Bravo.slice(mb).join('|')) }
    A.attack(e)
    if (process.env.DEBUG) { await sleep(800); cmd('data get entity Bravo Health'); await sleep(400); console.log('    bravo:', srvLog.filter(l => /Bravo has the following/.test(l)).pop(), '| pos', JSON.stringify(e.position), JSON.stringify(A.entity.position), A.heldItem && A.heldItem.name) }
    ok(await waitChat('Bravo', /Режим боя активирован/, 3000, mb), 'PvP-режим не включился у жертвы')
    ok(await waitChat('Alpha', /Режим боя активирован/, 3000, ma), 'PvP-режим не включился у атакующего')
    await sleep(500)
    if (process.env.EXTRA_SK) { B.chat('/pv'); await sleep(600); console.log('    pv:', chat.Bravo.slice(-3).join('|')) }
    ok(A.health > before, `здоровье не выросло: ${before} -> ${A.health}`)
    const mc = mark('Bravo'); B.chat('/clan top')
    ok(await waitChat('Bravo', /Команды заблокированы/, 3000, mc), 'команда не заблокирована в бою')
  })

  console.log('\n== антиспам')
  await test('Быстрый повтор одного сообщения приводит к муту', async () => {
    cmd('tp Bravo 0 -60 0'); await sleep(1000)
    const m = mark('Bravo')
    for (let i = 0; i < 8; i++) { B.chat('куплю алмазы ' + i); await sleep(120) }
    ok(await waitChat('Bravo', /Чат временно заблокирован/, 4000, m), 'мута нет')
  })

  await finish()
}

async function finish() {
  const bad = results.filter(r => !r[1])
  console.log(`\nИтого: ${results.length - bad.length}/${results.length} прошло`)
  const runtimeErrs = srvLog.filter(l => /\[Skript\]/.test(l) && /(Line \d+|exception|error)/i.test(l) && !/Checking for updates/.test(l))
  if (runtimeErrs.length) console.log('\nОшибки Skript в консоли:\n' + runtimeErrs.join('\n'))
  fs.writeFileSync(path.join(ROOT, 'last-run.log'), srvLog.join('\n'))
  for (const b of Object.values(bots)) b.quit()
  cmd('stop')
  await sleep(4000)
  process.exit(bad.length ? 1 : 0)
}

main().catch(async e => { console.error('FATAL', e); try { fs.writeFileSync(path.join(ROOT, 'last-run.log'), srvLog.join('\n')); cmd('stop') } catch {} ; setTimeout(() => process.exit(2), 3000) })
