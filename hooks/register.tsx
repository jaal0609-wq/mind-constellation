import type { Register, ThemeSetArgs, ThemeSound, ThemeStyle } from 'claude-code'

import { makeColors } from './make-colors.js'

// Black, white words, and a spectrum for meaning. A night-only look.
const { theme, problems } = makeColors({
  label: 'Mind constellation',
  only: 'dark',
  roles: { accent: '#6ea8ff', danger: '#f0506e', success: '#5fe36a', warning: '#f5a623', pro: '#c06cf0' },
  dark: {
    gray: {
      anchors: {
        'surface-0': '#000000',
        'surface-1': '#09090a',
        'surface-2': '#101012',
        'surface-3': '#151518',
        'text-primary': '#f6f6f7',
        'text-secondary': '#cdcdd2',
        'text-muted': '#a3a3ab',
      },
    },
  },
})

const W = 1600
const H = 1000
const CX = 838
const CY = 470

// One turn of the cloud, in seconds.
const TURN = 80
const PHASES = 12
const BANDS = 6
const BAND_WIDTH = 135
const EASE = 'cubic-bezier(.37,0,.63,1)'

const WHITE = '#d9dce3'
const HUES = ['#f0506e', '#f5a623', '#f5d547', '#5fe36a', '#6ea8ff', '#c06cf0', '#ff7ad9']

