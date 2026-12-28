.pragma library
.import "Logic.js" as Logic
// How the app looks where it is not a picture. Black on white, and color only from the palette people color with: those
// are the colors chosen for the panel, clean and far apart. No grays but for what cannot be tapped, no tints, no gradients.
var FADED = "#707070"
var SERIF = "InkBloom Serif", SANS = "InkBloom Sans"       // ui/fonts, loaded in main.qml

// The color of each category and each set, as on the tabs of an atlas. Neighbors on the first screen differ.
var ACCENTS = {
    wildlife: "orange", birds: "red", ocean: "sky", wonders: "lilac", pets: "sand",
    flowers: "rose", gardens: "green", landscapes: "yellow", coast: "blue", travel: "red",
    buildings: "brown", interiors: "orange", stilllife: "mint", kitchen: "rose", seasons: "sky",
    sky: "blue", storybook: "lilac", journeys: "red", glass: "yellow", patterns: "green",
    evening: "blue", quick: "mint", focus: "red", water: "sky", nightsky: "lilac", whimsy: "rose", faraway: "orange", bold: "yellow"
}
function hex(id) { return Logic.colour(id).hex }
function accent(id) { return hex(ACCENTS[id]) }

// Everyone's medal: the same color for the same person, whatever the name.
var MEDALS = ["orange", "sky", "rose", "green", "lilac", "yellow", "red", "mint", "blue", "sand"]
function medal(person) { return hex(MEDALS[(Number(String(person).slice(1)) + MEDALS.length - 1) % MEDALS.length]) }
function initial(name) { return (Array.from(name)[0] || "").toUpperCase() }

// Black or white, whichever is read better on a color.
function on(c) { return 0.2126 * Math.pow(c.r, 2.2) + 0.7152 * Math.pow(c.g, 2.2) + 0.0722 * Math.pow(c.b, 2.2) < 0.23 ? "white" : "black" }
