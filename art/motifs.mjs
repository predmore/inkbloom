// Ready-made things for the drawings, written with the drawing language itself: textures, weather,
// plants, buildings, household things and animals.
//
// What the parameters mean, unless a comment says something else:
//   x, y      where the thing stands: its foot, or its middle for blossoms and things in the air
//   w, h      its width and height, in units       radius   half its width
//   scale     its size, where 1 is the usual one   variant  which of several looks, from 0
//   color, color2   letters of colors (see scene.mjs); parts next to each other often take turns
//   count     how many parts                       points   as in outlines.mjs: '0,0 40,-20! 90,10'
import * as s from './shapes.mjs'
import { r, ink, at, each } from './scene.mjs'
import {
  parsePoints,
  softOutline,
  along,
  pol,
  ARCH,
  B,
  E,
  F,
  L,
  O,
  P,
  PET,
  Q,
  RR,
  STAR,
  T
} from './outlines.mjs'

const toAngle = ([dx, dy]) => (Math.atan2(dy, dx) * 180) / Math.PI

// ---- Pairs

export const pair = (color, shape, w) => {
  r(color, shape, w)
  r(color, F(shape), w)
}

export const pairInk = (shape, w, fill) => {
  ink(shape, w, fill)
  ink(F(shape), w, fill)
}

// ---- Textures: short lines, and fields of small shapes to be cut with within()

// Ticks along the points, at `angle` degrees to the way (90 = to its right): fur, grass, bark,
// stitches.
export const TICKS = (points, count, length = 26, angle = 60) => {
  const ticks = Array.from({ length: count }, (_, i) => {
    const { p, t } = along(points, (i + 0.5) / count)
    const tickLength = length * (i % 3 === 1 ? 0.7 : 1)
    return L([p, pol(p[0], p[1], tickLength, toAngle(t) + angle)])
  })
  return s.join(...ticks)
}

export const ticks = (points, count, length = 26, angle = 60, w = 4) =>
  ink(TICKS(points, count, length, angle), w)

// Rows of overlapping scallops from the bottom up: scales, roof tiles, feathers. Each is `size`
// wide; `long` stretches them downwards.
export const scallops = (color, color2, x, y, w, h, size, long = 1) => {
  const step = size * 0.9 * long
  const rows = Math.ceil(h / step) + 1
  for (let row = rows; row >= 0; row--) {
    for (let i = -1; i <= w / size + 1; i++) {
      const left = x + i * size + (row % 2 ? size / 2 : 0)
      const bottom = y + row * step
      const tip = bottom + size * 0.62 * long
      r((i + row) & 1 ? color : color2, [
        ['M', left, bottom - step],
        ['L', left + size, bottom - step],
        ['L', left + size, bottom],
        ['C', left + size, tip, left, tip, left, bottom],
        ['Z']
      ])
    }
  }
}

// Stripes across a box at `angle` degrees.
export const stripes = (colors, x, y, w, h, count, angle = 0) =>
  at('stripes', x + w / 2, y + h / 2, 1, angle, () => {
    // Together the stripes are `across` wide and `long` long: enough to cover the box when it is
    // turned.
    const diagonal = Math.hypot(w, h)
    let [across, long] = [diagonal, diagonal]
    if (angle % 90 === 0) [across, long] = angle % 180 ? [h, w] : [w, h]
    each(count, (i) => {
      const left = -across / 2 + (i * across) / count
      r(colors[i % colors.length], Q(left, -long / 2, across / count, long))
    })
  })

// ---- Settings: sky, ground and weather

export const bg = (color, w) => r(color, Q(0, 0, 1500, 1500), w)

// The ground: a soft top edge along the points, closed along the bottom at y.
export const land = (color, points, y = 1510, w) => {
  const top = parsePoints(points)
  r(color, [...s.curve(top), ['L', top.at(-1)[0], y], ['L', top[0][0], y], ['Z']], w)
}

export const wall = (color, y0, y1) => r(color, Q(-10, y0, 1520, y1 - y0))

