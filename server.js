const express = require("express");
const http = require("http");
const { Server } = require("socket.io");
const os = require("os");
const path = require("path");
const fs = require("fs");
const crypto = require("crypto");
const multer = require("multer");

const app = express();
const server = http.createServer(app);
const io = new Server(server, { maxHttpBufferSize: 10e6 });

const PORT = process.env.PORT || 3000;

const uploadsDir = path.join(__dirname, "uploads");
if (!fs.existsSync(uploadsDir)) fs.mkdirSync(uploadsDir);

app.use(express.static(path.join(__dirname, "public")));
app.use("/uploads", express.static(uploadsDir));

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => cb(null, uploadsDir),
  filename: (_req, file, cb) => {
    const id = crypto.randomBytes(8).toString("hex");
    const ext = path.extname(file.originalname);
    cb(null, `${Date.now()}-${id}${ext}`);
  },
});

const upload = multer({ storage, limits: { fileSize: 25 * 1024 * 1024 } });

app.post("/upload", upload.single("file"), (req, res) => {
  if (!req.file) return res.status(400).json({ error: "No file provided" });
  res.json({
    url: `/uploads/${req.file.filename}`,
    originalName: req.file.originalname,
    mimeType: req.file.mimetype,
    size: req.file.size,
  });
});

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

  socket.on("chat-message", (data) => {
    const name = onlineUsers.get(socket.id);
    if (!name) return;

    let msg;

    if (typeof data === "string") {
      if (!data.trim()) return;
      msg = {
        id: `${socket.id}-${Date.now()}`,
        user: name,
        type: "text",
        text: data.trim().slice(0, 2000),
        timestamp: Date.now(),
      };
    } else if (data && typeof data === "object") {
      if (data.type === "voice") {
        msg = {
          id: `${socket.id}-${Date.now()}`,
          user: name,
          type: "voice",
          audioUrl: data.audioUrl,
          duration: data.duration || 0,
          timestamp: Date.now(),
        };
      } else if (data.type === "attachment") {
        msg = {
          id: `${socket.id}-${Date.now()}`,
          user: name,
          type: "attachment",
          file: {
            url: data.file.url,
            name: data.file.name,
            mimeType: data.file.mimeType,
            size: data.file.size,
          },
          text: (data.text || "").trim().slice(0, 2000),
          timestamp: Date.now(),
        };
      } else {
        return;
      }
    } else {
      return;
    }

    messages.push(msg);
    if (messages.length > MAX_MESSAGES) messages.shift();
    io.emit("chat-message", msg);
  });

  socket.on("walkie-start", () => {
    const name = onlineUsers.get(socket.id);
    if (name) {
      socket.broadcast.emit("walkie-start", { user: name, socketId: socket.id });
    }
  });

  socket.on("walkie-stop", () => {
    const name = onlineUsers.get(socket.id);
    if (name) {
      socket.broadcast.emit("walkie-stop", { user: name, socketId: socket.id });
    }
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
    if (name) socket.broadcast.emit("typing", name);
  });

  socket.on("stop-typing", () => {
    const name = onlineUsers.get(socket.id);
    if (name) socket.broadcast.emit("stop-typing", name);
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
      socket.broadcast.emit("walkie-stop", { user: name, socketId: socket.id });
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
