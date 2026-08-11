import Button from "@/components/ui/Button";
import Input from "@/components/ui/Input";
import { useAppDispatch, useAppSelector } from "@/redux/hooks";
import { loginUser } from "@/redux/slices/authSlice";
import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import React, { useEffect, useMemo, useState } from "react";
import {
  Keyboard,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import type { RootStackParamList } from "../navigation";

type Props = NativeStackScreenProps<RootStackParamList, "Login">;

const MOCK_USER = {
  id: "123",
  name: "Test User",
  email: "test@gmail.com",
};

const MOCK_TOKEN = "mock_token_123";

export default function LoginScreen({ navigation }: Props) {
  const dispatch = useAppDispatch();
  const { loading, isAuthenticated, error, user } = useAppSelector(
    (state) => state.auth,
  );
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    if (isAuthenticated) {
      navigation.replace(user?.onboarding_completed ? "Home" : "Onboarding");
    }
  }, [isAuthenticated, user, navigation]);

  const emailError = useMemo(() => {
    if (!submitted) return "";
    if (!email.trim()) return "Email is required.";
    if (!email.includes("@")) return "Enter a valid email address.";
    return "";
  }, [email, submitted]);

  const passwordError = useMemo(() => {
    if (!submitted) return "";
    if (!password) return "Password is required.";
    if (password.length < 6) return "Password must be at least 6 characters.";
    return "";
  }, [password, submitted]);

  const formValid = !emailError && !passwordError;

  const handleLogin = () => {
    if (loading) return; // prevent duplicate submissions
    setSubmitted(true);

    if (!formValid) {
      return;
    }

    dispatch(loginUser({ email: email.trim(), password }));
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <KeyboardAvoidingView
        style={styles.container}
        behavior={Platform.OS === "ios" ? "padding" : "height"}
      >
        <Pressable
          style={{ flex: 1 }}
          onPress={Keyboard.dismiss}
          accessible={false}
        >
          <ScrollView
            contentContainerStyle={styles.content}
            keyboardShouldPersistTaps="always"
          >
            <Text style={styles.brand}>Welcome Back</Text>
            <Text style={styles.heading}>Login to continue</Text>
            <View style={styles.form}>
              <Input
                label="Email"
                value={email}
                onChangeText={setEmail}
                keyboardType="email-address"
                autoCapitalize="none"
                autoComplete="email"
                error={emailError}
                placeholder="name@example.com"
              />
              <Input
                label="Password"
                value={password}
                onChangeText={setPassword}
                secureTextEntry
                autoCapitalize="none"
                autoComplete="password"
                error={passwordError}
                placeholder="Enter your password"
              />
              {error ? (
                <Text style={{ color: "#dc2626", marginTop: 8 }}>{error}</Text>
              ) : null}
            </View>
            <Button
              label="Login"
              onPress={handleLogin}
              loading={loading}
              disabled={loading || !formValid}
            />
            <View style={{ marginTop: 12, alignItems: "center" }}>
              <TouchableOpacity
                onPress={() => navigation.navigate("ForgotPassword")}
              >
                <Text style={{ color: "#2563eb", fontWeight: "700" }}>
                  Forgot password?
                </Text>
              </TouchableOpacity>
            </View>
            <View style={styles.footer}>
              <Text style={styles.footerText}>Don’t have an account?</Text>
              <TouchableOpacity onPress={() => navigation.navigate("Signup")}>
                <Text style={styles.footerAction}>Sign up</Text>
              </TouchableOpacity>
            </View>
          </ScrollView>
        </Pressable>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: "#f8fafc",
  },
  container: {
    flex: 1,
  },
  content: {
    flexGrow: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 24,
    paddingVertical: 28,
  },
  brand: {
    fontSize: 14,
    fontWeight: "600",
    color: "#2563eb",
    textTransform: "uppercase",
    letterSpacing: 1.2,
    marginBottom: 12,
  },
  heading: {
    fontSize: 32,
    fontWeight: "800",
    color: "#111827",
    textAlign: "center",
    marginBottom: 28,
    maxWidth: 320,
  },
  form: {
    width: "100%",
    maxWidth: 480,
    marginBottom: 24,
  },
  footer: {
    marginTop: 20,
    flexDirection: "row",
    alignItems: "center",
  },
  footerText: {
    color: "#6b7280",
    fontSize: 15,
    marginRight: 8,
  },
  footerAction: {
    color: "#2563eb",
    fontSize: 15,
    fontWeight: "700",
  },
});