export const sun = (x, y, radius, color = 'Y', rays = 0, color2 = 'O') =>
  at('sun', x, y, 1, 0, () => {
    each(rays, (i) =>
      r(color2, PET(0, 0, (i * 360) / rays, radius + 16, radius * 1.75, radius * 0.42, 0.4))
    )
    r(color, E(0, 0, radius))
  })

export const moon = (x, y, radius, color = 'Y', rot = -20) =>
  at('moon', x, y, radius / 100, rot, () =>
    r(color, [
      ['M', 30, -95],
      ['C', -150, -120, -150, 120, 30, 95],
      ['C', -50, 50, -50, -50, 30, -95],
      ['Z']
    ])
  )

export const star = (x, y, radius, color = 'Y', count = 5, i = 0.48) =>
  r(color, STAR(x, y, radius, count, i))

const CLOUDS = [
  '-170,40 -195,-15 -140,-60 -80,-62 -30,-120 50,-112 90,-62 150,-62 195,-10 165,42 0,50',
  '-200,30! -190,-10 -130,-20 -90,-70 -20,-60 30,-90 100,-50 130,-15 200,30!',
  '-160,30 -170,-20 -110,-60 -50,-40 0,-90 70,-60 80,-20 150,-20 160,30 60,55 -60,50',
  '-230,20 -140,-20 -40,-12 60,-34 160,-14 240,16 120,36 -40,28'
]
export const cloud = (x, y, scale = 1, color = 'M', variant = 0) =>
  at('cloud', x, y, scale, 0, () => r(color, B(CLOUDS[variant])))

export const birds = (x, y, scale = 1, count = 3) =>
  at('birds', x, y, scale, 0, () =>
    each(count, (i) => {
      const middle = i * 90
      const low = (i % 2) * 50
      const wings = [
        [middle - 42, low - 12],
        [middle - 20, low - 24],
        [middle, low],
        [middle + 20, low - 24],
        [middle + 42, low - 12]
      ]
      ink(O(wings), 7)
    })
  )

export const ripple = (x, y, w = 60, k = 6) =>
  ink(
    O([
      [x - w, y],
      [x - w / 2, y - w * 0.2],
      [x, y],
      [x + w / 2, y - w * 0.2],
      [x + w, y]
    ]),
    k
  )

export const glint = (color, x, y, w, h = 26) =>
  r(
    color,
    s.curve(
      [
        [x - w, y],
        [x - w * 0.5, y - h],
        [x + w * 0.3, y - h * 1.1],
        [x + w, y],
        [x + w * 0.4, y + h],
        [x - w * 0.4, y + h * 1.05]
      ],
      true
    )
  )

export const waves = (color, y, a = 20, step = 100, x0 = -40) =>
  land(
    color,
    Array.from({ length: Math.ceil(1640 / step) + 1 }, (_, i) => [
      x0 + i * step,
      y + (i % 2 ? -a : a)
    ])
  )

// ---- Plants (x, y is the foot)

export const fir = (x, y, h, color = 'G', color2 = color, count = 3) =>
  at('fir', x, y, h / 400, 0, () => {
    r('B', Q(-32, -70, 64, 70))
    each(count, (i) => {
      const half = 150 - (i * 100) / count
      const foot = -50 - (i * 250) / count
      const top = foot - 330 / count - 30
      const middle = foot - (90 / count) * 1.5
      const outline = [
        `0,${top}!`,
        `${half * 0.45},${middle}`,
        `${half},${foot}!`,
        `0,${foot + 16}`,
        `${-half},${foot}!`,
        `${-half * 0.45},${middle}`
      ]
      r(i % 2 ? color2 : color, B(outline.join(' ')))
    })
  })

