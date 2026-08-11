import axios from "axios";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { API_BASE_URL } from "../src/config/env";

export const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 5000,
  headers: {
    "Content-Type": "application/json",
  },
});

// Simulated Local Database (AsyncStorage keys)
const MOCK_USERS_KEY = "mock_db_users";
const CURRENT_USER_KEY = "mock_db_current_user";

// Helper to simulate network delay
const delay = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

// Simulator for backend endpoints when offline/connection fails
const handleSimulatedRequest = async (config: any) => {
  await delay(800);
  const url = config.url || "";
  const method = (config.method || "get").toLowerCase();

  // Read mock users
  let users: any[] = [];
  try {
    const rawUsers = await AsyncStorage.getItem(MOCK_USERS_KEY);
    if (rawUsers) users = JSON.parse(rawUsers);
  } catch (e) {
    console.error("Failed to parse mock database", e);
  }

  // 1. POST /auth/signup
  if (url.includes("/auth/signup") && method === "post") {
    const { name, email, password } = JSON.parse(config.data);
    const existing = users.find(u => u.email === email);
    if (existing) {
      throw new Error("An account with this email already exists.");
    }
    const newUser = {
      id: Math.random().toString(36).substring(7),
      name,
      email,
      onboarding_completed: false,
    };
    users.push({ ...newUser, password });
    await AsyncStorage.setItem(MOCK_USERS_KEY, JSON.stringify(users));
    await AsyncStorage.setItem(CURRENT_USER_KEY, JSON.stringify(newUser));
    return { data: { success: true, token: `mock_jwt_token_${newUser.id}`, user: newUser } };
  }

  // 2. POST /auth/login
  if (url.includes("/auth/login") && method === "post") {
    const { email, password } = JSON.parse(config.data);
    const user = users.find(u => u.email === email && u.password === password);
    if (!user) {
      throw new Error("Invalid email or password.");
    }
    const cleanUser = { ...user };
    delete cleanUser.password;
    await AsyncStorage.setItem(CURRENT_USER_KEY, JSON.stringify(cleanUser));
    return { data: { success: true, token: `mock_jwt_token_${user.id}`, user: cleanUser } };
  }

  // 3. POST /auth/logout
  if (url.includes("/auth/logout") && method === "post") {
    await AsyncStorage.removeItem(CURRENT_USER_KEY);
    return { data: { success: true } };
  }

  // 4. GET /user/profile
  if (url.includes("/user/profile") && method === "get") {
    const currentUser = await AsyncStorage.getItem(CURRENT_USER_KEY);
    if (!currentUser) {
      throw new Error("Session expired. Please log in again.");
    }
    return { data: { success: true, user: JSON.parse(currentUser) } };
  }

  // 5. PUT /user/profile
  if (url.includes("/user/profile") && method === "put") {
    const currentUserRaw = await AsyncStorage.getItem(CURRENT_USER_KEY);
    if (!currentUserRaw) {
      throw new Error("Session expired. Please log in again.");
    }
    const currentUser = JSON.parse(currentUserRaw);
    const updates = JSON.parse(config.data);
    const updatedUser = { ...currentUser, ...updates };
    
    // Save back to db lists
    users = users.map(u => u.id === currentUser.id ? { ...u, ...updatedUser } : u);
    await AsyncStorage.setItem(MOCK_USERS_KEY, JSON.stringify(users));
    await AsyncStorage.setItem(CURRENT_USER_KEY, JSON.stringify(updatedUser));
    return { data: { success: true, user: updatedUser } };
  }

  throw new Error("Local simulation route not implemented.");
};

// Request Interceptor: Inject JWT Token
api.interceptors.request.use(
  async (config) => {
    try {
      const token = await AsyncStorage.getItem("token");
      if (token) {
        config.headers.Authorization = `Bearer ${token}`;
      }
    } catch (error) {
      console.error("Error reading token from AsyncStorage", error);
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response Interceptor: Global Error Handling & Dynamic Mock Fallback
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;
    
    // Catch Network/Timeout errors to trigger Simulation Fallback Mode
    if (!error.response) {
      console.warn("Backend server unreachable. Enabling local database simulation fallback...");
      try {
        const mockResponse = await handleSimulatedRequest(originalRequest);
        return mockResponse;
      } catch (mockError: any) {
        return Promise.reject(new Error(mockError.message || "Simulation failed."));
      }
    }

    const status = error.response.status;
    const data = error.response.data;
    
    // 401 Unauthorized: Clear session and logout
    if (status === 401 && !originalRequest._retry) {
      originalRequest._retry = true;
      try {
        await AsyncStorage.removeItem("token");
        const { store } = require("../redux/store");
        const { logout } = require("../redux/slices/authSlice");
        store.dispatch(logout());
      } catch (storageError) {
        console.error("Failed to clear state on 401", storageError);
      }
      return Promise.reject(new Error("Session expired. Please log in again."));
    }

    // Handle other status codes
    let message = "An error occurred. Please try again.";
    if (data && data.error) {
      message = data.error;
    } else if (status === 403) {
      message = "Access forbidden.";
    } else if (status === 404) {
      message = "Resource not found.";
    } else if (status === 500) {
      message = "Internal server error. Please try again later.";
    }

    return Promise.reject(new Error(message));
  }
);
