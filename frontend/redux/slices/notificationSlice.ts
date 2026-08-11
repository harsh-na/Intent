import { createSlice, createAsyncThunk, PayloadAction } from "@reduxjs/toolkit";
import notificationService, { NotificationItem } from "../../services/notificationService";

export interface NotificationState {
  notifications: NotificationItem[];
  loading: boolean;
  error: string | null;
}

const initialState: NotificationState = {
  notifications: [],
  loading: false,
  error: null,
};

// Fetch Notifications Thunk
export const fetchNotifications = createAsyncThunk(
  "notifications/fetchNotifications",
  async (_, { rejectWithValue }) => {
    try {
      const response = await notificationService.getNotifications();
      if (response.success) {
        return response.notifications;
      }
      return rejectWithValue("Failed to load notifications.");
    } catch (error: any) {
      return rejectWithValue(error.message || "Failed to load notifications.");
    }
  }
);

// Mark Notification Read Thunk
export const markNotificationRead = createAsyncThunk(
  "notifications/markNotificationRead",
  async (id: string, { rejectWithValue }) => {
    try {
      const response = await notificationService.markAsRead(id);
      if (response.success) {
        return id;
      }
      return rejectWithValue("Failed to mark read.");
    } catch (error: any) {
      return rejectWithValue(error.message || "Failed to mark read.");
    }
  }
);

// Mark All Notifications Read Thunk
export const markAllNotificationsRead = createAsyncThunk(
  "notifications/markAllNotificationsRead",
  async (_, { rejectWithValue }) => {
    try {
      const response = await notificationService.markAllAsRead();
      if (response.success) {
        return response.notifications;
      }
      return rejectWithValue("Failed to mark all read.");
    } catch (error: any) {
      return rejectWithValue(error.message || "Failed to mark all read.");
    }
  }
);

const notificationSlice = createSlice({
  name: "notifications",
  initialState,
  reducers: {
    addLocalNotification: (state, action: PayloadAction<NotificationItem>) => {
      state.notifications.unshift(action.payload);
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchNotifications.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchNotifications.fulfilled, (state, action) => {
        state.loading = false;
        state.notifications = action.payload;
      })
      .addCase(fetchNotifications.rejected, (state, action) => {
        state.loading = false;
        state.error = (action.payload as string) || "Failed to load notifications.";
      })
      .addCase(markNotificationRead.fulfilled, (state, action) => {
        const item = state.notifications.find((n) => n.id === action.payload);
        if (item) {
          item.is_read = true;
        }
      })
      .addCase(markAllNotificationsRead.fulfilled, (state) => {
        state.notifications.forEach((n) => {
          n.is_read = true;
        });
      });
  },
});

export const { addLocalNotification } = notificationSlice.actions;
export default notificationSlice.reducer;
