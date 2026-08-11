import Button from "@/components/ui/Button";
import Input from "@/components/ui/Input";
import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import React, { useState } from "react";
import { Alert, ScrollView, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import type { RootStackParamList } from "../navigation";

type Props = NativeStackScreenProps<RootStackParamList, "ForgotPassword">;

export default function ForgotPasswordScreen({ navigation }: Props) {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSend = async () => {
    if (loading) return;
    if (!email.trim() || !email.includes("@")) {
      Alert.alert("Invalid email", "Please enter a valid email address.");
      return;
    }

    setLoading(true);
    // simulate network
    setTimeout(() => {
      setLoading(false);
      Alert.alert(
        "Reset link sent",
        "If an account exists for that email, you will receive reset instructions.",
      );
      navigation.replace("Login");
    }, 900);
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
      >
        <Text style={styles.heading}>Forgot password</Text>
        <Text style={styles.sub}>
          Enter your email and we'll send reset instructions.
        </Text>
        <View style={styles.form}>
          <Input
            label="Email"
            value={email}
            onChangeText={setEmail}
            keyboardType="email-address"
            autoCapitalize="none"
            placeholder="name@example.com"
          />
        </View>
        <Button
          label="Send reset link"
          onPress={handleSend}
          loading={loading}
          disabled={loading}
        />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: "#f8fafc" },
  content: { flexGrow: 1, justifyContent: "center", padding: 24 },
  heading: { fontSize: 28, fontWeight: "800", marginBottom: 8 },
  sub: { color: "#6b7280", marginBottom: 16 },
  form: { marginBottom: 20 },
});
