// ═══════════════════════════════════════════════
//  PetOS — renderer.js
// ═══════════════════════════════════════════════

// ── STATE ──────────────────────────────────────
const state = {
  hp: 90, food: 70, happy: 80, energy: 60,
  sleeping: false, age: 0, ticks: 0,
  mood: 'idle'
}

// ── PIXEL ART (24×24) ──────────────────────────
// Cores: 0=transp 1=corpo 2=sombra 3=olho 4=blush 5=accent 6=alegre 7=zzz
const PAL = {
  1:'#a78bfa', 2:'#5b3fc4', 3:'#ffffff',
  4:'#fc5c9c', 5:'#c4b5fd', 6:'#ffe566', 7:'#7dd3fc'
}

// ── FRAMES 24×24 ── (idle0, idle1-blink, happy, sleep)
const F = {
  idle0: `
000000000000000000000000
000000002222222220000000
000000021111111120000000
000002111111111111200000
000021111111111111120000
000211112111111121112000
002111121311113121111200
002111123311113321111200
002111121311113121111200
002111111111111111111200
002111111141114111111200
002111111111211111111200
002111111121121111111200
002111111111211111111200
002111111111111111111200
000211111111111111112000
000021111111111111120000
000002221111111122200000
000002111222222111200000
000021112000000021120000
000021111000000011120000
000002211000000011200000
000000222000000022000000
000000000000000000000000
`.trim().split('\n').map(r => r.split('').map(Number)),

  idle1: `
000000000000000000000000
000000002222222220000000
000000021111111120000000
000002111111111111200000
000021111111111111120000
000211112111111121112000
002111122222111222111200
002111112222111222111200
002111112111111121111200
002111111111111111111200
002111111141114111111200
002111111111211111111200
002111111121121111111200
002111111111211111111200
002111111111111111111200
000211111111111111112000
000021111111111111120000
000002221111111122200000
000002111222222111200000
000021112000000021120000
000021111000000011120000
000002211000000011200000
000000222000000022000000
000000000000000000000000
`.trim().split('\n').map(r => r.split('').map(Number)),

  happy: `
000000000000000000000000
000000002222222220000000
000000021111111120000000
000002111111111111200000
000021111111111111120000
000211116111111161112000
002111161611113161611200
002111116611113366111200
002111161611113161611200
002111111111111111111200
002111111141114111111200
002111111211111112111200
002111111121111121111200
002111111112222211111200
002111111111111111111200
000211111111111111112000
000021111111111111120000
000002221111111122200000
000002111222222111200000
000021112000000021120000
000021111000000011120000
000002211000000011200000
000000222000000022000000
000000000000000000000000
`.trim().split('\n').map(r => r.split('').map(Number)),

  sad: `
000000000000000000000000
000000002222222220000000
000000021111111120000000
000002111111111111200000
000021111111111111120000
000211112111111121112000
002111121311113121111200
002111143311113341111200
002111121311113121111200
002111111111111111111200
002111111111111111111200
002111111122221111111200
002111111112221111111200
002111111111111111111200
002111111111111111111200
000211111111111111112000
000021111111111111120000
000002221111111122200000
000002111222222111200000
000021112000000021120000
000021111000000011120000
000002211000000011200000
000000222000000022000000
000000000000000000000000
`.trim().split('\n').map(r => r.split('').map(Number)),

  sleep: `
000000000000000000000000
000000002222222220000000
000000021111111120000000
000002111111111111200000
000021111111111111120000
000211112111111121112000
002111122222111222111200
002111122222111222111200
002111122222111222111200
002111111111111111111200
002111111111771111111200
002111111117771111111200
002111111117771111111200
002111111111111111111200
002111111111111111111200
000211111111111111112000
000021111111111111120000
000002221111111122200000
000002111222222111200000
000021112000000021120000
000021111000000011120000
000002211000000011200000
000000222000000022000000
000000000000000000000000
`.trim().split('\n').map(r => r.split('').map(Number)),

  eat: `
000000000000000000000000
000000002222222220000000
000000021111111120000000
000002111111111111200000
000021111111111111120000
000211112111111121112000
002111121316113121111200
002111123316113321111200
002111121316113121111200
002111111111111111111200
002111116141116111111200
002111116111116111111200
002111116666666111111200
002111111111111111111200
002111111111111111111200
000211111111111111112000
000021111111111111120000
000002221111111122200000
000002111222222111200000
000021112000000021120000
000021111000000011120000
000002211000000011200000
000000222000000022000000
000000000000000000000000
`.trim().split('\n').map(r => r.split('').map(Number))
}

