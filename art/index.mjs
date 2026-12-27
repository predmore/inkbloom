// The gallery: pages of four drawings, in order.
import lighthouse from './lighthouse.mjs'
import fox from './fox.mjs'
import koi from './koi.mjs'
import mandala from './mandala.mjs'
import { owl, turtle, elephant, peacock } from './wildlife.mjs'
import { cabin, windmill, canyon, bridge } from './scenic.mjs'
import { butterfly, sunflowers, bee, snail } from './garden.mjs'
import { balloons, rocket, submarine, castle } from './adventures.mjs'
import { rosewindow, tulips, hummingbird, sunrise } from './glass.mjs'
export const PAGES = [
  { title: 'First Blooms', drawings: [lighthouse, fox, koi, mandala] },
  { title: 'Wildlife', drawings: [owl, turtle, elephant, peacock] },
  { title: 'Scenic Places', drawings: [cabin, windmill, canyon, bridge] },
  { title: 'Garden', drawings: [butterfly, sunflowers, bee, snail] },
  { title: 'Adventures', drawings: [balloons, rocket, submarine, castle] },
  { title: 'Stained Glass', drawings: [rosewindow, tulips, hummingbird, sunrise] },
]
