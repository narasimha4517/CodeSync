const express = require("express");
const http = require("http");
const { Server } = require("socket.io");
const cors = require("cors");
const mongoose = require("mongoose");

// 🔥 IMPORT MODEL (IMPORTANT)
const Room = require("./models/Room");
const Session = require("./models/Session");

const app = express();
app.use(cors());
app.use(express.json());

const server = http.createServer(app);

const io = new Server(server, {
  cors: { origin: "*" }
});

/* =========================
   MONGODB CONNECTION
========================= */
mongoose.connect("mongodb://127.0.0.1:27017/codesync")
  .then(() => console.log("MongoDB Connected"))
  .catch(err => console.log(err));

/* =========================
   IN-MEMORY STORE
========================= */
const rooms = {}; // { roomId: { code: "", users: Set() } }

/* =========================
   GET ROOM CODE
========================= */
app.get("/api/rooms/:id", async (req, res) => {
  const { id } = req.params;

  try {
    const room = await Room.findOne({ roomId: id });

    if (!room) {
      return res.json({ code: "" }); // 👈 no 404 (prevents frontend crash)
    }

    res.json(room);
  } catch (err) {
    res.status(500).json({ error: "Server error" });
  }
});

/* =========================
   SAVE ROOM CODE
========================= */
app.post("/api/rooms/save", async (req, res) => {
  const { roomId, code } = req.body;

  await Room.findOneAndUpdate(
    { roomId },
    { code },
    { upsert: true }
  );

  res.json({ success: true });
});

/* =========================
   SAVE SESSION
========================= */
app.post("/api/session/save", async (req, res) => {
  try {
    const { roomId, language, code, output } = req.body;

    const session = new Session({
      roomId,
      language,
      code,
      output
    });

    await session.save();

    res.json({
      success: true,
      message: "Session Saved"
    });
  } catch (err) {
    res.status(500).json({
      success: false
    });
  }
});

/* =========================
   GET SESSIONS
========================= */
app.get("/api/session/history", async (req, res) => {
  try {
    const sessions = await Session.find()
      .sort({ createdAt: -1 })
      .limit(10);

    res.json(sessions);
  } catch (err) {
    res.status(500).json([]);
  }
});

/* =========================
   SOCKET.IO
========================= */
io.on("connection", (socket) => {
  console.log("User connected:", socket.id);

  socket.on("join-room", (roomId) => {
    socket.join(roomId);

    if (!rooms[roomId]) {
      rooms[roomId] = { code: "", users: new Set() };
    }

    rooms[roomId].users.add(socket.id);

    // ✅ SEND CODE (match frontend)
    socket.emit("receive-code", rooms[roomId].code);

    // ✅ SEND USER LIST (array, not number)
    io.to(roomId).emit("room-users", Array.from(rooms[roomId].users));
  });

  socket.on("code-change", ({ roomId, code }) => {
    if (!rooms[roomId]) return;

    rooms[roomId].code = code;

    // ✅ BROADCAST CODE (match frontend)
    socket.to(roomId).emit("receive-code", code);
  });

  socket.on("send-message", ({ roomId, message }) => {
    socket.to(roomId).emit("receive-message", message);
  });

  socket.on("disconnecting", () => {
    const joinedRooms = Array.from(socket.rooms);

    joinedRooms.forEach((roomId) => {
      if (rooms[roomId]) {
        rooms[roomId].users.delete(socket.id);

        io.to(roomId).emit(
          "room-users",
          Array.from(rooms[roomId].users)
        );
      }
    });
  });
});

/* =========================
   START SERVER
========================= */
server.listen(5000, () => {
  console.log("Server running on port 5000");
});