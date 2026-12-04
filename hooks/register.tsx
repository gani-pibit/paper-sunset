import type { EngineInterface, Register, ThemeColor, ThemeMessageRule, ThemeSetArgs } from 'claude-code'

import { makeColors } from './make-colors.js'

const SCENE_ID = 'paper-sunset'

const rand = (lo: number, hi: number) => lo + Math.random() * (hi - lo)
const r1 = (v: number) => Math.round(v * 10) / 10

// Shapes are written into <defs> as the scene is built, then each is cut from paper by `paper`.
let defs = ''
const shape = (id: string, d: string) => {
  defs += `<path id="${id}" d="${d}"/>`
  return id
}

// Each piece of paper drawn four times: far shadow, near shadow, a light lip, then the paper.
const paper = (id: string, paint: string) =>
  `<use href="#${id}" transform="translate(6 10)" class="shade far"/>` +
  `<use href="#${id}" transform="translate(2.5 4)" class="shade near"/>` +
  `<use href="#${id}" transform="translate(-1.2 -1.2)" class="lip"/>` +
  `<use href="#${id}" class="${paint}"/>`

// A scissor-cut circle: a polygon with a little wobble.
function cutCircle(cx: number, cy: number, r: number, sides: number): string {
  const pts: string[] = []
  for (let k = 0; k < sides; k++) {
    const a = (k / sides) * Math.PI * 2
    const rr = r + rand(-r * 0.012, r * 0.012)
    pts.push(`${r1(cx + Math.cos(a) * rr)} ${r1(cy + Math.sin(a) * rr)}`)
  }
  return `M${pts.join('L')}Z`
}

// A wave band across the whole width, faceted along its crest.
function wave(i: number, base: number, amp: number, step: number): string {
  const phase = rand(0, 6)
  let d = `M-160 1100L-160 ${base}`
  for (let x = -160; x <= 1780; x += step) {
    d += `L${x} ${r1(base + amp * Math.sin(x / 150 + phase) + rand(-3, 3))}`
  }
  d += 'L1780 1100Z'
  return `<g class="bob" style="animation-duration:${r1(rand(18, 30))}s;animation-delay:${r1(-rand(0, 20))}s">${paper(shape(`w${i}`, d), `sea${i}`)}</g>`
}

// A cloud: overlapping paper puffs on a flat base, all one cut piece.
function cloud(id: string, puffs: readonly (readonly [number, number, number])[], w: number): string {
  const d = puffs.map(([x, y, r]) => cutCircle(x, y, r, 14)).join('') + `M0 0L${w} 0L${w} 14L0 14Z`
  return paper(shape(id, d), 'cloud')
}

const gull = (x: number, y: number, s: number, i: number) =>
  `<g class="fly" style="animation-duration:${34 + i * 8}s;animation-delay:${-i * 9}s">` +
  `<path class="gull" transform="translate(${x} ${y}) scale(${s})" d="M-16 0L-8 -6L0 0L8 -6L16 0L8 -3L0 2L-8 -3Z"/></g>`

const SUN =
  `<g transform="translate(1310 735)"><g class="orb">` +
  `<g class="halo">${paper(shape('halo2', cutCircle(0, 0, 235, 44)), 'halo2')}</g>` +
  paper(shape('halo1', cutCircle(0, 0, 188, 40)), 'halo1') +
  paper(shape('sun', cutCircle(0, 0, 142, 36)), 'sun') +
  `</g></g>`

const CLOUDS =
  `<g class="drift"><g transform="translate(110 205)">${cloud('c1', [[50, 0, 38], [105, -22, 52], [170, -8, 42], [222, 2, 30]], 260)}</g>` +
  `<g transform="translate(1190 225) scale(.85)">${cloud('c2', [[40, 0, 32], [92, -18, 46], [150, -4, 36]], 190)}</g></g>` +
  `<g class="drift2"><g transform="translate(560 120) scale(.6)">${cloud('c3', [[40, 0, 34], [95, -20, 48], [150, 0, 34]], 190)}</g></g>`

// Low hills on the far left of the horizon, for depth.
const HILLS =
  paper(shape('h1', 'M-60 780L-60 650L40 610L130 590L230 615L330 660L420 700L470 730L500 780Z'), 'hill1') +
  paper(shape('h2', 'M-60 780L-60 700L60 672L170 680L260 712L320 745L340 780Z'), 'hill2')

// A small paper sailboat out on the water.
const BOAT =
  `<g class="bob" style="animation-duration:9s"><g transform="translate(360 800)">` +
  paper(shape('sail', 'M2 -6L2 -92L48 -10Z'), 'sail') +
  paper(shape('jib', 'M-4 -8L-4 -70L-32 -12Z'), 'jib') +
  paper(shape('hull', 'M-44 -4L56 -4L44 12L-34 12Z'), 'hull') +
  `</g></g>`

