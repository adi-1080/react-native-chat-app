# Chat App (React Native + Node.js + Socket.IO)

This is a minimal, **MVP-complete** 1:1 real-time chat app.

- **Frontend**: React Native (Expo)
- **Backend**: Node.js (Express + Socket.IO)
- **DB**: MongoDB (Mongoose)

## Features

- JWT Auth (Register/Login)
- User List (with last message preview)
- 1:1 Chats
- Real-time messaging over Socket.IO
- Message persistence
- Typing indicators
- Online/offline presence (in-memory)
- Delivery (✓) and Read receipts (✓✓)

## Repo Structure

```
/mobile  # React Native app (Expo)
/server  # Node.js backend (Express + Socket.IO + MongoDB)
```

## Quick Start

### 1) Backend

```bash
cd server
cp .env.example .env
# edit .env if needed
npm install
npm run start
```

MongoDB default: `mongodb://localhost:27017/chatapp`

### 2) Mobile (Expo)

```bash
cd mobile
npm install
npm run start
```

The mobile app expects API at `http://localhost:4000`. Edit `mobile/app.json` if your server runs elsewhere (e.g., LAN IP).

### API & Socket

**REST**
- `POST /auth/register` → `{ username, email, password }`
- `POST /auth/login` → `{ usernameOrEmail, password }`
- `GET /users` (auth)
- `GET /conversations/:id/messages` (auth). Use `id = u:<userId>` to auto-create/get conversation.

**Socket events**
- `message:send` → `{ to, body, tempId }`
- `message:new` ← message payload
- `typing:start` / `typing:stop` → `{ to }`
- `message:read` → `{ messageId }` (emit); ← `{ messageId, readAt }` (receive)
- `presence:update` ← `{ userId, online, lastSeen? }`

## Sample Users

You can register two users from the app UI:
- `alice / alice@example.com / password`
- `bob / bob@example.com / password`

## Notes

- Presence and online status are kept **in-memory** for MVP. For production, we can use Redis or a DB-backed presence service.
- JWT is passed during Socket.IO handshake (`auth.token`).

---

**Demo tips**: Show login/registration, user list, open chat, typing indicator, send/receive message, read receipts.
