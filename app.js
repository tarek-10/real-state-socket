import "dotenv/config";
import { Server } from "socket.io";

const PORT = process.env.PORT || 4000;

const io = new Server({
  cors: {
    origin: process.env.CLIENT_URL,
    methods: ["GET", "POST"],
  },
});

let onlineUsers = [];

const addUser = (userId, socketId) => {
  if (!onlineUsers.find((u) => u.userId === userId)) {
    onlineUsers.push({ userId, socketId });
  }
};

const removeUser = (socketId) => {
  onlineUsers = onlineUsers.filter((u) => u.socketId !== socketId);
};

const getUser = (userId) => onlineUsers.filter((u) => u.userId === userId);

io.on("connection", (socket) => {
  console.log("User connected:", socket.id);

  socket.on("newUser", (userId) => {
    addUser(userId, socket.id);
    console.log("Online users:", onlineUsers);
  });

  socket.on("sendMessage", ({ receiverId, data }) => {
    const receivers = getUser(receiverId);
    receivers.forEach((u) => io.to(u.socketId).emit("getMessage", data));
  });

  socket.on("disconnect", () => {
    removeUser(socket.id);
    console.log("User disconnected:", socket.id);
  });
});

io.listen(PORT, () => {
  console.log("Socket.IO server running on port", PORT);
});
