const { Server } = require("socket.io");
const { CORS_ORIGIN } = require("../../config");
const { registerSocketEvents } = require("./socketEvents");
const logger = require("../utils/logger");

function initSocketIO(httpServer) {
    const io = new Server(httpServer, {
        cors: {
            origin: CORS_ORIGIN,
            methods: ["GET", "POST"],
        },
        pingInterval: 25000,
        pingTimeout: 60000,
    });

    io.on("connection", (socket) => {
        logger.success(`Socket connected: ${socket.id}`);
        registerSocketEvents(io, socket);
    });

    return io;
}

module.exports = { initSocketIO };