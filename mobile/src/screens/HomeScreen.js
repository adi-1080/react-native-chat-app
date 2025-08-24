import React, { useContext, useEffect, useState } from "react";
import { View, Text, FlatList, TouchableOpacity, RefreshControl } from "react-native";
import { api } from "../services/api";
import { AuthContext } from "../context/AuthContext";

export default function HomeScreen({ navigation }) {
  const { auth, signOut } = useContext(AuthContext);
  const [users, setUsers] = useState([]);
  const [refreshing, setRefreshing] = useState(false);

  const loadUsers = async () => {
    const { data } = await api.get("/users");
    setUsers(data);
  };

  useEffect(() => { loadUsers(); }, []);

  return (
    <View style={{ flex: 1 }}>
      <View style={{ padding: 16, flexDirection: "row", justifyContent: "space-between", alignItems: "center" }}>
        <Text style={{ fontSize: 20, fontWeight: "bold" }}>Hi, {auth.user.username}</Text>
        <Text onPress={signOut} style={{ color: "red" }}>Logout</Text>
      </View>
      <FlatList
        data={users}
        keyExtractor={(item) => item.id}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={async () => { setRefreshing(true); await loadUsers(); setRefreshing(false); }} />}
        renderItem={({ item }) => (
          <TouchableOpacity
            onPress={() => navigation.navigate("Chat", { user: { id: item.id, username: item.username } })}
            style={{ paddingHorizontal: 16, paddingVertical: 12, borderBottomWidth: 1, borderColor: "#eee" }}
          >
            <Text style={{ fontSize: 16, fontWeight: "600" }}>{item.username}</Text>
            {item.last ? <Text numberOfLines={1} style={{ color: "#555" }}>{item.last.lastMessage}</Text> : <Text style={{ color: "#999" }}>No messages yet</Text>}
          </TouchableOpacity>
        )}
      />
    </View>
  );
}