// A small seeded generator, so the cloud is the same every time it loads.
const seeded = (seed: number) => {
  let a = seed

  return () => {
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t

    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

const rand = seeded(11)
const gauss = () => (rand() + rand() + rand() + rand() - 2) / 1.16
const pick = <T,>(list: readonly T[]): T => list[Math.floor(rand() * list.length)]!

// A point of the cloud: its distance from the axis, its angle round it, its
// height, and how it draws.
type Point = { r: number; phi: number; y: number; color: string; isBig: boolean }

const points: Point[] = []

const add = (x: number, z: number, y: number, color: string) => {
  const r = Math.min(Math.hypot(x, z), BANDS * BAND_WIDTH - 1)
  const phi = (Math.atan2(z, x) + Math.PI * 2) % (Math.PI * 2)

  if (y > 40 && y < H - 60) {
    points.push({ r, phi, y, color, isBig: rand() < 0.16 })
  }
}

// The body: a soft lumpy mass, mostly pale with flecks of every hue.
for (let i = 0; i < 1250; i += 1) {
  add(gauss() * 340, gauss() * 340, CY + gauss() * 265, rand() < 0.22 ? pick(HUES) : WHITE)
}

// Knots of one hue each, where a subject gathers.
for (let k = 0; k < 6; k += 1) {
  const angle = rand() * Math.PI * 2
  const reach = 140 + rand() * 400
  const height = CY + (rand() - 0.5) * 640
  const hue = HUES[k % HUES.length]!

  for (let i = 0; i < 130; i += 1) {
    add(
      Math.cos(angle) * reach + gauss() * 80,
      Math.sin(angle) * reach + gauss() * 80,
      height + gauss() * 80,
      rand() < 0.75 ? hue : WHITE,
    )
  }
}

// A thin halo of strays.
for (let i = 0; i < 420; i += 1) {
  const angle = rand() * Math.PI * 2
  const reach = 380 + rand() * 420

  add(Math.cos(angle) * reach, Math.sin(angle) * reach, CY + gauss() * 380, rand() < 0.12 ? pick(HUES) : WHITE)
}

const n1 = (v: number) => v.toFixed(1)

// Points that share a ring and a slice of the turn move as one group, so the
// whole cloud turns on a few dozen animations.
const groups = new Map<number, Point[]>()

for (const p of points) {
  const band = Math.floor(p.r / BAND_WIDTH)
  const phase = Math.round((p.phi / (Math.PI * 2)) * PHASES) % PHASES
  const key = band * PHASES + phase
  const list = groups.get(key)

  if (list) {
    list.push(p)
  } else {
    groups.set(key, [p])
  }
}

const restX = (p: Point) => CX + p.r * Math.cos(p.phi)

const drawGroup = (key: number, list: Point[]): string => {
  const band = Math.floor(key / PHASES)
  const phase = key % PHASES
  const ring = (band + 0.5) * BAND_WIDTH
  const angle = (phase / PHASES) * Math.PI * 2
  const rest = ring * Math.cos(angle)

  // Where the group is in its turn when the scene starts.
  const start = (((Math.PI - angle) / (Math.PI * 2)) * TURN + TURN) % TURN
  const depth = (start + TURN / 4) % TURN

  const dots = new Map<string, string>()

  for (const p of list) {
    const k = `${p.color}|${p.isBig ? 'b' : 's'}`

    dots.set(k, `${dots.get(k) ?? ''}M${n1(restX(p))} ${n1(p.y)}h0`)
  }

  const parts: string[] = []

  for (const [k, d] of dots) {
    const [color, size] = k.split('|')

    parts.push(`<path class="${size}${color === WHITE ? ' w' : ''}" stroke="${color}" d="${d}"/>`)
  }

  // Fine lines between neighbours: a faint web, and a spark that runs along it.
  const sparks = band === 0 ? 1 : 2

  for (let i = 0; i < sparks && list.length > 3; i += 1) {
    const a = pick(list)
    const near = list
      .filter(b => b !== a && Math.hypot(restX(b) - restX(a), b.y - a.y) < 190)
      .sort((p, q) => Math.abs(restX(q) - restX(a)) - Math.abs(restX(p) - restX(a)))
    const b = near[0]
    const c = b && near.find(p => p !== b && Math.hypot(restX(p) - restX(b), p.y - b.y) < 190)

    if (!b) {
      continue
    }

    const d = `M${n1(restX(a))} ${n1(a.y)}L${n1(restX(b))} ${n1(b.y)}${c ? `L${n1(restX(c))} ${n1(c.y)}` : ''}`
    const color = a.color === WHITE ? pick(HUES) : a.color
    const seconds = 9 + Math.floor(rand() * 14)
    const delay = Math.floor(rand() * seconds * 10) / 10

    parts.push(
      `<path class="l" stroke="${color}" d="${d}"/>`,
      `<path class="f" pathLength="1" stroke="${color}" d="${d}" style="animation-duration:${seconds}s;animation-delay:-${delay}s"/>`,
    )
  }

  const style = `--a:${n1(-ring - rest)}px;--b:${n1(ring - rest)}px;animation-delay:-${n1(start)}s,-${n1(depth)}s`

  return `<g class="g" style="${style}">${parts.join('')}</g>`
}

const SCENE = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMid slice"><style>
path{fill:none;stroke-linecap:round}
.s{stroke-width:2.4}
.b{stroke-width:4.2}
.w{opacity:.85}
.l{stroke-width:.8;opacity:.3}
.f{stroke-width:1.8;stroke-dasharray:.4 2;stroke-dashoffset:.4;opacity:0;animation:fire linear infinite}
.g{animation:spin ${TURN / 2}s ${EASE} infinite alternate,depth ${TURN / 2}s ${EASE} infinite alternate}
@keyframes spin{from{transform:translateX(var(--a))}to{transform:translateX(var(--b))}}
@keyframes depth{from{opacity:.5}to{opacity:1}}
@keyframes fire{0%{stroke-dashoffset:.4;opacity:0}1%{opacity:.95}8%{stroke-dashoffset:-1;opacity:.95}9%,100%{stroke-dashoffset:-1;opacity:0}}
</style><defs><radialGradient id="glow" cx="0.524" cy="0.47" r="0.56"><stop offset="0" stop-color="#3a2a8c" stop-opacity=".42"/><stop offset=".55" stop-color="#16224f" stop-opacity=".2"/><stop offset="1" stop-color="#000000" stop-opacity="0"/></radialGradient></defs><rect fill="#000000" width="${W}" height="${H}"/><rect fill="url(#glow)" width="${W}" height="${H}"/>${[...groups].map(([key, list]) => drawGroup(key, list)).join('')}</svg>`

const LOOK: ThemeSetArgs = {
  colors: theme,
  overrideColorScheme: 'dark',
  backdrop: { scene: 'brain', glass: { blur: 0, tint: '#000000', opacity: 0.4 } },
}

// Quiet by design: it plays for hours beside someone's work, and only once
// the person turns the theme's sound on.
const SOUND: ThemeSound = {
  ambience: {
    reverb: 0.45,
    layers: [
      { wave: 'sine', notes: ['C2', 'G2'], drone: true, gain: 0.1, tremolo: { hz: 0.08, depth: 0.4 } },
      { wave: 'bell', notes: ['C5', 'E5', 'G5', 'B5', 'D6'], scatter: 0.1, gain: 0.07, release: 2.2 },
      { wave: 'crackle', scatter: 0.4, gain: 0.03, release: 0.05, filter: { type: 'highpass', hz: 3000 } },
    ],
  },
  cues: {
    send: { layers: [{ wave: 'sine', notes: ['G4', 'D5'], step: 0.07, gain: 0.2, release: 0.25 }] },
    tool: { layers: [{ wave: 'crackle', gain: 0.05, release: 0.04, filter: { type: 'highpass', hz: 2500 } }] },
    done: { layers: [{ wave: 'bell', notes: ['E5', 'B5'], step: 0.12, gain: 0.22, release: 1.2 }], reverb: 0.3 },
    ask: { layers: [{ wave: 'triangle', notes: ['A4', 'E5'], step: 0.1, gain: 0.18, release: 0.4 }] },
    error: { layers: [{ wave: 'sine', notes: ['E4', 'Bb3'], step: 0.14, gain: 0.2, release: 0.5 }] },
    click: { layers: [{ wave: 'bell', notes: ['C5', 'D5', 'E5', 'G5', 'A5', 'C6'], gain: 0.18, release: 1 }] },
  },
}

const STYLE: ThemeStyle = {
  UserMessage: { backgroundColor: '#0b0b0d', borderColor: 'border-stronger', borderWidth: 1, radius: 3 },
  ToolUse: { backgroundColor: '#08080acc', radius: 3, paddingX: 6 },
}

// The fullest look first, then without what an older build may refuse.
const LOOKS: readonly ThemeSetArgs[] = [{ ...LOOK, style: STYLE, sound: SOUND }, { ...LOOK, style: STYLE }, LOOK]

export const register: Register = on => {
  on('session.start', async ($, e, next) => {
    const unpainted = problems.find(line => line.startsWith("Desktop won't paint"))

    if (unpainted !== undefined) {
      $.ui.toast(unpainted)
    }

    let set

    for (const look of LOOKS) {
      try {
        set = await $.theme.set(look)
        break
      } catch (error) {
        $.ui.log(String(error))
      }
    }

    if (set === undefined) {
      return next(e)
    }

    if (!set.isDrawn) {
      $.ui.status(set.reason)
    }

    return next(e)
  })

  on('ui.render', { component: 'Backdrop' }, ($, e, next) => {
    if (e.surface !== 'desktop' && e.surface !== 'mobile') {
      return next(e)
    }

    const { Svg } = $.ui.resolve(e)

    return <Svg source={SCENE} alt="A slowly turning cloud of coloured points with fine sparks running between them" isInteractive />
  })
}