// The sun's path on the water: short strokes that come and go.
function glints(): string {
  let out = ''
  for (let k = 0; k < 10; k++) {
    const w = Math.round(rand(24, 80) * (1 - k * 0.05))
    out += `<rect class="glint" x="${Math.round(1310 - w / 2 + rand(-70, 70))}" y="${772 + k * 21}" width="${w}" height="3" rx="1.5" style="animation-delay:${r1(-rand(0, 6))}s"/>`
  }
  return out
}

// Stars, seen only at night.
function stars(count: number): string {
  let out = ''
  for (let i = 0; i < count; i++) {
    out += `<circle class="star" cx="${Math.round(rand(20, 1580))}" cy="${Math.round(rand(20, 520))}" r="${r1(rand(0.8, 2))}" style="animation-duration:${r1(rand(3, 7))}s;animation-delay:${r1(-rand(0, 7))}s"/>`
  }
  return out
}

const STYLE = `
.sky0{stop-color:#f1d4ec}.sky1{stop-color:#ffd2b8}.sky2{stop-color:#ffe4a8}
.shade{fill:#6a3a40}.far{opacity:.07}.near{opacity:.13}.lip{fill:#ffffff;opacity:.45}
.sun{fill:#ff9a5c}.halo1{fill:#ffb97c}.halo2{fill:#ffd49e}
.cloud{fill:#fff6f1}
.hill1{fill:#e7b7c4}.hill2{fill:#d79bb0}
.sea0{fill:#a6d8d2}.sea1{fill:#82c3c2}.sea2{fill:#5daaaf}.sea3{fill:#418f9b}.sea4{fill:#2f7487}
.sail{fill:#fffaf5}.jib{fill:#ffd7c2}.hull{fill:#c8604a}
.glint{fill:#fff3d6;animation:glint 5s ease-in-out infinite alternate}
.gull{fill:#5a4a5e}
.star{fill:#ffffff;opacity:0}
.halo{animation:breathe 12s ease-in-out infinite alternate}
.bob{animation:bob ease-in-out infinite alternate}
.drift{animation:drift 70s ease-in-out infinite alternate}
.drift2{animation:drift 90s ease-in-out infinite alternate-reverse}
.fly{animation:fly linear infinite}
@keyframes bob{from{transform:translate(-12px,0)}to{transform:translate(12px,4px)}}
@keyframes drift{from{transform:translateX(-30px)}to{transform:translateX(30px)}}
@keyframes breathe{from{opacity:.75}to{opacity:1}}
@keyframes glint{from{opacity:.2}to{opacity:.9}}
@keyframes fly{0%{transform:translate(0,0)}50%{transform:translate(-60px,-14px)}100%{transform:translate(0,0)}}
@keyframes twinkle{from{opacity:.15}to{opacity:.8}}
@media (prefers-color-scheme: dark){
.sky0{stop-color:#0c0f2c}.sky1{stop-color:#1b1b46}.sky2{stop-color:#352a58}
.shade{fill:#000000}.far{opacity:.25}.near{opacity:.35}.lip{fill:#c9d4ff;opacity:.12}
.sun{fill:#eef0ff}.halo1{fill:#5d66aa}.halo2{fill:#363d7c}
.cloud{fill:#2a2e58}
.hill1{fill:#2c2a55}.hill2{fill:#3a3364}
.sea0{fill:#2a3f6c}.sea1{fill:#22365f}.sea2{fill:#1b2c53}.sea3{fill:#142347}.sea4{fill:#0e1a39}
.sail{fill:#d8dcf5}.jib{fill:#9ea6d6}.hull{fill:#6c3a48}
.glint{fill:#d6deff}.gull{fill:#c9d4ff}
.star{animation:twinkle ease-in-out infinite alternate}
.orb{transform:translate(-40px,-430px) scale(.45)}
}
`

// At night the sun's place is taken by a small moon high in the sky.
// The sky is left open in the middle for the chat; the sun, hills and boat sit low at the edges.
const BODY =
  stars(40) +
  CLOUDS +
  gull(1150, 520, 1.2, 0) +
  gull(1215, 478, 0.9, 1) +
  gull(1075, 560, 0.8, 2) +
  SUN +
  HILLS +
  wave(0, 772, 9, 60) +
  BOAT +
  wave(1, 826, 12, 70) +
  glints() +
  wave(2, 880, 14, 80) +
  wave(3, 936, 12, 70) +
  wave(4, 980, 10, 60)

