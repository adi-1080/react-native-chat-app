import http from "http";
import express from "express";
import cors from "cors";
import morgan from "morgan";
import dotenv from "dotenv";
import mongoose from "mongoose";
import { Server } from "socket.io";
import createError from "http-errors";

import authRouter from "./routes/auth.js";
import usersRouter from "./routes/users.js";
import messagesRouter from "./routes/messages.js";
import { authMiddleware, socketAuth } from "./utils/auth.js";
import { onSocketConnection } from "./socket.js";

dotenv.config();

const app = express();
const server = http.createServer(app);

const io = new Server(server, {
  cors: {
    origin: process.env.CLIENT_ORIGIN?.split(",") || "*",
    credentials: true
  }
});
app.set("io", io);

// DB
mongoose.connect(process.env.MONGO_URI, { dbName: undefined })
  .then(() => console.log("✅ MongoDB connected"))
  .catch((e) => {
    console.error("MongoDB connection error:", e.message);
    process.exit(1);
  });

// Middlewares
app.use(cors({ origin: process.env.CLIENT_ORIGIN?.split(",") || "*", credentials: true }));
app.use(express.json());
app.use(morgan("dev"));

// Routes
app.get("/", (_req, res) => res.json({ ok: true, message: "Chat API up" }));
app.use("/auth", authRouter);
app.use("/users", authMiddleware, usersRouter);
app.use("/conversations", authMiddleware, messagesRouter);

// 404
app.use((_req, _res, next) => next(createError(404, "Not found")));

// Error handler
// eslint-disable-next-line no-unused-vars
app.use((err, _req, res, _next) => {
  const status = err.status || 500;
  res.status(status).json({ error: err.message || "Server error" });
});

// Sockets
io.use(socketAuth);
io.on("connection", (socket) => onSocketConnection(io, socket));

const PORT = process.env.PORT || 4000;
server.listen(PORT, "0.0.0.0", () => {
  console.log(`🚀 Server listening on http://0.0.0.0:${PORT}`);
  console.log(`📱 Android emulator: http://10.0.2.2:${PORT}`);
  console.log(`🌐 Local network: http://localhost:${PORT}`);
});
