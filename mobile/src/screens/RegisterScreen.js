import React, { useContext, useState, useEffect } from "react";
import { View, Text, TextInput, Button, Alert } from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { api, testConnection } from "../services/api";
import { AuthContext } from "../context/AuthContext";

export default function RegisterScreen({ navigation }) {
  const { setAuth } = useContext(AuthContext);
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  useEffect(() => {
    // Test connection when component mounts
    testConnection();
  }, []);

  const testAPI = async () => {
    const result = await testConnection();
    if (result.success) {
      Alert.alert("Connection Test", "✅ API is reachable!");
    } else {
      Alert.alert("Connection Test", `❌ API not reachable: ${result.error}`);
    }
  };

  const register = async () => {
    if (!username || !email || !password) {
      Alert.alert("Error", "Please fill in all fields");
      return;
    }
    
    try {
      console.log("Attempting registration with API URL:", api.defaults.baseURL);
      const { data } = await api.post("/auth/register", { username, email, password });
      await AsyncStorage.setItem("token", data.token);
      await AsyncStorage.setItem("user", JSON.stringify(data.user));
      setAuth({ token: data.token, user: data.user });
    } catch (e) {
      console.error("Registration error:", e);
      const errorMessage = e?.response?.data?.error || e.message || "Network error occurred";
      Alert.alert("Registration failed", errorMessage);
    }
  };

  return (
    <View style={{ padding: 16, gap: 12 }}>
      <Text style={{ fontSize: 24, fontWeight: "bold" }}>Create account</Text>
      <TextInput placeholder="Username" value={username} onChangeText={setUsername} style={{ borderWidth: 1, padding: 8, borderRadius: 6 }} />
      <TextInput placeholder="Email" value={email} onChangeText={setEmail} keyboardType="email-address" style={{ borderWidth: 1, padding: 8, borderRadius: 6 }} />
      <TextInput placeholder="Password" value={password} onChangeText={setPassword} secureTextEntry style={{ borderWidth: 1, padding: 8, borderRadius: 6 }} />
      <Button title="Test API Connection" onPress={testAPI} color="#666" />
      <Button title="Register" onPress={register} />
      <Text onPress={() => navigation.navigate("Login")} style={{ color: "blue", marginTop: 8 }}>Already have an account?</Text>
    </View>
  );
}
