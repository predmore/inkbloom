.pragma library
// Shapes are strings of absolute commands in picture units (0..1500): "M x y", "L x y", "C x1 y1 x2 y2 x y", "Z".
var SIZE = 1500
var cache = {}, held = 0, MOST = 3000   // parsed paths of the drawings in use; forgotten all at once when full

function ops(d) {
    if (cache[d]) return cache[d]
    var t = d.split(" "), out = [], i = 0
    while (i < t.length) {
        var c = t[i++], n = c === "C" ? 6 : c === "Z" ? 0 : 2, a = [c]
        while (n--) a.push(Number(t[i++]))
        out.push(a)
    }
    if (++held > MOST) { cache = {}; held = 1 }
    return cache[d] = out
}
// A drawing as it is in its file: a path that is a list is put together from texts and from the paths of other areas.
function unpack(art) {
    var own = art.regions.map(function (r) { return r.d })
    art.regions.concat(art.inks).forEach(function (r) {
        if (typeof r.d !== "string") r.d = r.d.map(function (p) { return typeof p === "number" ? own[p] : p }).join(" ")
    })
    return art
}
function trace(ctx, d) {
    ctx.beginPath()
    ops(d).forEach(function (o) {
        if (o[0] === "M") ctx.moveTo(o[1], o[2])
        else if (o[0] === "L") ctx.lineTo(o[1], o[2])
        else if (o[0] === "C") ctx.bezierCurveTo(o[1], o[2], o[3], o[4], o[5], o[6])
        else ctx.closePath()
    })
}
// Paints one region or ink line; the context is already moved and scaled to picture units.
function paint(ctx, item, fill) {
    ctx.save()
    if (item.clip) { trace(ctx, item.clip); ctx.clip() }
    trace(ctx, item.d)
    if (fill) { ctx.fillStyle = fill; ctx.fill() }
    if (item.w) {
        ctx.strokeStyle = "#000000"; ctx.lineWidth = item.w
        ctx.lineJoin = "round"; ctx.lineCap = "round"; ctx.stroke()
    }
    ctx.restore()
}
function rings(d) {
    var out = [], ring = null, x = 0, y = 0
    ops(d).forEach(function (o) {
        if (o[0] === "M") out.push(ring = [[o[1], o[2]]])
        else if (o[0] === "L") ring.push([o[1], o[2]])
        else if (o[0] === "C") for (var k = 1; k <= 12; k++) {
            var t = k / 12, s = 1 - t, a = s * s * s, b = 3 * s * s * t, c = 3 * s * t * t, e = t * t * t
            ring.push([a * x + b * o[1] + c * o[3] + e * o[5], a * y + b * o[2] + c * o[4] + e * o[6]])
        }
        if (o[0] !== "Z") { x = o[o.length - 2]; y = o[o.length - 1] }
    })
    return out
}
// Non-zero winding, the rule Canvas fills with.
function inside(rs, x, y) {
    var w = 0
    rs.forEach(function (r) {
        for (var i = 0, j = r.length - 1; i < r.length; j = i++) {
            var a = r[j], b = r[i], side = (b[0] - a[0]) * (y - a[1]) - (x - a[0]) * (b[1] - a[1])
            if (a[1] <= y) { if (b[1] > y && side > 0) w++ } else if (b[1] <= y && side < 0) w--
        }
    })
    return w !== 0
}
function covers(r, x, y) {
    var b = r.box
    return x >= b[0] && y >= b[1] && x <= b[0] + b[2] && y <= b[1] + b[3] && inside(rings(r.d), x, y) && (!r.clip || inside(rings(r.clip), x, y))
}
// The region for a tap, or null outside the picture: the topmost one under the point. Areas smaller than a
// fingertip also catch a tap up to REACH beside their middle, unless it lies on another small area.
var REACH = 24, FINGER = 30
function hit(art, x, y) {
    if (x < 0 || y < 0 || x > SIZE || y > SIZE) return null
    var found = null, near = REACH, close = null
    for (var i = art.regions.length - 1; i >= 0 && !found; i--) if (covers(art.regions[i], x, y)) found = art.regions[i]
    if (found && found.labels[0][2] < FINGER) return found
    art.regions.forEach(function (r) {
        var l = r.labels[0], d = Math.sqrt((l[0] - x) * (l[0] - x) + (l[1] - y) * (l[1] - y))
        if (l[2] < FINGER && d < near) { near = d; close = r }
    })
    if (close || found) return close || found
    // On a line between two shapes with nothing below it: what lies right beside it.
    for (var q = 4; q <= 16; q += 4) for (var k = 0; k < 8; k++) {
        var u = x + q * Math.cos(k * Math.PI / 4), v = y + q * Math.sin(k * Math.PI / 4)
        for (i = art.regions.length - 1; i >= 0; i--) if (covers(art.regions[i], u, v)) return art.regions[i]
    }
    return null
}
// Regions and ink lines in painting order.
function layers(art) { return art.regions.concat(art.inks).sort(function (a, b) { return a.z - b.z }) }
