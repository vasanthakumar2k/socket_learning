const rooms = new Map();
const users = new Map();
const messages = new Map();

function createRoom(roomId, roomName) {
    if (!rooms.has(roomId)) {
        rooms.set(roomId, {
            id: roomId,
            name: roomName || roomId,
            createdAt: new Date().toISOString(),
            members: new Set(),
        });
        messages.set(roomId, []);
    }
    return rooms.get(roomId);
}

function getRoom(roomId) {
    return rooms.get(roomId) || null;
}

function getAllRooms() {
    return Array.from(rooms.values()).map((r) => ({
        id: r.id,
        name: r.name,
        createdAt: r.createdAt,
        memberCount: r.members.size,
    }));
}

function addMemberToRoom(roomId, socketId) {
    const room = rooms.get(roomId);
    if (room) room.members.add(socketId);
}

function removeMemberFromRoom(roomId, socketId) {
    const room = rooms.get(roomId);
    if (room) room.members.delete(socketId);
}

function getRoomMembers(roomId) {
    const room = rooms.get(roomId);
    if (!room) return [];
    return Array.from(room.members).map((sid) => users.get(sid)).filter(Boolean);
}

function addUser(socketId, userData) {
    users.set(socketId, { ...userData, socketId });
    return users.get(socketId);
}

function getUser(socketId) {
    return users.get(socketId) || null;
}

function removeUser(socketId) {
    const user = users.get(socketId);
    users.delete(socketId);
    return user;
}

function getAllUsers() {
    return Array.from(users.values());
}

function saveMessage(roomId, msg) {
    if (!messages.has(roomId)) messages.set(roomId, []);
    const list = messages.get(roomId);
    list.push(msg);
    if (list.length > 100) list.shift();
    return msg;
}

function getMessages(roomId, limit = 50) {
    const list = messages.get(roomId) || [];
    return list.slice(-limit);
}

module.exports = {
    createRoom, getRoom, getAllRooms,
    addMemberToRoom, removeMemberFromRoom, getRoomMembers,
    addUser, getUser, removeUser, getAllUsers,
    saveMessage, getMessages,
};