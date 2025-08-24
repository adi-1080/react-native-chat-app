import mongoose from "mongoose";

const messageSchema = new mongoose.Schema({
  conversation: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: "Conversation", 
    required: true, 
    index: true 
  },
  from: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: "User", 
    required: true 
  },
  to: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: "User", 
    required: true 
  },
  body: { 
    type: String, 
    required: true 
  },
  deliveredAt: { 
    type: Date 
  },
  readAt: { 
    type: Date 
  }
}, { timestamps: true });

export default mongoose.model("Message", messageSchema);
