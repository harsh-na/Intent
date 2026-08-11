import AsyncStorage from "@react-native-async-storage/async-storage";
import type { AuthState } from "../slices/authSlice";
import type { OnboardingState } from "../slices/onboardingSlice";

const AUTH_STORAGE_KEY = "auth_state";
const ONBOARDING_STORAGE_KEY = "onboarding_state";

export const storageService = {
  // Save auth state to AsyncStorage
  async saveAuthState(authState: {
    user: any;
    token: string | null;
    isAuthenticated: boolean;
  }) {
    try {
      const dataToStore = {
        user: authState.user,
        token: authState.token,
        isAuthenticated: authState.isAuthenticated,
      };
      await AsyncStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(dataToStore));
    } catch (error) {
      console.error("Failed to save auth state:", error);
    }
  },

  // Restore auth state from AsyncStorage
  async restoreAuthState(): Promise<{
    user: any;
    token: string | null;
    isAuthenticated: boolean;
  } | null> {
    try {
      const data = await AsyncStorage.getItem(AUTH_STORAGE_KEY);
      if (data) {
        return JSON.parse(data);
      }
      return null;
    } catch (error) {
      console.error("Failed to restore auth state:", error);
      return null;
    }
  },

  // Clear auth state from AsyncStorage
  async clearAuthState() {
    try {
      await AsyncStorage.removeItem(AUTH_STORAGE_KEY);
    } catch (error) {
      console.error("Failed to clear auth state:", error);
    }
  },

  // Save onboarding state
  async saveOnboardingState(onboardingState: OnboardingState) {
    try {
      await AsyncStorage.setItem(
        ONBOARDING_STORAGE_KEY,
        JSON.stringify(onboardingState),
      );
    } catch (error) {
      console.error("Failed to save onboarding state:", error);
    }
  },

  // Restore onboarding state
  async restoreOnboardingState(): Promise<OnboardingState | null> {
    try {
      const data = await AsyncStorage.getItem(ONBOARDING_STORAGE_KEY);
      if (data) {
        return JSON.parse(data);
      }
      return null;
    } catch (error) {
      console.error("Failed to restore onboarding state:", error);
      return null;
    }
  },

  // Clear onboarding state
  async clearOnboardingState() {
    try {
      await AsyncStorage.removeItem(ONBOARDING_STORAGE_KEY);
    } catch (error) {
      console.error("Failed to clear onboarding state:", error);
    }
  },
};
