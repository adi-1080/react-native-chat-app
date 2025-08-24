import React, { useEffect, useMemo, useState } from "react";
import { NavigationContainer } from "@react-navigation/native";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import AsyncStorage from "@react-native-async-storage/async-storage";
import LoginScreen from "./screens/LoginScreen";
import RegisterScreen from "./screens/RegisterScreen";
import HomeScreen from "./screens/HomeScreen";
import ChatScreen from "./screens/ChatScreen";
import { AuthContext } from "./context/AuthContext";

const Stack = createNativeStackNavigator();

export default function App() {
  const [auth, setAuth] = useState(null);
  useEffect(() => { (async () => {
    const token = await AsyncStorage.getItem("token");
    const user = await AsyncStorage.getItem("user");
    if (token && user) setAuth({ token, user: JSON.parse(user) });
  })(); }, []);

  const authCtx = useMemo(() => ({
    auth, setAuth,
    signOut: async () => { await AsyncStorage.multiRemove(["token", "user"]); setAuth(null); }
  }), [auth]);

  return (
    <AuthContext.Provider value={authCtx}>
      <NavigationContainer>
        <Stack.Navigator>
          {auth ? (
            <>
              <Stack.Screen name="Home" component={HomeScreen} />
              <Stack.Screen name="Chat" component={ChatScreen} />
            </>
          ) : (
            <>
              <Stack.Screen name="Login" component={LoginScreen} />
              <Stack.Screen name="Register" component={RegisterScreen} />
            </>
          )}
        </Stack.Navigator>
      </NavigationContainer>
    </AuthContext.Provider>
  );
}
