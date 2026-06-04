const router = require("express").Router();
const Room = require("../models/Room");

// GET
router.get("/:roomId", async (req, res) => {
  let room = await Room.findOne({ roomId: req.params.roomId });

  if (!room) {
    room = new Room({ roomId: req.params.roomId, code: "" });
    await room.save();
  }

  res.json({ code: room.code });
});

// SAVE
router.post("/save", async (req, res) => {
  const { roomId, code } = req.body;

  let room = await Room.findOne({ roomId });

  if (!room) {
    room = new Room({ roomId, code });
  } else {
    room.code = code;
  }

  await room.save();

  res.json({ msg: "Saved" });
});

module.exports = router;