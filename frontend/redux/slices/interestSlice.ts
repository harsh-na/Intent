import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import intentService from "../../services/intentService";

export interface InterestRequest {
  id: string;
  intent_id: string;
  sender_id: string;
  receiver_id: string;
  status: "PENDING" | "ACCEPTED" | "REJECTED";
  created_at: string;
  
  // Joined fields
  intent_title: string;
  intent_category: string;
  intent_location: string;
  
  // User profile join (might be anonymized depending on accept status)
  user_id: string;
  name: string;
  profile_picture?: string | null;
  age?: number | null;
  gender?: string | null;
  locality?: string;
  bio?: string | null;
  interests?: string[];
}

export interface InterestState {
  receivedRequests: InterestRequest[];
  sentRequests: InterestRequest[];
  loading: boolean;
  error: string | null;
}

const initialState: InterestState = {
  receivedRequests: [],
  sentRequests: [],
  loading: false,
  error: null,
};

// Express Interest Thunk
export const expressInterestThunk = createAsyncThunk(
  "interests/expressInterestThunk",
  async (intentId: string, { rejectWithValue }) => {
    try {
      const response = await intentService.expressInterest(intentId);
      if (response.success) {
        return response.request;
      }
      return rejectWithValue("Failed to express interest.");
    } catch (error: any) {
      return rejectWithValue(error.message || "Failed to express interest.");
    }
  }
);

// Fetch Received Interest Requests
export const fetchReceivedInterests = createAsyncThunk(
  "interests/fetchReceivedInterests",
  async (_, { rejectWithValue }) => {
    try {
      const response = await intentService.getReceivedInterests();
      if (response.success) {
        return response.requests;
      }
      return rejectWithValue("Failed to load received requests.");
    } catch (error: any) {
      return rejectWithValue(error.message || "Failed to load received requests.");
    }
  }
);

// Fetch Sent Interest Requests
export const fetchSentInterests = createAsyncThunk(
  "interests/fetchSentInterests",
  async (_, { rejectWithValue }) => {
    try {
      const response = await intentService.getSentInterests();
      if (response.success) {
        return response.requests;
      }
      return rejectWithValue("Failed to load sent requests.");
    } catch (error: any) {
      return rejectWithValue(error.message || "Failed to load sent requests.");
    }
  }
);

// Accept Request Thunk
export const acceptRequestThunk = createAsyncThunk(
  "interests/acceptRequestThunk",
  async (requestId: string, { rejectWithValue }) => {
    try {
      const response = await intentService.acceptInterest(requestId);
      if (response.success) {
        return response.request;
      }
      return rejectWithValue("Failed to accept request.");
    } catch (error: any) {
      return rejectWithValue(error.message || "Failed to accept request.");
    }
  }
);

// Reject Request Thunk
export const rejectRequestThunk = createAsyncThunk(
  "interests/rejectRequestThunk",
  async (requestId: string, { rejectWithValue }) => {
    try {
      const response = await intentService.rejectInterest(requestId);
      if (response.success) {
        return response.request;
      }
      return rejectWithValue("Failed to reject request.");
    } catch (error: any) {
      return rejectWithValue(error.message || "Failed to reject request.");
    }
  }
);

const interestSlice = createSlice({
  name: "interests",
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      // fetchReceived
      .addCase(fetchReceivedInterests.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchReceivedInterests.fulfilled, (state, action) => {
        state.loading = false;
        state.receivedRequests = action.payload;
      })
      .addCase(fetchReceivedInterests.rejected, (state, action) => {
        state.loading = false;
        state.error = (action.payload as string) || "Failed to load requests.";
      })
      // fetchSent
      .addCase(fetchSentInterests.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchSentInterests.fulfilled, (state, action) => {
        state.loading = false;
        state.sentRequests = action.payload;
      })
      .addCase(fetchSentInterests.rejected, (state, action) => {
        state.loading = false;
        state.error = (action.payload as string) || "Failed to load requests.";
      })
      // acceptRequest
      .addCase(acceptRequestThunk.fulfilled, (state, action) => {
        const req = state.receivedRequests.find((r) => r.id === action.payload.id);
        if (req) {
          req.status = "ACCEPTED";
        }
      })
      // rejectRequest
      .addCase(rejectRequestThunk.fulfilled, (state, action) => {
        const req = state.receivedRequests.find((r) => r.id === action.payload.id);
        if (req) {
          req.status = "REJECTED";
        }
      });
  },
});

export default interestSlice.reducer;