export const tree = (x, y, h, color = 'G', variant = 0, color2 = color) =>
  at('tree', x, y, h / 400, 0, () => {
    r('B', B('-24,0! -16,-90 -22,-200! 22,-200! 16,-90 26,0!'))
    if (variant === 0)
      r(
        color,
        B(
          '-60,-130 -130,-160 -140,-230 -110,-290 -70,-360 0,-390 ' +
            '70,-360 120,-300 140,-230 120,-160 50,-130 0,-145'
        )
      )
    if (variant === 1) {
      r(color, E(-70, -200, 78))
      r(color2, E(74, -210, 80))
      r(color, E(0, -300, 92))
    }
    if (variant === 2) r(color, B('0,-400! 60,-300 78,-190 40,-110 -40,-110 -78,-190 -60,-300'))
    if (variant === 3) {
      r(color, B('-150,-150 -120,-190 0,-200 120,-190 150,-150 0,-135'))
      r(color2, B('-110,-240 -80,-275 0,-285 90,-275 115,-240 0,-225'))
      r(color, B('-70,-325 0,-385 70,-325 0,-305'))
    }
    if (variant === 4) {
      r(
        color,
        B('-150,-190 -110,-300 0,-370 110,-300 150,-190 90,-150 40,-180 0,-150 -40,-180 -90,-150')
      )
      r(color2, B('-70,-240 -20,-310 60,-280 40,-230 -20,-215'))
    }
  })

export const palm = (x, y, h, lean = 40, color = 'G', color2 = 'M') =>
  at('palm', x, y, h / 400, 0, () => {
    each(5, (i) =>
      r(
        i % 2 ? 'S' : 'B',
        T(`0,0 ${lean * 0.3},-140 ${lean},-300`, [26, 21, 17], i / 5, (i + 1) / 5, false)
      )
    )
    each(7, (i) => {
      const a = [-200, -168, -135, -90, -45, -12, 20][i]
      r(i % 2 ? color2 : color, PET(lean, -304, a, 0, 175, 62, 0.5))
    })
    r('O', E(lean - 14, -292, 19))
    r('O', E(lean + 20, -288, 19))
  })

const BUSHES = [
  '-100,0! -112,-50 -70,-90 -30,-84 0,-118 45,-96 80,-84 112,-44 100,0!',
  '-100,0! -96,-60 -40,-104 30,-104 92,-66 100,0!',
  '-100,0! -120,-34 -84,-58 -80,-96 -30,-92 0,-122 34,-94 78,-98 84,-60 120,-36 100,0!'
]
export const bush = (x, y, w, color = 'G', variant = 0) =>
  at('bush', x, y, w / 200, 0, () => r(color, B(BUSHES[variant])))

export const blades = (x, y, h, count = 5, color = 'G', color2 = color, spread = 70) =>
  at('blades', x, y, 1, 0, () =>
    each(count, (i) => {
      const a = -90 + (count > 1 ? (i / (count - 1) - 0.5) * spread : 0)
      r(
        i % 2 ? color2 : color,
        PET((i - (count - 1) / 2) * h * 0.13, 0, a, 0, h * (i % 2 ? 0.8 : 1), h * 0.24, 0.35)
      )
    })
  )

export const tuft = (x, y, scale = 1) => {
  const blade = (dx, dy) => s.line([x + dx * scale, y - dy * scale], [x, y])
  ink(s.join(blade(-20, 34), blade(0, 48), blade(22, 32)), 6)
}

export const leaf = (x, y, angle, length, w = length * 0.45, color = 'G', vein = false) => {
  r(color, PET(x, y, angle, 0, length, w, 0.45))
  if (vein) ink(L([pol(x, y, length * 0.12, angle), pol(x, y, length * 0.74, angle)]), 4)
}

// A stem along the points with leaves on both sides, or in turns.
export const sprig = (
  points,
  count,
  length,
  color = 'G',
  color2 = color,
  w = 8,
  both = true,
  spread = 48
) =>
  at('sprig', 0, 0, 1, 0, () => {
    ink(O(points), w)
    each(count, (i) => {
      const place = (i + 0.7) / (count + 0.4)
      const { p, t } = along(points, place)
      const angle = toAngle(t)
      const size = length * (1 - place * 0.35)
      if (both || i % 2) leaf(p[0], p[1], angle - spread, size, size * 0.46, color)
      if (both || i % 2 === 0) leaf(p[0], p[1], angle + spread, size, size * 0.46, color2)
    })
    const [endX, endY] = parsePoints(points).at(-1)
    leaf(endX, endY, toAngle(along(points, 1).t), length * 0.7, length * 0.32, color)
  })

