import User from "../models/User.js";
import Conversation from "../models/Conversation.js";

export const getUser = async (req, res, next) => {
  try {
    const me = req.user._id;
    const users = await User.find({ _id: { $ne: me } }).select("_id username email");

    const convos = await Conversation.find({ participants: me }).select("_id participants lastMessage lastMessageAt");

    const map = new Map();

    convos.forEach(convo => {
      const other = convo.participants.find(p => String(p) !== String(me));
      map.set(String(other), { lastMessage: convo.lastMessage, lastMessageAt: convo.lastMessageAt, conversationId: convo._id });
    });

    const out = users.map(u => ({
      id: u._id, username: u.username, email: u.email,
      last: map.get(String(u._id)) || null
    }));

    res.json(out);
  }catch(e){
    next(e);
  }
}