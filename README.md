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

- Real-time messaging (WebSockets)
- Typing indicators
- Online user list
- Message history for new joiners (last 500 messages)
- Auto-reconnect on connection loss
- Responsive dark UI (mobile + desktop)
- Zero configuration

## How It Works

- **Server:** Node.js + Express + Socket.IO
- **Client:** Single HTML page, no build step
- **Storage:** In-memory while the server runs (messages are not persisted to disk)
- **Auth:** Display name only — no passwords, no signups

## License

MIT