// ── CANVAS ─────────────────────────────────────
const canvas = document.getElementById('petCanvas')
const ctx = canvas.getContext('2d')
ctx.imageSmoothingEnabled = false

function drawGrid(grid) {
  ctx.clearRect(0, 0, 24, 24)
  for (let y = 0; y < grid.length; y++) {
    for (let x = 0; x < grid[y].length; x++) {
      const c = grid[y][x]
      if (c === 0) continue
      ctx.fillStyle = PAL[c] || '#fff'
      ctx.fillRect(x, y, 1, 1)
    }
  }
}

// ── ANIMATION LOOP ─────────────────────────────
let tick = 0
let bounceY = 0
let bounceDir = 1
let currentSpecialFrame = null
let specialTimer = 0

function animate() {
  tick++

  // Bounce idle
  if (!state.sleeping) {
    bounceY += 0.06 * bounceDir
    if (Math.abs(bounceY) > 1.2) bounceDir *= -1
  } else {
    bounceY = 0
  }
  canvas.style.transform = `translateY(${bounceY.toFixed(2)}px)`

  // Special frame override (eat anim etc)
  if (currentSpecialFrame) {
    drawGrid(F[currentSpecialFrame])
    if (--specialTimer <= 0) currentSpecialFrame = null
    requestAnimationFrame(animate)
    return
  }

  // Mood-based frame
  if (state.sleeping) {
    // zzz wobble
    drawGrid(tick % 80 < 40 ? F.sleep : F.idle0)
  } else if (state.happy < 25 || state.food < 20) {
    drawGrid(F.sad)
  } else if (state.happy > 82) {
    drawGrid(tick % 30 < 15 ? F.happy : F.idle0)
  } else {
    // blink every ~3.5s
    drawGrid(tick % 105 < 4 ? F.idle1 : F.idle0)
  }

  requestAnimationFrame(animate)
}

// ── BARS ───────────────────────────────────────
function setStat(key, val) {
  val = Math.max(0, Math.min(100, Math.round(val)))
  state[key] = val
  const el = document.getElementById(`bar-${key}`)
  const vl = document.getElementById(`val-${key}`)
  if (el) el.style.width = val + '%'
  if (vl) vl.textContent = val
  // Flash warning color
  if (val < 20) el && (el.style.filter = 'brightness(1.5)')
  else el && (el.style.filter = '')
}

// ── LOG ────────────────────────────────────────
const logEl = document.getElementById('log')
function log(msg, type = '') {
  const d = new Date()
  const t = `${String(d.getHours()).padStart(2,'0')}:${String(d.getMinutes()).padStart(2,'0')}:${String(d.getSeconds()).padStart(2,'0')}`
  const line = document.createElement('div')
  line.className = 'log-line ' + type
  line.textContent = `[${t}] ${msg}`
  logEl.appendChild(line)
  logEl.scrollTop = logEl.scrollHeight
  if (logEl.children.length > 30) logEl.firstChild.remove()
}

// ── BUBBLE ─────────────────────────────────────
let bubbleTO
function bubble(txt) {
  const el = document.getElementById('bubble')
  el.textContent = txt
  el.classList.add('show')
  clearTimeout(bubbleTO)
  bubbleTO = setTimeout(() => el.classList.remove('show'), 2800)
}

