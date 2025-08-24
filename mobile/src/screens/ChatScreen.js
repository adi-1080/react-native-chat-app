import React, { useContext, useEffect, useMemo, useRef, useState } from "react";
import { View, Text, FlatList, TextInput, Button } from "react-native";
import { api } from "../services/api";
import { AuthContext } from "../context/AuthContext";
import { getSocket } from "../services/socket";

export default function ChatScreen({ route }) {
  const { user: other } = route.params;
  const { auth } = useContext(AuthContext);
  const [messages, setMessages] = useState([]);
  const [text, setText] = useState("");
  const [typing, setTyping] = useState(false);
  const [otherTyping, setOtherTyping] = useState(false);
  const [conversationId, setConversationId] = useState(null);
  const typingTimeout = useRef(null);

  const socket = useMemo(() => getSocket(auth.token), [auth.token]);

  useEffect(() => {
    let mounted = true;
    (async () => {
      const { data } = await api.get(`/conversations/u:${other.id}/messages`);
      if (!mounted) return;
      setConversationId(data.conversationId);
      setMessages(data.messages);
    })();
    return () => { mounted = false; };
  }, [other.id]);

  useEffect(() => {
    const onNew = (msg) => {
      if (msg.conversation === conversationId || (msg.from === other.id || msg.to === other.id)) {
        setMessages((prev) => [...prev, msg]);
      }
    };
    const onTypingStart = ({ from }) => { if (from === other.id) setOtherTyping(true); };
    const onTypingStop = ({ from }) => { if (from === other.id) setOtherTyping(false); };
    const onRead = ({ messageId, readAt }) => {
      setMessages((prev) => prev.map(m => m._id === messageId ? { ...m, readAt } : m));
    };

    socket.on("message:new", onNew);
    socket.on("typing:start", onTypingStart);
    socket.on("typing:stop", onTypingStop);
    socket.on("message:read", onRead);

    return () => {
      socket.off("message:new", onNew);
      socket.off("typing:start", onTypingStart);
      socket.off("typing:stop", onTypingStop);
      socket.off("message:read", onRead);
    };
  }, [socket, conversationId, other.id]);

  const send = () => {
    if (!text.trim()) return;
    const tempId = Math.random().toString(36).slice(2);
    const payload = { to: other.id, body: text.trim(), tempId };
    socket.emit("message:send", payload);
    setText("");
  };

  const onChange = (t) => {
    setText(t);
    if (!typing) {
      setTyping(true);
      socket.emit("typing:start", { to: other.id });
    }
    if (typingTimeout.current) clearTimeout(typingTimeout.current);
    typingTimeout.current = setTimeout(() => {
      setTyping(false);
      socket.emit("typing:stop", { to: other.id });
    }, 800);
  };

  // mark last message as read (simple heuristic)
  useEffect(() => {
    const last = messages[messages.length - 1];
    if (last && last.to === auth.user.id && !last.readAt) {
      socket.emit("message:read", { messageId: last._id });
    }
  }, [messages, auth.user.id, socket]);

  const renderItem = ({ item }) => {
    const mine = item.from === auth.user.id;
    return (
      <View style={{ alignItems: mine ? "flex-end" : "flex-start", paddingHorizontal: 12, marginVertical: 6 }}>
        <View style={{ backgroundColor: mine ? "#DCF8C6" : "#eee", padding: 10, borderRadius: 8, maxWidth: "80%" }}>
          <Text>{item.body}</Text>
          <Text style={{ fontSize: 10, color: "#555", marginTop: 4 }}>
            {new Date(item.createdAt).toLocaleTimeString()} {mine ? (item.readAt ? "✓✓" : "✓") : ""}
          </Text>
        </View>
      </View>
    );
  };

  return (
    <View style={{ flex: 1 }}>
      <FlatList
        data={messages}
        keyExtractor={(item) => item._id || item.tempId}
        renderItem={renderItem}
        contentContainerStyle={{ paddingVertical: 12 }}
      />
      {otherTyping ? <Text style={{ paddingHorizontal: 12, color: "#555" }}>{other.username} is typing...</Text> : null}
      <View style={{ flexDirection: "row", padding: 8, gap: 8, borderTopWidth: 1, borderColor: "#eee" }}>
        <TextInput value={text} onChangeText={onChange} placeholder="Message" style={{ flex: 1, borderWidth: 1, borderRadius: 6, paddingHorizontal: 8 }} />
        <Button title="Send" onPress={send} />
      </View>
    </View>
  );
}