// ---- Blossoms (x, y is the middle)

export const daisy = (
  x,
  y,
  radius,
  count = 8,
  color = 'P',
  heart = 'Y',
  color2 = color,
  wide = 1
) =>
  at('daisy', x, y, 1, 0, () => {
    each(count, (i) =>
      r(
        i % 2 ? color2 : color,
        PET(
          0,
          0,
          (i * 360) / count - 90,
          radius * 0.22,
          radius,
          wide * radius * 1.98 * Math.sin(Math.PI / count),
          0.62
        )
      )
    )
    r(heart, E(0, 0, radius * 0.3))
  })

export const tulip = (x, y, radius, color = 'R', color2 = color, a = 0) =>
  at('tulip', x, y, radius / 100, a, () => {
    r(color2, B('0,-110! -40,-40 0,60! 40,-40'))
    r(color, B('-70,-90! -30,-60 0,20 0,90! -60,80 -86,10'))
    r(color, B('70,-90! 30,-60 0,20 0,90! 60,80 86,10'))
  })

export const rose = (x, y, radius, color = 'R', color2 = 'P', a = 0) =>
  at('rose', x, y, radius / 100, a, () => {
    each(5, (i) => r(i % 2 ? color : color2, E(...s.polar(0, 0, 54, i * 72), 50)))
    r(color, E(0, 0, 58))
    r(color2, B('-44,-10 -10,-46 40,-22 38,20 0,44 -30,30'))
    r(color, B('-20,-4 4,-24 24,0 6,22 -14,14'))
  })

export const poppy = (x, y, radius, color = 'R', color2 = color, h = 'E') =>
  at('poppy', x, y, radius / 100, 0, () => {
    r(color2, B('-60,-30 -70,-90 0,-104 70,-90 60,-30 0,10'))
    r(color, B('-100,-30 -60,-52 0,0 -10,70 -70,70 -104,20'))
    r(color, B('100,-30 60,-52 0,0 10,70 70,70 104,20'))
    r(h, E(0, 0, 27))
  })

export const bell = (x, y, radius, color = 'L', color2 = 'P', a = 0) =>
  at('bell', x, y, radius / 100, a, () => {
    r(color2, E(0, 52, 56, 22))
    r(
      color,
      B(
        '-14,-70 14,-70 44,-20 52,30 78,64! 40,54 20,72! 0,56 -20,72! -40,54 -78,64! -52,30 -44,-20'
      )
    )
  })

export const lavender = (x, y, h, color = 'L', color2 = 'P', count = 5) =>
  at('lavender', x, y, h / 400, 0, () => {
    ink(L('0,0 0,-380'), 7)
    each(count, (i) => {
      const height = -170 - (i * 200) / count
      const w = 40 - (i * 16) / count
      r(i % 2 ? color2 : color, PET(0, height, -150, 0, w * 1.6, w))
      r(i % 2 ? color2 : color, PET(0, height, -30, 0, w * 1.6, w))
    })
    r(color, PET(0, -360, -90, 0, 66, 36))
  })

export const mush = (x, y, h, color = 'R', spots = 'S', stem = 'S') =>
  at('mush', x, y, h / 200, 0, () => {
    r(stem, B('-26,0! -20,-60 -24,-110! 24,-110! 20,-60 30,0!'))
    r(color, B('-100,-98! -84,-160 -30,-198 30,-198 84,-160 100,-98! 0,-84'))
    each(3, (i) => r(spots, E([-48, 4, 54][i], [-128, -160, -128][i], [16, 19, 15][i])))
  })

export const rock = (x, y, w, color = 'E', color2 = color) =>
  at('rock', x, y, w / 200, 0, () => {
    r(color, P('-100,0 -84,-60 -20,-92 14,-40 6,0'))
    r(color2, P('-20,-92 54,-78 100,-30 104,0 6,0 14,-40'))
  })