const SCENE =
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1600 1000" preserveAspectRatio="xMidYMid slice">` +
  `<style>${STYLE}</style>` +
  `<defs><linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop class="sky0" offset="0"/><stop class="sky1" offset=".55"/><stop class="sky2" offset=".78"/></linearGradient>${defs}</defs>` +
  `<rect width="1600" height="1000" fill="url(#sky)"/>` +
  BODY +
  `</svg>`

// Your messages: a wash of two sunset hues over the mode's own paper, cut out with a hard paper shadow.
const note = (from: ThemeColor, to: ThemeColor): ThemeMessageRule => ({
  color: 'text-primary',
  backgroundColor: 'surface-2',
  fill: { gradient: { stops: [from, to], angle: Math.round(rand(100, 200)) } },
  radius: [18, 18, 4, 18],
  paddingX: 16,
  paddingY: 11,
  shadow: { x: 3, y: 4, blur: 0, color: '#b0503a40' },
})

// Claude's replies: plain paper with a thin border, so colour always means the person.
const card: ThemeMessageRule = {
  backgroundColor: 'surface-2',
  borderColor: 'border',
  borderWidth: 1,
  radius: 14,
  paddingX: 18,
  paddingY: 14,
  shadow: { x: 2, y: 3, blur: 0, color: '#4a2a3a24' },
}

const { theme, problems } = makeColors({
  label: 'Paper Sunset',
  roles: { accent: '#d0583c', danger: '#b3392f', success: '#2f7f7a', warning: '#a86f14', pro: '#7a4f94' },
  light: {
    gray: {
      anchors: {
        'surface-0': '#fbede9',
        'surface-1': '#fdf5f2',
        'surface-2': '#fffaf8',
        'text-primary': '#2b2130',
        'text-secondary': '#4d4052',
        'text-muted': '#6c5f70',
      },
    },
  },
  dark: {
    gray: {
      anchors: {
        'surface-0': '#11132b',
        'surface-1': '#171a35',
        'surface-2': '#1e2140',
        'surface-3': '#25294b',
        'text-primary': '#ece8f4',
        'text-secondary': '#c8c3d6',
        'text-muted': '#a29db3',
      },
    },
  },
})

const BASE: ThemeSetArgs = {
  colors: theme,
  backdrop: { scene: SCENE_ID, glass: { blur: 8, opacity: 0.25 } },
}

// Sunset hues at 40%, the most that keeps light text readable in dark mode.
const HUES: readonly ThemeColor[] = ['#ffb08a66', '#ff9a8a66', '#ffd76a66', '#f5a8d066', '#8fd3cc66', '#c9b0ff66']

const look = (): ThemeSetArgs => {
  const hues = [...HUES].sort(() => Math.random() - 0.5)
  return {
    ...BASE,
    style: {
      Heading: { fontFamily: ['serif'] },
      UserMessage: [0, 1, 2, 3].map(i => note(hues[i]!, hues[i + 1]!)),
      AssistantMessage: card,
      ToolUse: {
        backgroundColor: 'surface-1',
        borderColor: 'border',
        borderWidth: 1,
        radius: 8,
        paddingX: 10,
      },
    },
  }
}

// Whether a window has drawn the theme in this session yet.
let drawn = false

async function apply($: EngineInterface): Promise<void> {
  let set
  try {
    set = await $.theme.set(look())
  } catch (error) {
    // Older builds refuse `style`; keep the colours and the sea.
    $.ui.log(String(error))
    set = await $.theme.set(BASE)
  }
  drawn = set.isDrawn
}

export const register: Register = on => {
  on('session.start', async ($, e, next) => {
    const unpainted = problems.find(p => p.startsWith("Desktop won't paint"))
    if (unpainted !== undefined) {
      $.ui.toast(unpainted)
    }
    await apply($)
    // A new session starts before its window attaches, so the first set can go undrawn: retry for two minutes.
    if (!drawn) {
      let tries = 0
      const retry = $.clock.every(2000, async () => {
        tries += 1
        await apply($)
        if (drawn || tries >= 60) {
          retry.cancel()
        }
      })
    }
    return next(e)
  })

  // Past the retries, the next prompt tries again.
  on('prompt.submit', async ($, e, next) => {
    if (!drawn) {
      await apply($)
    }
    return next(e)
  })

  on('ui.render', { component: 'Backdrop' }, ($, e, next) => {
    if ((e.surface !== 'desktop' && e.surface !== 'mobile') || e.props.scene !== SCENE_ID) {
      return next(e)
    }
    const { Svg } = $.ui.resolve(e)
    return <Svg source={SCENE} alt="A cut-paper sunset over a layered sea, with clouds, gulls and a sailboat" />
  })
}
