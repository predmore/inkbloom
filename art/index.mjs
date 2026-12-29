// The library: categories in the order of the first screen. `cover` is the drawing on the
// category's card and the height (0..1500) that stays in the middle when the card crops it. The 24
// drawings of 1.x come first in theirs.
import {
  lighthouse, fox, koi, mandala, owl, turtle, elephant, peacock, cabin, windmill, canyon,
  bridge, butterfly, sunflowers, bee, snail, balloons, rocket, submarine, castle, rosewindow,
  tulips, hummingbird, sunrise
} from './classics.mjs'
import wildlife from './scenes/wildlife.mjs'
import birds from './scenes/birds.mjs'
import ocean from './scenes/ocean.mjs'
import wonders from './scenes/wonders.mjs'
import pets from './scenes/pets.mjs'
import flowers from './scenes/flowers.mjs'
import gardens from './scenes/gardens.mjs'
import landscapes from './scenes/landscapes.mjs'
import coast from './scenes/coast.mjs'
import travel from './scenes/travel.mjs'
import buildings from './scenes/buildings.mjs'
import interiors from './scenes/interiors.mjs'
import stilllife from './scenes/stilllife.mjs'
import kitchen from './scenes/kitchen.mjs'
import seasons from './scenes/seasons.mjs'
import sky from './scenes/sky.mjs'
import storybook from './scenes/storybook.mjs'
import journeys from './scenes/journeys.mjs'
import glass from './scenes/glass.mjs'
import patterns from './scenes/patterns.mjs'

export const CATEGORIES = [
  {
    id: 'wildlife',
    title: 'Wildlife',
    cover: ['fox', 800],
    drawings: [fox, elephant, ...wildlife]
  },
  {
    id: 'birds',
    title: 'Birds',
    cover: ['peacock', 810],
    drawings: [owl, peacock, ...birds]
  },
  {
    id: 'ocean',
    title: 'Ocean Life',
    cover: ['turtle', 700],
    drawings: [koi, turtle, ...ocean]
  },
  {
    id: 'wonders',
    title: 'Small Wonders',
    cover: ['butterfly', 760],
    drawings: [butterfly, bee, snail, ...wonders]
  },
  {
    id: 'pets',
    title: 'Pets',
    cover: ['catwindow', 610],
    drawings: pets
  },
  {
    id: 'flowers',
    title: 'Flowers',
    cover: ['sunflowers', 600],
    drawings: [sunflowers, ...flowers]
  },
  {
    id: 'gardens',
    title: 'Garden Corners',
    cover: ['wheelbarrow', 800],
    drawings: gardens
  },
  {
    id: 'landscapes',
    title: 'Landscapes',
    cover: ['canyon', 830],
    drawings: [cabin, canyon, ...landscapes]
  },
  {
    id: 'coast',
    title: 'Coast and Harbor',
    cover: ['lighthouse', 700],
    drawings: [lighthouse, ...coast]
  },
  {
    id: 'travel',
    title: 'Around the World',
    cover: ['windmill', 600],
    drawings: [windmill, bridge, ...travel]
  },
  {
    id: 'buildings',
    title: 'Architecture',
    cover: ['victorian', 750],
    drawings: buildings
  },
  {
    id: 'interiors',
    title: 'Cozy Rooms',
    cover: ['readingnook', 900],
    drawings: interiors
  },
  {
    id: 'stilllife',
    title: 'Still Life',
    cover: ['vasetrio', 740],
    drawings: stilllife
  },
  {
    id: 'kitchen',
    title: 'Kitchen Treats',
    cover: ['layercake', 730],
    drawings: kitchen
  },
  {
    id: 'seasons',
    title: 'Seasons',
    cover: ['snowglobe', 720],
    drawings: seasons
  },
  {
    id: 'sky',
    title: 'Night and Space',
    cover: ['rocket', 750],
    drawings: [rocket, ...sky]
  },
  {
    id: 'storybook',
    title: 'Storybook',
    cover: ['castle', 800],
    drawings: [castle, ...storybook]
  },
  {
    id: 'journeys',
    title: 'Journeys',
    cover: ['balloons', 640],
    drawings: [balloons, submarine, ...journeys]
  },
  {
    id: 'glass',
    title: 'Stained Glass',
    cover: ['sunrise', 800],
    drawings: [rosewindow, tulips, hummingbird, sunrise, ...glass]
  },
  {
    id: 'patterns',
    title: 'Patterns',
    cover: ['mandala', 750],
    drawings: [mandala, ...patterns]
  }
]

// Hand-picked sets, shown under "Picks". The first drawing is the cover.
export const COLLECTIONS = [
  {
    id: 'evening',
    title: 'Quiet Evenings',
    ids: [
      'readingnook', 'candlelight', 'moonface', 'windowseat', 'recordcorner', 'fireside',
      'mistypines', 'teatime', 'lanterns', 'catnap', 'swans', 'livingroom'
    ]
  },
  {
    id: 'quick',
    title: 'Quick and Calm',
    ids: [
      'tuliptrio', 'orca', 'bonsai', 'hourglass', 'skywhale', 'rosestudy', 'cicada',
      'glassautumn', 'seacaves', 'nebula', 'rowboat', 'hibiscus'
    ]
  },
  {
    id: 'focus',
    title: 'Deep Focus',
    ids: [
      'scallopfans', 'peacock', 'seigaiha', 'gardengate', 'nightskyline', 'hydrangea',
      'loomroom', 'conservatory', 'starquilt', 'anemones', 'rosewindow', 'kelpforest'
    ]
  },
  {
    id: 'water',
    title: 'By the Water',
    ids: [
      'venice', 'koi', 'waterfall', 'fishingharbor', 'lotuspond', 'tallwave', 'riverbend',
      'mangroves', 'lighthouse', 'glassship', 'ducks', 'fjord'
    ]
  },
  {
    id: 'nightsky',
    title: 'Night Skies',
    ids: [
      'moonphases', 'fox', 'aurora', 'comet', 'polarbears', 'eclipse', 'citystars', 'rocket',
      'lanternfestival', 'glassmoontree', 'perseids', 'fireflies'
    ]
  },
  {
    id: 'whimsy',
    title: 'A Little Whimsy',
    ids: [
      'mushroomhouse', 'teapothouse', 'alienpicnic', 'gnomes', 'catbox', 'floatingisle',
      'frogprince', 'teacupkitten', 'nightowlmoon', 'penguins', 'skywhale', 'castle'
    ]
  },
  {
    id: 'faraway',
    title: 'Far Away',
    ids: [
      'marrakesh', 'santorini', 'cabin', 'tajmahal', 'torii', 'canyon', 'swisstrain', 'dunes',
      'amsterdam', 'riceterraces', 'machupicchu', 'windmill'
    ]
  },
  {
    id: 'bold',
    title: 'Bold Shapes',
    ids: [
      'decofan', 'islamicstar', 'prairieglass', 'glasscompass', 'truchet', 'sunface',
      'ikatdiamonds', 'lion', 'sunandmoon', 'kaleidoscope', 'decotower', 'mandala'
    ]
  }
]