export const stone = (x, y, w, h = w * 0.6, color = 'E') =>
  r(
    color,
    s.curve(
      [
        [x - w / 2, y],
        [x - w * 0.4, y - h * 0.7],
        [x - w * 0.05, y - h],
        [x + w * 0.36, y - h * 0.78],
        [x + w / 2, y - h * 0.1],
        [x + w * 0.2, y + h * 0.06],
        [x - w * 0.25, y + h * 0.08]
      ],
      true
    )
  )

// ---- Buildings and things (x, y is the middle of the foot)

export const pane = (x, y, w, h, cols = 2, rows = 2, color = 'Y', color2 = color, frame = 0) => {
  if (frame) r(frame, Q(x - 16, y - 16, w + 32, h + 32))
  each(cols, (i) =>
    each(rows, (j) =>
      r((i + j) % 2 ? color2 : color, Q(x + (i * w) / cols, y + (j * h) / rows, w / cols, h / rows))
    )
  )
}

// `count` windows; `pitch` is the height of the roof and `over` how far it stands out, as shares of
// w.
export const house = (x, y, w, h, options = {}) => {
  const { c: color = 'S', roof = 'R', door = 'B', win = 'Y', chimney = 0 } = options
  const { pitch = 0.55, over = 0.1, n: count = 2 } = options
  at('house', x, y, 1, 0, () => {
    if (chimney) r(chimney, Q(w * 0.2, -h - w * pitch * 0.85, w * 0.13, w * pitch * 0.7))
    r(color, Q(-w / 2, -h, w, h))
    const eaves = -h + w * 0.04
    r(roof, s.poly([-w * (0.5 + over), eaves], [0, -h - w * pitch], [w * (0.5 + over), eaves]))
    if (door) r(door, ARCH(-w * 0.1, -h * 0.58, w * 0.2, h * 0.58))
    each(count, (i) => {
      const left = count > 1 && i === 0 ? -w * 0.4 : w * 0.2
      pane(left, -h * 0.66, w * 0.19, h * 0.3, 2, 1, win)
    })
  })
}

export const fence = (x, y, count, h = 120, color = 'S', step = 62, rail = color) =>
  at('fence', x, y, 1, 0, () => {
    r(rail, Q(-20, -h * 0.72, count * step + 8, h * 0.16))
    r(rail, Q(-20, -h * 0.34, count * step + 8, h * 0.16))
    each(count, (i) =>
      r(
        color,
        s.poly(
          [i * step, 0],
          [i * step, -h * 0.85],
          [i * step + step * 0.3, -h],
          [i * step + step * 0.6, -h * 0.85],
          [i * step + step * 0.6, 0]
        )
      )
    )
  })

export const planks = (color, color2, x, y, w, h, count, across = false) =>
  each(count, (i) =>
    r(
      i % 2 ? color2 : color,
      across ? Q(x, y + (i * h) / count, w, h / count) : Q(x + (i * w) / count, y, w / count, h)
    )
  )

export const bricks = (color, color2, x, y, w, h, cols, rows) => {
  const brickWidth = w / cols
  const brickHeight = h / rows
  each(rows, (row) => {
    const shift = row % 2 ? 0.5 : 0
    each(cols + (row % 2 ? 1 : 0), (i) => {
      const left = Math.max(x, x + (i - shift) * brickWidth)
      const right = Math.min(x + w, x + (i + 1 - shift) * brickWidth)
      const shape = Q(left, y + row * brickHeight, right - left, brickHeight)
      r((i + row * 2) % 3 ? color : color2, shape)
    })
  })
}

// A tiled floor in perspective.
export const floor = (color, color2, y, count = 7, rows = 3, vanishingX = 750, bottom = 1510) =>
  each(rows, (row) => {
    const rowY = (index) => y + (bottom - y) * (index / rows) ** 1.5
    const top = rowY(row)
    const foot = rowY(row + 1)
    const widthAt = (height) => 260 + (height - y) * 0.62
    // The edge between two tiles; the first and the last one reach the sides of the page.
    const edgeX = (index, height) => {
      if (index === 0) return -10
      if (index === count) return 1510
      return vanishingX + ((index - count / 2) * widthAt(height) * 7) / count
    }
    each(count, (i) => {
      const tile = s.poly(
        [edgeX(i, top), top],
        [edgeX(i + 1, top), top],
        [edgeX(i + 1, foot), foot],
        [edgeX(i, foot), foot]
      )
      r((i + row) % 2 ? color : color2, tile)
    })
  })