// ── ACTIONS ────────────────────────────────────
const ACTIONS = {
  feed: {
    effects: { food: +25, hp: +5, energy: +3 },
    frame: 'eat', frameTime: 90,
    msgs: ['Nom nom nom~', 'Que delícia! 😋', 'Mais um pedaço!', 'Obrigado!', 'Yummy!'],
    logMsg: 'Alimentado com sucesso.',
    sleepOk: true
  },
  play: {
    effects: { happy: +22, energy: -18, food: -6 },
    frame: 'happy', frameTime: 80,
    msgs: ['Wheee! 🎉', 'Isso é demais!', 'Mais, mais!', 'Hahaha!', 'Bora bora!'],
    logMsg: 'Brincando feliz!',
    sleepOk: false
  },
  sleep: {
    effects: { energy: +35, hp: +8 },
    frame: 'sleep', frameTime: 60,
    msgs: ['Zzz...', 'Sonhos bonitos 💤', 'Até mais tarde~', 'Hmmm... zzz'],
    logMsg: 'Dormindo...',
    sleepOk: true,
    toggle: true
  },
  medicine: {
    effects: { hp: +25 },
    frame: null, frameTime: 0,
    msgs: ['Que amargo! 😖', 'Mas me ajuda...', 'Curado! ✨', 'Obrigado!'],
    logMsg: 'Tomou remédio.',
    sleepOk: true
  }
}

function doAction(type) {
  const a = ACTIONS[type]
  if (!a) return

  if (state.sleeping && !a.sleepOk) {
    bubble('Zzz... deixa eu dormir! 😴')
    log('Pet está dormindo, não pode fazer isso.', 'warn')
    return
  }

  // Toggle sleep
  if (a.toggle) {
    state.sleeping = !state.sleeping
    if (!state.sleeping) {
      log('Pet acordou!', 'sys')
      bubble('Bom dia! 🌅')
      document.getElementById('btn-sleep').querySelector('.icon').textContent = '💤'
      return
    } else {
      document.getElementById('btn-sleep').querySelector('.icon').textContent = '⏰'
    }
  }

  // Apply effects
  Object.entries(a.effects).forEach(([k, v]) => setStat(k, state[k] + v))

  // Special frame
  if (a.frame) {
    currentSpecialFrame = a.frame
    specialTimer = a.frameTime
  }

  const msg = a.msgs[Math.floor(Math.random() * a.msgs.length)]
  bubble(msg)
  log(a.logMsg + ' ' + msg)
  checkMood()
}

// ── MOOD / WARNINGS ────────────────────────────
function checkMood() {
  const alerts = []
  if (state.food   < 20) alerts.push('com fome')
  if (state.happy  < 20) alerts.push('triste')
  if (state.energy < 20) alerts.push('exausto')
  if (state.hp     < 20) alerts.push('doente')
  if (alerts.length) {
    log(`⚠ Pet está ${alerts.join(', ')}!`, 'err')
  }
}

// ── RANDOM PET MESSAGES ────────────────────────
const randomMsgs = [
  'Ei, você tá aí? 👀', 'Tô com saudade!', 'Bored... 😑',
  'Tenho fome!', 'Quer brincar?', ':3', '*vibra animado*',
  'Que dia bonito!', 'Olha pra mim!', 'Psiu... 🤫'
]

// ── DECAY LOOP (a cada 10s) ────────────────────
setInterval(() => {
  state.ticks++

  if (state.sleeping) {
    setStat('energy', state.energy + 4)
    setStat('hp',     state.hp + 2)
    setStat('food',   state.food - 1)
  } else {
    setStat('food',   state.food  - 4)
    setStat('happy',  state.happy - 3)
    setStat('energy', state.energy - 2)
    if (state.food < 20) setStat('hp', state.hp - 2)
  }

  // Aging
  state.age = Math.floor(state.ticks / 6)
  document.getElementById('age-text').textContent =
    `IDADE: ${state.age} dias`

  checkMood()

  // Random msgs
  if (Math.random() < 0.18 && !state.sleeping) {
    bubble(randomMsgs[Math.floor(Math.random() * randomMsgs.length)])
  }
}, 10000)

// ── BOOT ───────────────────────────────────────
log('Sistema PetOS iniciado.', 'sys')
log('Olá! Cuide bem do seu pet. 💜', 'sys')
drawGrid(F.idle0)
animate()
