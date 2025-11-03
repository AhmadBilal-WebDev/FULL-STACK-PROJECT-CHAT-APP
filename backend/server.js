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

const server = http.createServer(app);

const io = new Server(server, {
  cors: {
    origin: "http://localhost:5173",
    methods: ["GET", "POST"],
  },
});

let users = {};

io.on("connection", (socket) => {
  console.log("Connected:", socket.id);

  socket.on("addUser", (userId) => {
    users[userId] = socket.id;
    console.log("Active Users:", users);

    io.emit("onlineUsers", Object.keys(users));
  });

  socket.on("sendMsg", (data) => {
    const { senderId, receiverId, message } = data;

    const receiverSocketId = users[receiverId];

    if (receiverSocketId) {
      io.to(receiverSocketId).emit("shareMsg", {
        senderId,
        message,
      });
    }
  });

  socket.on("disconnect", () => {
    console.log("Disconnected:", socket.id);

    Object.keys(users).forEach((userId) => {
      if (users[userId] === socket.id) delete users[userId];
    });

    io.emit("onlineUsers", Object.keys(users));
  });
});

const PORT = process.env.PORT || 5000;
server.listen(PORT, () =>
  console.log(`Server running on http://localhost:${PORT}`)
);