export const boards = (color, color2, y, count = 4, bottom = 1510) =>
  each(count, (i) => {
    const h = (bottom - y) / count
    r(i % 2 ? color2 : color, Q(-10, y + i * h, 1520, h))
    ink(
      L([
        [(i * 430 + 250) % 1400, y + i * h],
        [(i * 430 + 250) % 1400, y + i * h + h]
      ]),
      5
    )
  })

export const checks = (color, color2, x, y, w, h, cols, rows) =>
  each(rows, (j) =>
    each(cols, (i) =>
      r((i + j) % 2 ? color2 : color, Q(x + (i * w) / cols, y + (j * h) / rows, w / cols, h / rows))
    )
  )

// A turned vessel. The points are the right side of its outline from the rim to the foot.
export const turned = (color, points, w) => {
  const rightSide = parsePoints(points)
  const mirrored = rightSide.map((point) => {
    const twin = [-point[0], point[1]]
    if (point.corner) twin.corner = true
    return twin
  })
  const leftSide = mirrored.reverse()
  const shape = [
    ...softOutline(rightSide, false),
    ['L', ...leftSide[0]],
    ...softOutline(leftSide, false).slice(1),
    ['Z']
  ]
  r(color, shape, w)
}

export const belt = (color, x, y, w, h, sag = 14) =>
  r(color, [
    ['M', x - w, y],
    ['C', x - w * 0.5, y + sag, x + w * 0.5, y + sag, x + w, y],
    ['L', x + w, y + h],
    ['C', x + w * 0.5, y + h + sag, x - w * 0.5, y + h + sag, x - w, y + h],
    ['Z']
  ])

export const pot = (x, y, w, color = 'O', color2 = color) =>
  at('pot', x, y, w / 200, 0, () => {
    r(color, P('-82,-130 82,-130 60,0 -60,0'))
    r(color2, RR(-100, -176, 200, 52, 14))
  })

export const cup = (x, y, w, color = 'R', color2 = 'Y', drink = 'B') =>
  at('cup', x, y, w / 200, 0, () => {
    r(
      color,
      B('80,-150 150,-160 168,-100 130,-50 70,-40! 74,-64! 116,-76 132,-108 118,-130 82,-122!')
    )
    r(color, B('-100,-170! -92,-70 -64,0! 64,0! 92,-70 100,-170!'))
    belt(color2, 0, -104, 95, 34, 12)
    r(drink, E(0, -170, 100, 26))
  })

export const steam = (x, y, scale = 1) =>
  at('steam', x, y, scale, 0, () =>
    each(3, (i) =>
      ink(O(`${i * 50 - 50},0 ${i * 50 - 66},-34 ${i * 50 - 36},-70 ${i * 50 - 52},-108`), 7)
    )
  )

export const candle = (x, y, h, color = 'S', w = 46) =>
  at('candle', x, y, 1, 0, () => {
    r(color, Q(-w / 2, -h, w, h))
    ink(
      L([
        [0, -h],
        [0, -h - 24]
      ]),
      6
    )
    r('O', PET(0, -h - 14, -90, 0, w * 2.3, w * 1.1, 0.35))
    r('Y', PET(0, -h - 18, -90, 0, w * 1.2, w * 0.56, 0.35))
  })

export const book = (x, y, w, h, color = 'R', color2 = 'Y') =>
  at('book', x, y, 1, 0, () => {
    r(color, Q(-w / 2, -h, w, h))
    r(color2, Q(-w / 2 + w * 0.16, -h, w * 0.12, h))
  })

