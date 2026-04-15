const express = require("express");
const http = require("http");
const { Server } = require("socket.io");
const os = require("os");
const path = require("path");

const app = express();
const server = http.createServer(app);
const io = new Server(server);

const PORT = process.env.PORT || 3000;

app.use(express.static(path.join(__dirname, "public")));

const messages = [];
const MAX_MESSAGES = 500;
const onlineUsers = new Map();

function getLocalIPs() {
  const interfaces = os.networkInterfaces();
  const addresses = [];
  for (const iface of Object.values(interfaces)) {
    for (const config of iface) {
      if (config.family === "IPv4" && !config.internal) {
        addresses.push(config.address);
      }
    }
  }
  return addresses;
}

io.on("connection", (socket) => {
  socket.on("join", (username) => {
    const name = (username || "").trim().slice(0, 30) || "Anonymous";
    onlineUsers.set(socket.id, name);

    socket.emit("history", messages);

    io.emit("user-list", Array.from(onlineUsers.values()));
    io.emit("system-message", {
      text: `${name} joined the chat`,
      timestamp: Date.now(),
    });
  });

  socket.on("chat-message", (text) => {
    const name = onlineUsers.get(socket.id);
    if (!name || !text || typeof text !== "string") return;

    const msg = {
      id: `${socket.id}-${Date.now()}`,
      user: name,
      text: text.trim().slice(0, 2000),
      timestamp: Date.now(),
    };

    messages.push(msg);
    if (messages.length > MAX_MESSAGES) messages.shift();

    io.emit("chat-message", msg);
  });

  socket.on("rename", (newUsername) => {
    const oldName = onlineUsers.get(socket.id);
    if (!oldName) return;
    const newName = (newUsername || "").trim().slice(0, 30) || oldName;
    if (newName === oldName) return;
    onlineUsers.set(socket.id, newName);
    io.emit("user-list", Array.from(onlineUsers.values()));
    io.emit("system-message", {
      text: `${oldName} is now ${newName}`,
      timestamp: Date.now(),
    });
  });

  socket.on("typing", () => {
    const name = onlineUsers.get(socket.id);
    if (name) {
      socket.broadcast.emit("typing", name);
    }
  });

  socket.on("stop-typing", () => {
    const name = onlineUsers.get(socket.id);
    if (name) {
      socket.broadcast.emit("stop-typing", name);
    }
  });

  socket.on("disconnect", () => {
    const name = onlineUsers.get(socket.id);
    if (name) {
      onlineUsers.delete(socket.id);
      io.emit("user-list", Array.from(onlineUsers.values()));
      io.emit("system-message", {
        text: `${name} left the chat`,
        timestamp: Date.now(),
      });
    }
  });
});

server.listen(PORT, "0.0.0.0", () => {
  const ips = getLocalIPs();
  console.log("");
  console.log("  ╔══════════════════════════════════════════╗");
  console.log("  ║           Web Chat is running!           ║");
  console.log("  ╠══════════════════════════════════════════╣");
  console.log(`  ║  Local:   http://localhost:${PORT}          ║`);
  for (const ip of ips) {
    const url = `http://${ip}:${PORT}`;
    const padding = " ".repeat(Math.max(0, 30 - url.length));
    console.log(`  ║  Network: ${url}${padding}║`);
  }
  console.log("  ╚══════════════════════════════════════════╝");
  console.log("");
  console.log("  Share the Network URL with people on your network.");
  console.log("");
});
