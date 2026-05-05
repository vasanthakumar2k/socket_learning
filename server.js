require("dotenv").config();
const http = require("http");
const app = require("./src/app");
const { initSocketIO } = require("./src/socket/socketManager");
const { PORT } = require("./config");
const logger = require("./src/utils/logger");

const server = http.createServer(app);
const io = initSocketIO(server);

app.set("io", io);

server.listen(PORT, () => {
    logger.info(`Socket.IO ready to useeee`);
    logger.info(`REST API ----> http://localhost:${PORT}/api`);
    logger.info(`Health   ----> http://localhost:${PORT}/health`);
});

process.on("SIGTERM", () => {
    server.close(() => process.exit(0));
});