// A row of books: one for each letter of a color in `list`, and a leaning one for each "/".
export const shelfRow = (x, y, list, h0 = 190) =>
  at('books', x, y, 1, 0, () => {
    let left = 0
    for (const [i, color] of [...list].entries()) {
      if (color === '/') {
        const corners = [
          [left, 0],
          [left + 60, -h0 * 0.82],
          [left + 100, -h0 * 0.74],
          [left + 44, 0]
        ]
        r('Y', s.poly(...corners))
        left += 104
        continue
      }
      const w = 44 + ((i * 37) % 4) * 9
      const h = h0 - ((i * 53) % 5) * 13
      r(color, Q(left, -h, w, h))
      if (i % 3 === 0) r('S', Q(left, -h * 0.78, w, 32))
      left += w
    }
  })

// A curtain gathered at the side; side = -1 mirrors it.
export const curtain = (x, y, w, h, color = 'R', color2 = 'P', side = 1, count = 4) =>
  at('curtain', x, y, [side, 1], 0, () =>
    each(count, (i) => {
      const a = (w * i) / count
      const b = (w * (i + 1)) / count
      const outline = [
        `${a},0!`,
        `${b},0!`,
        `${b * 0.92},${h * 0.3}`,
        `${b * 0.5},${h * 0.62}!`,
        `${b * 0.62},${h * 0.82}`,
        `${b * 0.8},${h}!`,
        `${a * 0.8},${h}!`,
        `${a * 0.62},${h * 0.82}`,
        `${a * 0.5},${h * 0.62}!`,
        `${a * 0.92},${h * 0.3}`
      ]
      r(i % 2 ? color2 : color, B(outline.join(' ')))
    })
  )

export const frame = (x, y, w, h, color = 'B', inner = 'K') => {
  r(color, Q(x, y, w, h))
  r(inner, Q(x + 24, y + 24, w - 48, h - 48))
}

// Flags on a string from x0, y0 to x1, y1 that hangs down by `sag` in the middle.
export const bunting = (x0, y0, x1, y1, count, sag, colors) => {
  const onString = (at) => [x0 + (x1 - x0) * at, y0 + (y1 - y0) * at + 4 * sag * at * (1 - at)]
  const string = Array.from({ length: 9 }, (_, i) => onString(i / 8))
  ink(s.curve(string), 6)
  each(count, (i) => {
    const left = onString((i + 0.12) / count)
    const right = onString((i + 0.88) / count)
    const length = (Math.abs(x1 - x0) / count) * 0.95
    const tip = [(left[0] + right[0]) / 2, (left[1] + right[1]) / 2 + length]
    r(colors[i % colors.length], s.poly(left, right, tip))
  })
}

export const lantern = (x, y, scale = 1, color = 'R', color2 = 'Y') =>
  at('lantern', x, y, scale, 0, () => {
    ink(L('0,-120 0,-90'), 7)
    r(color2, Q(-30, -94, 60, 22))
    each(3, (i) => {
      // One of three panels: where its sides are at the top and bottom, and how far they bulge.
      const left = [-34, -20, 20][i]
      const leftBulge = [-120, -36, 36][i]
      const right = [-20, 20, 34][i]
      const rightBulge = [-36, 36, 120][i]
      r(i % 2 ? color2 : color, [
        ['M', left, -72],
        ['C', leftBulge, -50, leftBulge, 50, left, 72],
        ['L', right, 72],
        ['C', rightBulge, 50, rightBulge, -50, right, -72],
        ['Z']
      ])
    })
    r(color2, Q(-30, 72, 60, 22))
    ink(L('0,94 0,136'), 7)
  })

// ---- Creatures

export const eye = (x, y, radius = 9) => {
  ink(E(x, y, radius), 2, true)
}

