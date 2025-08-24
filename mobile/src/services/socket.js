import { io } from "socket.io-client";
import Constants from "expo-constants";
import { Platform } from "react-native";

// Use the same logic as api.js for consistency
const getApiUrl = () => {
  const extraConfig = Constants.expoConfig?.extra;
  
  if (Platform.OS === 'web' && extraConfig?.API_URL_WEB) {
    return extraConfig.API_URL_WEB;
  }
  
  if (Platform.OS !== 'web' && extraConfig?.API_URL_MOBILE) {
    return extraConfig.API_URL_MOBILE;
  }
  
  if (Platform.OS === 'android') {
    return "http://192.168.0.100:4000";
  }
  
  return "http://localhost:4000";
};

const API_URL = getApiUrl();

let socket = null;
export function getSocket(token) {
  if (!socket) {
    socket = io(API_URL, { auth: { token } });
  }
  return socket;
}
export function closeSocket() {
  if (socket) { socket.disconnect(); socket = null; }
}
