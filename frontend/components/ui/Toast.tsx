import { BorderRadius, Colors, Spacing, Typography, Shadows } from "@/constants/design";
import React, { useEffect, useState } from "react";
import { Animated, Pressable, StyleSheet, Text, View } from "react-native";

export type ToastType = "success" | "error" | "info" | "warning";

export interface ToastMessage {
  id: string;
  message: string;
  type: ToastType;
  duration?: number;
}

interface ToastProps {
  messages: ToastMessage[];
  onDismiss: (id: string) => void;
}

export default function Toast({ messages, onDismiss }: ToastProps) {
  if (messages.length === 0) return null;

  return (
    <View style={styles.container}>
      {messages.map((msg) => (
        <ToastItem
          key={msg.id}
          message={msg}
          onDismiss={() => onDismiss(msg.id)}
          duration={msg.duration || 3000}
        />
      ))}
    </View>
  );
}

interface ToastItemProps {
  message: ToastMessage;
  onDismiss: () => void;
  duration: number;
}

function ToastItem({ message, onDismiss, duration }: ToastItemProps) {
  const [fadeAnim] = useState(new Animated.Value(0));

  useEffect(() => {
    // Fade in
    Animated.timing(fadeAnim, {
      toValue: 1,
      duration: 300,
      useNativeDriver: true,
    }).start();

    // Auto dismiss
    const timer = setTimeout(() => {
      Animated.timing(fadeAnim, {
        toValue: 0,
        duration: 300,
        useNativeDriver: true,
      }).start(() => onDismiss());
    }, duration);

    return () => clearTimeout(timer);
  }, [fadeAnim, duration, onDismiss]);

  const bgColor = getToastColor(message.type).bg;
  const textColor = getToastColor(message.type).text;
  const borderColor = getToastColor(message.type).border;

  return (
    <Animated.View style={[styles.toastWrapper, { opacity: fadeAnim }]}>
      <View
        style={[
          styles.toast,
          {
            backgroundColor: bgColor,
            borderLeftColor: borderColor,
          },
        ]}
      >
        <Text style={[styles.message, { color: textColor }]}>
          {message.message}
        </Text>
        <Pressable onPress={onDismiss} style={styles.closeButton}>
          <Text style={[styles.closeText, { color: textColor }]}>✕</Text>
        </Pressable>
      </View>
    </Animated.View>
  );
}

function getToastColor(type: ToastType): {
  bg: string;
  text: string;
  border: string;
} {
  switch (type) {
    case "success":
      return {
        bg: Colors.successLight,
        text: "#065f46",
        border: Colors.success,
      };
    case "error":
      return {
        bg: Colors.errorLight,
        text: "#7f1d1d",
        border: Colors.error,
      };
    case "warning":
      return {
        bg: Colors.warningLight,
        text: "#92400e",
        border: Colors.warning,
      };
    case "info":
    default:
      return {
        bg: Colors.infoLight,
        text: "#1e40af",
        border: Colors.info,
      };
  }
}

const styles = StyleSheet.create({
  container: {
    position: "absolute",
    bottom: Spacing.xl,
    right: Spacing.lg,
    left: Spacing.lg,
    zIndex: 9999,
  },
  toastWrapper: {
    marginBottom: Spacing.md,
  },
  toast: {
    borderLeftWidth: 4,
    borderRadius: BorderRadius.md,
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.md,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    ...Shadows.md,
  },
  message: {
    flex: 1,
    ...Typography.body,
    fontWeight: "500",
  },
  closeButton: {
    marginLeft: Spacing.md,
    padding: Spacing.sm,
  },
  closeText: {
    fontSize: 18,
    fontWeight: "700",
  },
});
