// server.js
const express = require("express");
const bodyParser = require("body-parser");
const cors = require("cors");
require("dotenv").config();
const http = require("http");
const { Server } = require("socket.io");
const db = require("./confiq/db");
const router = require("./router/userRouter");

const app = express();
app.use(bodyParser.json());
app.use(cors());
app.use("/auth", router);
app.use("/chat", router);

// ✅ Create HTTP server and attach Socket.io
const server = http.createServer(app);
const io = new Server(server, {
  cors: {
    origin: "http://localhost:5173", // your frontend URL
    methods: ["GET", "POST"],
  },
});

// 🧩 Store connected users
let users = {};

// ✅ Socket.io connection
io.on("connection", (socket) => {
  console.log("✅ User connected:", socket.id);

  // When a new user joins
  socket.on("addUser", (userId) => {
    users[userId] = socket.id;
    console.log("Active users:", users);
  });

  // When a message is sent
  socket.on("sendMessage", ({ senderId, receiverId, message }) => {
    const receiverSocket = users[receiverId];
    if (receiverSocket) {
      io.to(receiverSocket).emit("receiveMessage", {
        senderId,
        message,
      });
    }
  });

  // When a user leaves
  socket.on("disconnect", () => {
    console.log("❌ User disconnected:", socket.id);
    Object.keys(users).forEach((key) => {
      if (users[key] === socket.id) delete users[key];
    });
  });
});

const PORT = process.env.PORT || 5000;
server.listen(PORT, () => {
  console.log(`🚀 Server running on http://localhost:${PORT}`);
});
