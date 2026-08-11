import { createAsyncThunk, createSlice, PayloadAction } from "@reduxjs/toolkit";
import { storageService } from "../services/storageService";

export interface OnboardingState {
  profilePicture: string | null;
  age: string;
  gender: string;
  dietaryPreference: string;
  smokingPreference: string;
  drinkingPreference: string;
  locality: string;
  bio: string;
  interests: string[];
  currentStep: number;
  completed: boolean;
}

const initialState: OnboardingState = {
  profilePicture: null,
  age: "",
  gender: "",
  dietaryPreference: "",
  smokingPreference: "",
  drinkingPreference: "",
  locality: "",
  bio: "",
  interests: [],
  currentStep: 1,
  completed: false,
};

// Async thunk to restore onboarding state
export const restoreOnboarding = createAsyncThunk(
  "onboarding/restoreOnboarding",
  async () => {
    return await storageService.restoreOnboardingState();
  },
);

const onboardingSlice = createSlice({
  name: "onboarding",
  initialState,
  reducers: {
    updateField: (
      state,
      action: PayloadAction<{
        field: keyof OnboardingState;
        value: string | string[] | null;
      }>,
    ) => {
      const { field, value } = action.payload;
      if (field in state && field !== "completed" && field !== "currentStep") {
        state[field] = value as never;
      }
      storageService.saveOnboardingState(state);
    },
    updateProfileFields: (
      state,
      action: PayloadAction<Partial<Omit<OnboardingState, "completed" | "currentStep">>>,
    ) => {
      Object.assign(state, action.payload);
      storageService.saveOnboardingState(state);
    },
    addInterest: (state, action: PayloadAction<string>) => {
      const interest = action.payload.trim();
      if (interest && !state.interests.includes(interest)) {
        state.interests.push(interest);
      }
      storageService.saveOnboardingState(state);
    },
    removeInterest: (state, action: PayloadAction<string>) => {
      state.interests = state.interests.filter(
        (item) => item !== action.payload,
      );
      storageService.saveOnboardingState(state);
    },
    setStep: (state, action: PayloadAction<number>) => {
      state.currentStep = action.payload;
      storageService.saveOnboardingState(state);
    },
    completeOnboarding: (state) => {
      state.completed = true;
      storageService.saveOnboardingState(state);
    },
    resetOnboarding: (state) => {
      storageService.clearOnboardingState();
      return initialState;
    },
  },
  extraReducers: (builder) => {
    builder.addCase(restoreOnboarding.fulfilled, (state, action) => {
      if (action.payload) {
        return action.payload;
      }
    });
  },
});

export const {
  updateField,
  updateProfileFields,
  addInterest,
  removeInterest,
  setStep,
  completeOnboarding,
  resetOnboarding,
} = onboardingSlice.actions;
export default onboardingSlice.reducer;
