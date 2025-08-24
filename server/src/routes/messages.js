import express from "express";
import Conversation from "../models/Conversation.js";
import Message from "../models/Message.js";
import { getMessagesById } from "../controllers/messagesController.js";

const router = express.Router();

// GET /conversations/:id/messages  (id can be conversationId or a userId prefixed "u:")
router.get("/:id/messages", getMessagesById);

export default router;
