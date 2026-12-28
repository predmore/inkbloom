import QtQuick

// Work that can wait, one piece at a time: between two pieces the screen is drawn and taps are answered.
// With nothing left to do nothing runs, not even a clock.
QtObject {
    id: later
    property var jobs: []
    function add(job) { jobs.push(job); if (!turn.running) turn.start() }
    property Timer turn: Timer {
        interval: 1
        onTriggered: {
            const job = later.jobs.shift()
            if (job) job()
            if (later.jobs.length) start()
        }
    }
}
