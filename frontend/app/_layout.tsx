import { StatusBar } from "expo-status-bar";
import { useEffect } from "react";
import "react-native-reanimated";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { Provider } from "react-redux";

import { useAppDispatch, useAppSelector } from "@/redux/hooks";
import { restoreAuth } from "@/redux/slices/authSlice";
import { restoreOnboarding } from "@/redux/slices/onboardingSlice";
import type { RootState } from "@/redux/store";
import { store } from "@/redux/store";
import Navigation from "./navigation";

function RootNavigator() {
  const dispatch = useAppDispatch();
  const initialized = useAppSelector(
    (state: RootState) => state.auth.initialized,
  );

  useEffect(() => {
    // Restore auth and onboarding states on app launch
    dispatch(restoreAuth());
    dispatch(restoreOnboarding());
  }, [dispatch]);

  // Show nothing while checking auth status
  if (!initialized) {
    return null;
  }

  return <Navigation />;
}

export default function RootLayout() {
  return (
    <Provider store={store}>
      <SafeAreaProvider>
        <RootNavigator />
        <StatusBar style="auto" />
      </SafeAreaProvider>
    </Provider>
  );
}
