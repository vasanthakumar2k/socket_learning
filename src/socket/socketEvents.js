const { v4: uuidv4 } = require("uuid");
const store = require("../utils/store");
const logger = require("../utils/logger");

function registerSocketEvents(io, socket) {

    socket.on("join_room", ({ roomId, roomName, username } = {}) => {
        if (!roomId || !username) {
            return socket.emit("error_event", { message: "roomId and username are required" });
        }

        const prevUser = store.getUser(socket.id);
        if (prevUser?.room) {
            socket.leave(prevUser.room);
            store.removeMemberFromRoom(prevUser.room, socket.id);
            io.to(prevUser.room).emit("user_left", {
                userId: socket.id,
                username: prevUser.username,
                members: store.getRoomMembers(prevUser.room),
            });
        }

        const room = store.createRoom(roomId, roomName);
        socket.join(roomId);
        const user = store.addUser(socket.id, { id: socket.id, username, room: roomId });
        store.addMemberToRoom(roomId, socket.id);

        logger.socket("join_room", socket.id, `${username} → ${roomId}`);

        socket.emit("room_history", {
            roomId,
            messages: store.getMessages(roomId),
        });

        io.to(roomId).emit("user_joined", {
            user,
            room,
            members: store.getRoomMembers(roomId),
        });
    });

    socket.on("send_message", ({ roomId, message } = {}) => {
        if (!roomId || !message?.trim()) {
            return socket.emit("error_event", { message: "roomId and message are required" });
        }

        const user = store.getUser(socket.id);
        if (!user) {
            return socket.emit("error_event", { message: "Join a room first" });
        }

        const msg = store.saveMessage(roomId, {
            id: uuidv4(),
            senderId: socket.id,
            username: user.username,
            message: message.trim(),
            timestamp: new Date().toISOString(),
        });

        logger.socket("send_message", socket.id, `room:${roomId}`);
        io.to(roomId).emit("receive_message", msg);
    });

    socket.on("typing", ({ roomId, isTyping } = {}) => {
        const user = store.getUser(socket.id);
        if (!user || !roomId) return;
        socket.to(roomId).emit("user_typing", {
            socketId: socket.id,
            username: user.username,
            isTyping: Boolean(isTyping),
        });
    });

    socket.on("leave_room", ({ roomId } = {}) => {
        const user = store.getUser(socket.id);
        if (!user || !roomId) return;

        socket.leave(roomId);
        store.removeMemberFromRoom(roomId, socket.id);
        logger.socket("leave_room", socket.id, `${user.username} ← ${roomId}`);

        io.to(roomId).emit("user_left", {
            userId: socket.id,
            username: user.username,
            members: store.getRoomMembers(roomId),
        });

        store.addUser(socket.id, { ...user, room: null });
    });

    socket.on("private_message", ({ toSocketId, message } = {}) => {
        if (!toSocketId || !message?.trim()) {
            return socket.emit("error_event", { message: "toSocketId and message are required" });
        }

        const sender = store.getUser(socket.id);
        if (!sender) return;

        const payload = {
            from: { socketId: socket.id, username: sender.username },
            message: message.trim(),
            timestamp: new Date().toISOString(),
        };

        io.to(toSocketId).emit("private_message", payload);
        socket.emit("private_message_sent", { ...payload, to: toSocketId });
        logger.socket("private_message", socket.id, `→ ${toSocketId}`);
    });

    socket.on("get_online_users", () => {
        socket.emit("online_users", store.getAllUsers());
    });

    socket.on("get_rooms", () => {
        socket.emit("rooms_list", store.getAllRooms());
    });

    socket.on("disconnect", (reason) => {
        const user = store.removeUser(socket.id);
        if (!user) return;

        logger.socket("disconnect", socket.id, `${user.username} (${reason})`);

        if (user.room) {
            store.removeMemberFromRoom(user.room, socket.id);
            io.to(user.room).emit("user_left", {
                userId: socket.id,
                username: user.username,
                members: store.getRoomMembers(user.room),
            });
        }
    });
}

module.exports = { registerSocketEvents };