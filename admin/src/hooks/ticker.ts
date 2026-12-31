// Runs in a worker. In a tab nobody looks at, the browser slows the page's own timers to once a minute
const EVERY_MS = 20_000

setInterval(() => postMessage(null), EVERY_MS)
