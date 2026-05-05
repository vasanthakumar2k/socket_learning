const colors = {
    reset: "\x1b[0m",
    green: "\x1b[32m",
    cyan: "\x1b[36m",
    blue: "\x1b[34m",
    yellow: "\x1b[33m",
    red: "\x1b[31m"
};

function getTimestamp() {
    return new Date().toISOString();
}

module.exports = {
    success: (msg) => console.log(`${colors.green}[SUCCESS]${colors.reset} ${msg}`),
    info: (msg) => console.log(`${colors.cyan}[INFO]${colors.reset} ${msg}`),
    warn: (msg) => console.log(`${colors.yellow}[WARN]${colors.reset} ${msg}`),
    error: (msg) => console.error(`${colors.red}[ERROR]${colors.reset} ${msg}`),
    socket: (event, socketId, msg) => console.log(`${colors.blue}[SOCKET]${colors.reset} [${event}] ${socketId} ${msg}`)
};