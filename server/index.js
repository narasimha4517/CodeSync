const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
require("dotenv").config();

const http = require("http");
const { Server } = require("socket.io");
const axios = require("axios");

// ROUTES
const authRoute = require("./routes/auth");
const roomRoute = require("./routes/room");
const problemRoute = require("./routes/problem");

const app = express();
const server = http.createServer(app);

// ================= SOCKET =================
const io = new Server(server, {
  cors: { origin: "*" }
});

// ================= MIDDLEWARE =================
app.use(cors());
app.use(express.json());

// ================= ROUTES =================
app.use("/api/auth", authRoute);
app.use("/api/rooms", roomRoute);
app.use("/api/problems", problemRoute); // ✅ only once

// ================= RUN CODE =================
app.post("/api/run", async (req, res) => {
  try {
    const { code, language, input } = req.body;

    let lang = "python3";
    let version = "3";

    if (language === "javascript") {
      lang = "nodejs";
      version = "4";
    }
    if (language === "java") {
      lang = "java";
      version = "4";
    }
    if (language === "cpp") {
      lang = "cpp17";
      version = "0";
    }

    const response = await axios.post(
      "https://api.jdoodle.com/v1/execute",
      {
        script: code,
        language: lang,
        versionIndex: version,
        stdin: input || "",
        clientId: process.env.JDOODLE_CLIENT_ID,
        clientSecret: process.env.JDOODLE_CLIENT_SECRET
      }
    );

    res.json({
      run: {
        output: response.data.output || "",
        stderr: response.data.error || ""
      }
    });

  } catch (err) {
    console.error("RUN ERROR:", err.message);
    res.status(500).json({
      run: { stderr: "Execution failed" }
    });
  }
});

// ================= SUBMIT =================
app.post("/api/submit", async (req, res) => {
  try {
    const { code, language, problemId } = req.body;

    const Problem = require("./models/Problem");
    const problem = await Problem.findById(problemId);

    for (let test of problem.tests) {
      const response = await axios.post(
        "https://api.jdoodle.com/v1/execute",
        {
          script: code,
          language:
            language === "javascript" ? "nodejs" :
            language === "python" ? "python3" :
            language === "java" ? "java" :
            "cpp17",
          versionIndex: "3",
          stdin: test.input,
          clientId: process.env.JDOODLE_CLIENT_ID,
          clientSecret: process.env.JDOODLE_CLIENT_SECRET
        }
      );

      const output = (response.data.output || "").trim();

      if (output !== test.output.trim()) {
        return res.json({
          status: "Wrong Answer",
          expected: test.output,
          got: output
        });
      }
    }

    res.json({ status: "Accepted" });

  } catch (err) {
    console.error("SUBMIT ERROR:", err.message);
    res.status(500).json({ status: "Error" });
  }
});

// ================= DATABASE =================
mongoose.connect(process.env.MONGO_URL)
  .then(() => console.log("MongoDB Connected"))
  .catch(err => console.log(err));

// ================= SOCKET LOGIC =================
const roomUsers = {};

io.on("connection", (socket) => {
  console.log("User connected:", socket.id);

  socket.on("join-room", (roomId) => {
    socket.join(roomId);

    if (!roomUsers[roomId]) {
      roomUsers[roomId] = new Set();
    }

    roomUsers[roomId].add(socket.id);

    io.to(roomId).emit("room-users", Array.from(roomUsers[roomId]));
  });

  socket.on("code-change", ({ roomId, code }) => {
    socket.to(roomId).emit("receive-code", code);
  });

  socket.on("send-message", ({ roomId, message }) => {
    socket.to(roomId).emit("receive-message", message);
  });

  socket.on("disconnecting", () => {
    for (const roomId of socket.rooms) {
      if (roomId !== socket.id && roomUsers[roomId]) {
        roomUsers[roomId].delete(socket.id);
        io.to(roomId).emit("room-users", Array.from(roomUsers[roomId]));
      }
    }
  });

  socket.on("disconnect", () => {
    console.log("User disconnected:", socket.id);
  });
});

// ================= START SERVER =================
server.listen(5000, () => {
  console.log("Server running on port 5000");
});