import React from "react";
import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  Text,
  ViewStyle,
} from "react-native";

type ButtonProps = {
  label: string;
  onPress: () => void;
  disabled?: boolean;
  loading?: boolean;
  style?: ViewStyle | ViewStyle[];
};

export default function Button({
  label,
  onPress,
  disabled,
  loading,
  style,
}: ButtonProps) {
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled || loading}
      style={({ pressed }) => [
        styles.button,
        disabled || loading ? styles.buttonDisabled : styles.buttonActive,
        pressed && !disabled && !loading ? styles.buttonPressed : undefined,
        style,
      ]}
    >
      {loading ? (
        <ActivityIndicator color="#fff" />
      ) : (
        <Text style={styles.label}>{label}</Text>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    height: 52,
    borderRadius: 14,
    justifyContent: "center",
    alignItems: "center",
    width: "100%",
  },
  buttonActive: {
    backgroundColor: "#2563eb",
  },
  buttonDisabled: {
    backgroundColor: "#93c5fd",
  },
  buttonPressed: {
    opacity: 0.85,
  },
  label: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "700",
  },
});
