import express from "express";
import Conversation from "../models/Conversation.js";
import Message from "../models/Message.js";

// helper to get or create conversation id for two users
async function getOrCreateConversation(me, other) {
    let conv = await Conversation.findOne({ participants: { $all: [me, other], $size: 2 } });
    if (!conv) {
        conv = await Conversation.create({ participants: [me, other] });
    }
    return conv;
}

export const getMessagesById = async (req, res, next) => {
    try {
        const me = req.user._id;
        const id = req.params.id;
        let conversationId = id;

        if (id.startsWith("u:")) {
            const other = id.slice(2);
            const conv = await getOrCreateConversation(me, other);
            conversationId = conv._id;
        }

        const messages = await Message.find({ conversation: conversationId })
            .sort({ createdAt: 1 })
            .select("_id conversation from to body createdAt deliveredAt readAt");

        res.json({ conversationId, messages });
    } catch (e) {
        next(e);
    }
}