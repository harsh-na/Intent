import Constants from "expo-constants";
import { Platform } from "react-native";

const getApiBaseUrl = () => {
  // 1. For Web, connect to localhost directly
  if (Platform.OS === "web") {
    return "http://localhost:5000/api";
  }

  // 2. Try to get the IP address of the developer's computer via Expo debugger
  // This enables physical devices running Expo Go to connect automatically
  const hostUri = Constants.expoConfig?.hostUri;
  if (hostUri) {
    const ip = hostUri.split(":")[0];
    return `http://${ip}:5000/api`;
  }

  // 3. Fallback for iOS Simulator vs Android Emulator when hostUri is unavailable
  return Platform.OS === "android" 
    ? "http://10.0.2.2:5000/api" 
    : "http://localhost:5000/api";
};

export const API_BASE_URL = getApiBaseUrl();
console.log("Resolved API_BASE_URL:", API_BASE_URL);
export default API_BASE_URL;
