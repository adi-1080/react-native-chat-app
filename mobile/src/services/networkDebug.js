import { Platform } from "react-native";
import { api, testConnection } from "./api";
import Constants from "expo-constants";

export const debugNetworkConnection = async () => {
  console.log("=== NETWORK DEBUG INFO ===");
  console.log("Platform:", Platform.OS);
  console.log("API Base URL:", api.defaults.baseURL);
  console.log("Expo Config Extra:", Constants.expoConfig?.extra);
  
  // Test different URLs for Android
  if (Platform.OS === 'android') {
    const testUrls = [
      "http://10.0.2.2:4000",      // Android emulator
      "http://192.168.0.100:4000", // Your local network IP
      "http://localhost:4000"       // Last resort
    ];
    
    let workingUrl = null;
    
    for (const url of testUrls) {
      try {
        console.log(`Testing ${url}...`);
        
        // Use fetch with proper timeout
        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), 5000);
        
        const response = await fetch(`${url}/`, { 
          method: 'GET',
          signal: controller.signal,
          headers: {
            'Content-Type': 'application/json',
          }
        });
        
        clearTimeout(timeoutId);
        
        if (response.ok) {
          const data = await response.json();
          console.log(`✅ ${url} - SUCCESS:`, data);
          if (!workingUrl) workingUrl = url;
        } else {
          console.log(`❌ ${url} - HTTP ${response.status}`);
        }
      } catch (error) {
        console.log(`❌ ${url} - FAILED:`, error.message);
      }
    }
    
    if (workingUrl) {
      console.log(`🎯 Working URL found: ${workingUrl}`);
      return { success: true, workingUrl, message: `Connection successful to ${workingUrl}` };
    }
  }
  
  // Test current API configuration
  const result = await testConnection();
  console.log("Current API test result:", result);
  console.log("=== END DEBUG INFO ===");
  
  return result;
};