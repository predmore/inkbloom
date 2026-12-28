import QtQuick
import "Catalog.js" as Catalog
import "Geo.js" as Geo

// The catalog and the geometry, for main.qml and Store.qml: they are not read before the first frame, as an import would be.
QtObject {
    readonly property var catalog: Catalog
    readonly property var geo: Geo
}
