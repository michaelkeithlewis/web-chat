# Web Chat

Real-time chat for closed/local networks. Run it on one machine, share the URL, and anyone on the same network can join from their phone or computer.

No accounts. No database. No cloud. Just a chat room.

## Get Started

**Prerequisites:** [Node.js](https://nodejs.org/) (v16 or later)

```bash
git clone https://github.com/michaelkeithlewis/web-chat.git
cd web-chat
npm run setup
```

That's it. The terminal will show:

```
  ╔══════════════════════════════════════════╗
  ║           Web Chat is running!           ║
  ╠══════════════════════════════════════════╣
  ║  Local:   http://localhost:3000          ║
  ║  Network: http://192.168.1.42:3000      ║
  ╚══════════════════════════════════════════╝
```

Share the **Network URL** with anyone on your network. They open it in a browser, pick a name, and start chatting.

### Already installed? Just run:

```bash
npm start
```

## Change the Port

```bash
PORT=8080 npm start
```

## Features

- **Real-time messaging** — WebSocket-powered instant chat
- **Walkie-talkie voice messages** — Hold the mic button to record, release to send. Recipients hear it immediately with auto-play
- **File & image attachments** — Send photos, documents, and any file up to 25 MB. Images display inline; files show as download cards
- **iMessage-style UI** — Blue outgoing bubbles, smooth animations, dark theme
- **Typing & talking indicators** — See who's typing or recording a voice message in real time
- **Online user list** — See everyone currently connected
- **Message history** — New joiners see the last 500 messages
- **Auto-reconnect** — Seamlessly reconnects on connection loss
- **Responsive design** — Works on phones, tablets, and desktops
- **Settings** — Customize display name, text size, flash alerts, and auto-play voice
- **Zero configuration** — No env files, no database, no build step

## How It Works

- **Server:** Node.js + Express + Socket.IO + Multer (file uploads)
- **Client:** Single HTML page, no build step
- **Storage:** In-memory while the server runs (messages are not persisted to disk). Uploaded files are stored in an `uploads/` directory
- **Auth:** Display name only — no passwords, no signups
- **Voice:** Uses the browser's MediaRecorder API for push-to-talk recording

## License

MIT
