import { configureStore, combineReducers } from "@reduxjs/toolkit";
import authReducer from "./slices/authSlice";
import onboardingReducer from "./slices/onboardingSlice";
import intentReducer from "./slices/intentSlice";
import interestReducer from "./slices/interestSlice";
import notificationReducer from "./slices/notificationSlice";
import chatReducer from "./slices/chatSlice";

const appReducer = combineReducers({
  auth: authReducer,
  onboarding: onboardingReducer,
  intents: intentReducer,
  interests: interestReducer,
  notifications: notificationReducer,
  chat: chatReducer,
});

const rootReducer = (state: any, action: any) => {
  if (action.type === "auth/logout") {
    // Reset all state to initial values
    state = undefined;
  }
  return appReducer(state, action);
};

export const store = configureStore({
  reducer: rootReducer,
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
export default store;