export const fish = (x, y, scale = 1, rot = 0, color = 'O', color2 = 'Y', variant = 0) =>
  at('fish', x, y, scale, rot, () => {
    if (variant === 0) {
      r(color2, B('62,0! 90,-40 150,-76! 134,0 150,76! 90,40'))
      r(color2, B('-20,-50! 20,-96 60,-70! 50,-34!'))
      r(color, B('-110,4! -60,-50 10,-62 80,-6 80,8 10,62 -60,50'))
      r(color2, B('-34,-57! -18,-20 -18,20 -34,57! 0,61 24,56! 36,20 36,-20 24,-56! 0,-61'))
      eye(-72, -10)
    }
    if (variant === 1) {
      r(color2, B('50,0! 90,-50 140,-84! 122,0 140,84! 90,50'))
      r(color, B('-90,0! -40,-90 10,-130! 40,-70 74,0 40,70 10,130! -40,90'))
      r(color2, B('-30,-80! -4,0 -30,80! 12,100 6,0 12,-100'))
      eye(-56, -14)
    }
    if (variant === 2) {
      r(color2, B('80,0! 110,-40 176,-62! 156,0 176,62! 110,40'))
      r(color, B('-140,4! -80,-32 20,-38 100,-4 100,6 20,38 -80,34'))
      r(color2, B('-60,-4 10,-20 74,0 10,20'))
      eye(-102, -6)
    }
    if (variant === 3) {
      r(color2, B('76,0! 110,-50 160,-70! 146,0 160,70! 110,50'))
      r(color2, B('-10,-70! 10,-110 50,-90 50,-50!'))
      r(color, E(0, 0, 96, 78))
      each(3, (i) => r(color2, E(-10 + i * 30, [-30, 6, 36][i], 15)))
      eye(-58, -16)
    }
  })

export const flutter = (x, y, scale = 1, rot = 0, color = 'O', color2 = 'Y') =>
  at('flutter', x, y, scale, rot, () => {
    pair(color, B('8,0! 40,-80 100,-96 112,-50 70,0! '))
    pair(color2, B('8,4! 70,4! 92,40 60,82 22,56'))
    pair(color2, E(72, -52, 18))
    r('B', E(0, 4, 13, 50))
    pairInk(O('3,-42 14,-74 30,-88'), 5)
  })

export const birdie = (x, y, scale = 1, color = 'U', color2 = 'O', color3 = 'Y') =>
  at('birdie', x, y, scale, 0, () => {
    r(color, B('60,10! 150,-20! 160,20! 70,44!'))
    r(color, B('-84,-40 -60,-84 -10,-80 20,-40 70,0 60,50 0,70 -56,44 -74,0'))
    r(color2, B('-66,-10! -30,-6 -6,20 0,68! -50,48 -74,10'))
    r(color3, B('0,-24! 60,-10 90,26! 30,34 2,10'))
    r('Y', P('-84,-54 -124,-40 -80,-32'))
    eye(-52, -50)
    ink(L('-10,68 -14,98'), 6)
    ink(L('14,66 12,98'), 6)
  })

export const cat = (x, y, scale = 1, color = 'O', color2 = 'S', variant = 0) =>
  at('cat', x, y, scale, 0, () => {
    r(
      color,
      B(
        variant
          ? '80,-10 150,-30 170,-110 140,-160 118,-140 136,-100 116,-54 70,-50'
          : '-70,-10 -150,-24 -180,-90 -150,-130 -130,-110 -146,-84 -120,-50 -70,-50'
      )
    )
    r(color, B('-60,-190 -90,-90 -96,0! 96,0! 90,-90 60,-190 0,-215'))
    r(color2, B('-34,-170 0,-150 34,-170 44,-90 0,-50 -44,-90'))
    r(color, B('-84,-250 -92,-350! -40,-318 40,-318 92,-350! 84,-250 50,-190 0,-178 -50,-190'))
    pair(color2, P('74,-326 48,-308 78,-292'))
    eye(-34, -262)
    eye(34, -262)
    r('P', B('-14,-236! 14,-236! 0,-218!'))
    ink(O('-22,-204 -10,-200 0,-214 10,-200 22,-204'), 5)
    pairInk(L('46,-226 96,-234'), 4)
    pairInk(L('46,-216 94,-208'), 4)
    r(color, B('-60,0! -56,-34 -30,-40 -8,-28 -6,0!'))
    r(color, B('60,0! 56,-34 30,-40 8,-28 6,0!'))
  })
