import React, { useContext, useState } from "react";
import { View, Text, TextInput, Button, Alert, Platform } from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { api } from "../services/api";
import { AuthContext } from "../context/AuthContext";
import { debugNetworkConnection } from "../services/networkDebug";

export default function LoginScreen({ navigation }) {
  const { setAuth } = useContext(AuthContext);
  const [usernameOrEmail, setUsernameOrEmail] = useState("");
  const [password, setPassword] = useState("");

  const login = async () => {
    try {
      console.log("Starting login process...");
      const { data } = await api.post("/auth/login", { usernameOrEmail, password });
      await AsyncStorage.setItem("token", data.token);
      await AsyncStorage.setItem("user", JSON.stringify(data.user));
      setAuth({ token: data.token, user: data.user });
    } catch (e) {
      console.error("Login error:", e);
      
      // Enhanced error handling for network issues
      let errorMessage = "Login failed";
      if (e.code === 'NETWORK_ERROR' || e.message.includes('Network Error')) {
        errorMessage = `Network Error: Cannot connect to server at ${api.defaults.baseURL}`;
        
        // Run network debug on Android
        if (Platform.OS === 'android') {
          console.log("Running network diagnostics...");
          await debugNetworkConnection();
        }
      } else if (e.response?.data?.error) {
        errorMessage = e.response.data.error;
      } else {
        errorMessage = e.message;
      }
      
      Alert.alert("Login failed", errorMessage);
    }
  };

  const testNetwork = async () => {
    console.log("Starting network test...");
    const result = await debugNetworkConnection();
    
    let message = result.success ? "Connection successful!" : `Connection failed: ${result.error}`;
    if (result.workingUrl) {
      message += `\n\nWorking URL: ${result.workingUrl}`;
    }
    
    Alert.alert("Network Test", message);
  };

  return (
    <View style={{ padding: 16, gap: 12 }}>
      <Text style={{ fontSize: 24, fontWeight: "bold" }}>Welcome back</Text>
      <TextInput placeholder="Username or Email" value={usernameOrEmail} onChangeText={setUsernameOrEmail} style={{ borderWidth: 1, padding: 8, borderRadius: 6 }} />
      <TextInput placeholder="Password" value={password} onChangeText={setPassword} secureTextEntry style={{ borderWidth: 1, padding: 8, borderRadius: 6 }} />
      <Button title="Login" onPress={login} />
      {Platform.OS === 'android' && (
        <Button title="Test Network Connection" onPress={testNetwork} color="orange" />
      )}
      <Text onPress={() => navigation.navigate("Register")} style={{ color: "blue", marginTop: 8 }}>Create an account</Text>
    </View>
  );
}
