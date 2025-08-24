import Conversation from "./models/Conversation.js";
import Message from "./models/Message.js";

// In-memory presence
const onlineUsers = new Map(); // userId -> socketId

export function onSocketConnection(io, socket) {
  const userId = socket.user.id;
  onlineUsers.set(userId, socket.id);
  io.emit("presence:update", { userId, online: true });

  socket.on("disconnect", () => {
    onlineUsers.delete(userId);
    io.emit("presence:update", { userId, online: false, lastSeen: new Date().toISOString() });
  });

  socket.on("typing:start", ({ to }) => {
    const sid = onlineUsers.get(to);
    if (sid) io.to(sid).emit("typing:start", { from: userId });
  });

  socket.on("typing:stop", ({ to }) => {
    const sid = onlineUsers.get(to);
    if (sid) io.to(sid).emit("typing:stop", { from: userId });
  });

  socket.on("message:send", async ({ to, body, tempId }) => {
    try {
      // Get or create conversation
      let conv = await Conversation.findOne({ participants: { $all: [userId, to], $size: 2 } });
      if (!conv) conv = await Conversation.create({ participants: [userId, to] });

      // Save message
      const msg = await Message.create({
        conversation: conv._id, from: userId, to, body, deliveredAt: new Date()
      });

      // Update conversation
      conv.lastMessage = body;
      conv.lastMessageAt = msg.createdAt;
      await conv.save();

      const payload = {
        _id: msg._id,
        conversation: conv._id,
        from: userId,
        to,
        body,
        createdAt: msg.createdAt,
        deliveredAt: msg.deliveredAt,
        readAt: msg.readAt,
        tempId
      };

      // Emit to self (ack) and recipient
      socket.emit("message:new", payload);
      const sid = onlineUsers.get(to);
      if (sid) io.to(sid).emit("message:new", payload);
    } catch (e) {
      socket.emit("error", { message: e.message });
    }
  });

  socket.on("message:read", async ({ messageId }) => {
    const msg = await Message.findById(messageId);
    if (msg && String(msg.to) === userId && !msg.readAt) {
      msg.readAt = new Date();
      await msg.save();
      // notify sender
      const sid = onlineUsers.get(String(msg.from));
      if (sid) io.to(sid).emit("message:read", { messageId, readAt: msg.readAt });
      // echo to reader (for state sync)
      socket.emit("message:read", { messageId, readAt: msg.readAt });
    }
  });
}
