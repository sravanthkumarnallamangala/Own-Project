const express = require("express");
const http = require("http");
const cors = require("cors");
const { Server } = require("socket.io");
const WebSocket = require("ws");

const GameState = require("./models/GameState");
const socketHandler = require("./socket/handler");

const app = express();
app.use(cors());
app.use(express.json());

const server = http.createServer(app);

// Socket.io for frontend
const io = new Server(server, {
  cors: {
    origin: "*",
  },
});

const gameState = new GameState();

// Attach socket handlers
socketHandler(io, gameState);

// =============================
// Python AI WebSocket Server
// =============================

const PYTHON_PORT = 5000;

const wss = new WebSocket.Server({ port: PYTHON_PORT });

wss.on("connection", (ws) => {

  console.log("🐍 Python AI Connected");

  ws.on("message", (message) => {

    try {

      const data = JSON.parse(message);

      const gesture = data.gesture || "IDLE";

      // Update AI player
      gameState.updatePlayer("AI_PLAYER", gesture);

      // Broadcast to all clients
      io.emit("state", gameState.getState());

    } catch (err) {
      console.error("WebSocket Error:", err);
    }

  });

  ws.on("close", () => {
    console.log("Python Disconnected");
  });

});

// =============================
// Express Routes
// =============================

app.get("/", (req, res) => {
  res.send("🐉 Dragon Simulator Server Running");
});

// =============================
// Start Server
// =============================

const PORT = 4000;

server.listen(PORT, () => {
  console.log(`🚀 Server running on http://localhost:${PORT}`);
  console.log(`🤖 Python WS running on ws://localhost:${PYTHON_PORT}`);
});