import { createSlice, createAsyncThunk, PayloadAction } from "@reduxjs/toolkit";
import intentService from "../../services/intentService";

export interface ChatMessage {
  id: string;
  interest_request_id: string;
  sender_id: string;
  message: string;
  created_at: string;
  sender_name: string;
  sender_profile_picture?: string | null;
}

export interface ChatState {
  messages: ChatMessage[];
  loading: boolean;
  sending: boolean;
  error: string | null;
}

const initialState: ChatState = {
  messages: [],
  loading: false,
  sending: false,
  error: null,
};

// Fetch message logs
export const fetchMessagesThunk = createAsyncThunk(
  "chat/fetchMessagesThunk",
  async (requestId: string, { rejectWithValue }) => {
    try {
      const response = await intentService.getChatMessages(requestId);
      if (response.success) {
        return response.messages;
      }
      return rejectWithValue("Failed to fetch messages.");
    } catch (error: any) {
      return rejectWithValue(error.message || "Failed to fetch messages.");
    }
  }
);

// Send message bubble
export const sendMessageThunk = createAsyncThunk(
  "chat/sendMessageThunk",
  async (
    { requestId, message }: { requestId: string; message: string },
    { rejectWithValue }
  ) => {
    try {
      const response = await intentService.sendChatMessage(requestId, message);
      if (response.success) {
        return response.message; // returns the created message
      }
      return rejectWithValue("Failed to send message.");
    } catch (error: any) {
      return rejectWithValue(error.message || "Failed to send message.");
    }
  }
);

const chatSlice = createSlice({
  name: "chat",
  initialState,
  reducers: {
    addLiveMessage: (state, action: PayloadAction<ChatMessage>) => {
      // Prevent duplicates
      if (!state.messages.some((m) => m.id === action.payload.id)) {
        state.messages.push(action.payload);
      }
    },
    addOptimisticMessage: (state, action: PayloadAction<ChatMessage>) => {
      state.messages.push(action.payload);
    },
    clearMessages: (state) => {
      state.messages = [];
    }
  },
  extraReducers: (builder) => {
    builder
      // fetchMessagesThunk
      .addCase(fetchMessagesThunk.pending, (state) => {
        if (state.messages.length === 0) {
          state.loading = true;
        }
        state.error = null;
      })
      .addCase(fetchMessagesThunk.fulfilled, (state, action) => {
        state.loading = false;
        // Merge messages to avoid duplicate flicker and maintain references
        const newMessages = action.payload;
        if (state.messages.length === 0) {
          state.messages = newMessages;
        } else {
          // Replace temp messages or append only new messages
          newMessages.forEach((newMsg: ChatMessage) => {
            const tempIndex = state.messages.findIndex(
              (m) => m.id.startsWith("temp_") && m.message === newMsg.message
            );
            const existsIndex = state.messages.findIndex((m) => m.id === newMsg.id);
            if (tempIndex !== -1) {
              state.messages[tempIndex] = newMsg;
            } else if (existsIndex !== -1) {
              state.messages[existsIndex] = newMsg;
            } else {
              state.messages.push(newMsg);
            }
          });
          // Remove expired temporary messages if they failed
          state.messages = state.messages.filter(
            (m) => !m.id.startsWith("temp_") || Date.now() - parseInt(m.id.split("_")[1], 10) < 10000
          );
        }
      })
      .addCase(fetchMessagesThunk.rejected, (state, action) => {
        state.loading = false;
        state.error = (action.payload as string) || "Failed to load chat.";
      })
      // sendMessageThunk
      .addCase(sendMessageThunk.pending, (state) => {
        state.sending = true;
      })
      .addCase(sendMessageThunk.fulfilled, (state, action) => {
        state.sending = false;
        const tempIndex = state.messages.findIndex(
          (m) => m.id.startsWith("temp_") && m.message === action.payload.message
        );
        if (tempIndex !== -1) {
          state.messages[tempIndex] = action.payload;
        } else if (!state.messages.some((m) => m.id === action.payload.id)) {
          state.messages.push(action.payload);
        }
      })
      .addCase(sendMessageThunk.rejected, (state) => {
        state.sending = false;
      });
  },
});

export const { addLiveMessage, addOptimisticMessage, clearMessages } = chatSlice.actions;
export default chatSlice.reducer;
