import { createAsyncThunk, createSlice, PayloadAction } from "@reduxjs/toolkit";
import AsyncStorage from "@react-native-async-storage/async-storage";
import authService from "../../services/authService";
import profileService, { UpdateProfilePayload } from "../../services/profileService";

export interface User {
  id: string;
  email: string;
  name: string;
  profile_picture?: string | null;
  age?: number;
  gender?: string;
  dietary_preference?: string | null;
  smoking_preference?: string | null;
  drinking_preference?: string | null;
  locality?: string;
  bio?: string | null;
  interests?: string[];
  onboarding_completed?: boolean;
  created_at?: string;
  updated_at?: string;
}

export interface AuthState {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  loading: boolean;
  error: string | null;
  initialized: boolean;
}

const initialState: AuthState = {
  user: null,
  token: null,
  isAuthenticated: false,
  loading: false,
  error: null,
  initialized: false,
};

// Restore Auth Session on App Launch
export const restoreAuth = createAsyncThunk(
  "auth/restoreAuth",
  async (_, { rejectWithValue }) => {
    try {
      const token = await AsyncStorage.getItem("token");
      if (!token) {
        return null;
      }
      
      // Fetch profile to verify token validity
      const response = await profileService.getProfile();
      if (response.success && response.user) {
        return { token, user: response.user };
      }
      
      await AsyncStorage.removeItem("token");
      return null;
    } catch (error: any) {
      await AsyncStorage.removeItem("token");
      return rejectWithValue(error.message || "Session validation failed.");
    }
  }
);

// Sign Up User
export const signupUser = createAsyncThunk(
  "auth/signupUser",
  async (
    payload: { name: string; email: string; password: string },
    { rejectWithValue }
  ) => {
    try {
      const response = await authService.signup(payload);
      if (response.success && response.token) {
        await AsyncStorage.setItem("token", response.token);
        return { user: response.user, token: response.token };
      }
      return rejectWithValue("Signup failed. Please try again.");
    } catch (error: any) {
      return rejectWithValue(error.message || "Signup failed.");
    }
  }
);

// Log In User
export const loginUser = createAsyncThunk(
  "auth/loginUser",
  async (
    payload: { email: string; password: string },
    { rejectWithValue }
  ) => {
    try {
      const response = await authService.login(payload);
      if (response.success && response.token) {
        await AsyncStorage.setItem("token", response.token);
        
        // Fetch detailed profile for onboarding status checks
        const profileResponse = await profileService.getProfile();
        const user = profileResponse.success ? profileResponse.user : response.user;
        
        return { user, token: response.token };
      }
      return rejectWithValue("Invalid credentials.");
    } catch (error: any) {
      return rejectWithValue(error.message || "Login failed.");
    }
  }
);

// Log Out User
export const logoutUser = createAsyncThunk(
  "auth/logoutUser",
  async (_, { dispatch }) => {
    try {
      await authService.logout();
    } catch (error) {
      console.warn("Server logout request failed, clearing local session", error);
    } finally {
      try {
        await AsyncStorage.removeItem("token");
        await AsyncStorage.removeItem("auth_state");
        await AsyncStorage.removeItem("onboarding_state");
        await AsyncStorage.removeItem("mock_db_current_user");
      } catch (storageError) {
        console.error("Failed to clear AsyncStorage keys on logout:", storageError);
      }
      const { resetOnboarding } = require("./onboardingSlice");
      dispatch(resetOnboarding());
      dispatch(logout());
    }
  }
);

// Fetch User Profile
export const fetchProfile = createAsyncThunk(
  "auth/fetchProfile",
  async (_, { rejectWithValue }) => {
    try {
      const response = await profileService.getProfile();
      if (response.success) {
        return response.user;
      }
      return rejectWithValue("Failed to fetch profile.");
    } catch (error: any) {
      return rejectWithValue(error.message || "Failed to fetch profile.");
    }
  }
);

// Update User Profile
export const updateProfile = createAsyncThunk(
  "auth/updateProfile",
  async (payload: UpdateProfilePayload, { rejectWithValue }) => {
    try {
      const response = await profileService.updateProfile(payload);
      if (response.success) {
        return response.user;
      }
      return rejectWithValue("Failed to update profile.");
    } catch (error: any) {
      return rejectWithValue(error.message || "Failed to update profile.");
    }
  }
);

const authSlice = createSlice({
  name: "auth",
  initialState,
  reducers: {
    logout: (state) => {
      state.user = null;
      state.token = null;
      state.isAuthenticated = false;
      state.loading = false;
      state.error = null;
    },
    clearError: (state) => {
      state.error = null;
    }
  },
  extraReducers: (builder) => {
    builder
      // restoreAuth
      .addCase(restoreAuth.pending, (state) => {
        state.loading = true;
      })
      .addCase(restoreAuth.fulfilled, (state, action) => {
        state.initialized = true;
        state.loading = false;
        if (action.payload) {
          state.user = action.payload.user;
          state.token = action.payload.token;
          state.isAuthenticated = true;
        } else {
          state.user = null;
          state.token = null;
          state.isAuthenticated = false;
        }
      })
      .addCase(restoreAuth.rejected, (state) => {
        state.initialized = true;
        state.loading = false;
        state.user = null;
        state.token = null;
        state.isAuthenticated = false;
      })
      // signupUser
      .addCase(signupUser.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(signupUser.fulfilled, (state, action) => {
        state.loading = false;
        state.isAuthenticated = true;
        state.user = action.payload.user;
        state.token = action.payload.token;
        state.error = null;
      })
      .addCase(signupUser.rejected, (state, action) => {
        state.loading = false;
        state.isAuthenticated = false;
        state.error = (action.payload as string) || "Signup failed.";
      })
      // loginUser
      .addCase(loginUser.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(loginUser.fulfilled, (state, action) => {
        state.loading = false;
        state.isAuthenticated = true;
        state.user = action.payload.user;
        state.token = action.payload.token;
        state.error = null;
      })
      .addCase(loginUser.rejected, (state, action) => {
        state.loading = false;
        state.isAuthenticated = false;
        state.error = (action.payload as string) || "Login failed.";
      })
      // fetchProfile
      .addCase(fetchProfile.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchProfile.fulfilled, (state, action) => {
        state.loading = false;
        state.user = action.payload;
      })
      .addCase(fetchProfile.rejected, (state, action) => {
        state.loading = false;
        state.error = (action.payload as string) || "Failed to fetch profile.";
      })
      // updateProfile
      .addCase(updateProfile.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(updateProfile.fulfilled, (state, action) => {
        state.loading = false;
        state.user = action.payload;
        state.error = null;
      })
      .addCase(updateProfile.rejected, (state, action) => {
        state.loading = false;
        state.error = (action.payload as string) || "Failed to update profile.";
      });
  },
});

export const { logout, clearError } = authSlice.actions;
export default authSlice.reducer;
