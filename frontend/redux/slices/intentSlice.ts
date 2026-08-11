import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import intentService, { mapFromBackend, IntentPayload } from "../../services/intentService";
import type { RootState } from "../store";

export interface Intent {
  id: string;
  creator_id: string;
  category: string;
  distance: string;
  timePosted: string;
  title: string;
  description: string;
  interested: number;
  isCompleted?: boolean;
  isUserOwned?: boolean;
  dishName?: string;
  location?: string;
  costSplit?: string;
  peopleNeeded?: string;
  storeName?: string;
  freeDeliveryAmount?: string;
  platform?: string;
  budget?: string;
  foodPreference?: string;
  smokingPreference?: string;
  genderPreference?: string;
  pickupLocation?: string;
  destination?: string;
  departureTime?: string;
  subject?: string;
  duration?: string;
  mode?: string;
  gymName?: string;
  preferredTiming?: string;
  expires_at?: string;
  creator_name?: string;
  creator_profile_picture?: string | null;
}

export interface IntentState {
  intents: Intent[];
  loading: boolean;
  error: string | null;
}

const initialState: IntentState = {
  intents: [],
  loading: false,
  error: null,
};

// Fetch Nearby Intents
export const fetchNearbyIntents = createAsyncThunk(
  "intents/fetchNearbyIntents",
  async (
    filters: { category?: string; search?: string; page?: number; limit?: number },
    { getState, rejectWithValue }
  ) => {
    try {
      const state = getState() as RootState;
      const currentUserId = state.auth.user?.id;
      const response = await intentService.getNearby(filters);
      if (response.success && Array.isArray(response.intents)) {
        return response.intents.map((item: any) => mapFromBackend(item, currentUserId));
      }
      return rejectWithValue("Failed to load nearby intents.");
    } catch (error: any) {
      return rejectWithValue(error.message || "Failed to load nearby intents.");
    }
  }
);

// Fetch My Intents
export const fetchMyIntents = createAsyncThunk(
  "intents/fetchMyIntents",
  async (_, { getState, rejectWithValue }) => {
    try {
      const state = getState() as RootState;
      const currentUserId = state.auth.user?.id;
      const response = await intentService.getMy();
      if (response.success && Array.isArray(response.intents)) {
        return response.intents.map((item: any) => mapFromBackend(item, currentUserId));
      }
      return rejectWithValue("Failed to load your intents.");
    } catch (error: any) {
      return rejectWithValue(error.message || "Failed to load your intents.");
    }
  }
);

// Create Intent
export const createIntentThunk = createAsyncThunk(
  "intents/createIntentThunk",
  async (payload: IntentPayload, { getState, rejectWithValue }) => {
    try {
      const state = getState() as RootState;
      const currentUserId = state.auth.user?.id;
      const response = await intentService.create(payload);
      if (response.success && response.intent) {
        return mapFromBackend(response.intent, currentUserId);
      }
      return rejectWithValue("Failed to create intent.");
    } catch (error: any) {
      return rejectWithValue(error.message || "Failed to create intent.");
    }
  }
);

// Edit Intent
export const editIntentThunk = createAsyncThunk(
  "intents/editIntentThunk",
  async (
    { id, payload }: { id: string; payload: Partial<IntentPayload> },
    { getState, rejectWithValue }
  ) => {
    try {
      const state = getState() as RootState;
      const currentUserId = state.auth.user?.id;
      const response = await intentService.update(id, payload);
      if (response.success && response.intent) {
        return mapFromBackend(response.intent, currentUserId);
      }
      return rejectWithValue("Failed to update intent.");
    } catch (error: any) {
      return rejectWithValue(error.message || "Failed to update intent.");
    }
  }
);

// Delete Intent
export const deleteIntentThunk = createAsyncThunk(
  "intents/deleteIntentThunk",
  async (id: string, { rejectWithValue }) => {
    try {
      const response = await intentService.delete(id);
      if (response.success) {
        return id;
      }
      return rejectWithValue("Failed to delete intent.");
    } catch (error: any) {
      return rejectWithValue(error.message || "Failed to delete intent.");
    }
  }
);

// Complete Intent
export const completeIntentThunk = createAsyncThunk(
  "intents/completeIntentThunk",
  async (id: string, { getState, rejectWithValue }) => {
    try {
      const state = getState() as RootState;
      const currentUserId = state.auth.user?.id;
      const response = await intentService.complete(id);
      if (response.success && response.intent) {
        return mapFromBackend(response.intent, currentUserId);
      }
      return rejectWithValue("Failed to mark intent completed.");
    } catch (error: any) {
      return rejectWithValue(error.message || "Failed to mark intent completed.");
    }
  }
);

const intentSlice = createSlice({
  name: "intents",
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      // fetchNearbyIntents
      .addCase(fetchNearbyIntents.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchNearbyIntents.fulfilled, (state, action) => {
        state.loading = false;
        state.intents = action.payload;
      })
      .addCase(fetchNearbyIntents.rejected, (state, action) => {
        state.loading = false;
        state.error = (action.payload as string) || "Failed to load intents.";
      })
      // fetchMyIntents
      .addCase(fetchMyIntents.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchMyIntents.fulfilled, (state, action) => {
        state.loading = false;
        state.intents = action.payload;
      })
      .addCase(fetchMyIntents.rejected, (state, action) => {
        state.loading = false;
        state.error = (action.payload as string) || "Failed to load your intents.";
      })
      // createIntentThunk
      .addCase(createIntentThunk.fulfilled, (state, action) => {
        state.intents.unshift(action.payload);
      })
      // editIntentThunk
      .addCase(editIntentThunk.fulfilled, (state, action) => {
        const idx = state.intents.findIndex((item) => item.id === action.payload.id);
        if (idx !== -1) {
          state.intents[idx] = action.payload;
        }
      })
      // deleteIntentThunk
      .addCase(deleteIntentThunk.fulfilled, (state, action) => {
        state.intents = state.intents.filter((item) => item.id !== action.payload);
      })
      // completeIntentThunk
      .addCase(completeIntentThunk.fulfilled, (state, action) => {
        const idx = state.intents.findIndex((item) => item.id === action.payload.id);
        if (idx !== -1) {
          state.intents[idx] = action.payload;
        }
      });
  },
});

export default intentSlice.reducer;
