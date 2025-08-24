import axios from "axios";
import Constants from "expo-constants";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { Platform } from "react-native";

// Dynamic API URL based on platform
const getApiUrl = () => {
  const extraConfig = Constants.expoConfig?.extra;
  
  // Use platform-specific URLs from config
  if (Platform.OS === 'web' && extraConfig?.API_URL_WEB) {
    return extraConfig.API_URL_WEB;
  }
  
  if (Platform.OS !== 'web' && extraConfig?.API_URL_MOBILE) {
    return extraConfig.API_URL_MOBILE;
  }
  
  // Fallback URLs by platform
  if (Platform.OS === 'android') {
    return "http://10.0.2.2:4000"; // Android emulator default
  }
  
  // For web platform, use localhost
  if (Platform.OS === 'web') {
    return "http://localhost:4000";
  }
  
  return "http://localhost:4000";
};

const API_URL = getApiUrl();

console.log("API Configuration:");
console.log("- Constants.expoConfig?.extra:", Constants.expoConfig?.extra);
console.log("- API_URL:", API_URL);

export const api = axios.create({ 
  baseURL: API_URL,
  timeout: 10000, // 10 second timeout
});

// Test function to check API connectivity
export const testConnection = async () => {
  try {
    console.log("Testing connection to:", API_URL);
    const response = await api.get("/");
    console.log("Connection test successful:", response.data);
    return { success: true, data: response.data };
  } catch (error) {
    console.log("Connection test failed:", error.message);
    return { success: false, error: error.message };
  }
};

api.interceptors.request.use(async (config) => {
  console.log("Making API request to:", config.baseURL + config.url);
  const token = await AsyncStorage.getItem("token");
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

api.interceptors.response.use(
  (response) => {
    console.log("API response success:", response.status);
    return response;
  },
  (error) => {
    console.log("API response error:", {
      message: error.message,
      code: error.code,
      status: error.response?.status,
      data: error.response?.data,
      config: {
        url: error.config?.url,
        baseURL: error.config?.baseURL,
        method: error.config?.method
      }
    });
    return Promise.reject(error);
  }
);
