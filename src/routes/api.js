const express = require("express");
const router = express.Router();
const store = require("../utils/store");

router.get("/rooms", (req, res) => {
    res.json({ success: true, data: store.getAllRooms() });
});

router.get("/rooms/:roomId/messages", (req, res) => {
    const { roomId } = req.params;
    const room = store.getRoom(roomId);
    if (!room) return res.status(404).json({ success: false, message: "Room not found" });
    res.json({ success: true, data: store.getMessages(roomId) });
});

router.get("/rooms/:roomId/members", (req, res) => {
    const { roomId } = req.params;
    const room = store.getRoom(roomId);
    if (!room) return res.status(404).json({ success: false, message: "Room not found" });
    res.json({ success: true, data: store.getRoomMembers(roomId) });
});

router.get("/users", (req, res) => {
    res.json({ success: true, data: store.getAllUsers() });
});

module.exports = router;