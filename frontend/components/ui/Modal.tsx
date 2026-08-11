import { BorderRadius, Colors, Spacing, Typography } from "@/constants/design";
import React from "react";
import {
  Pressable,
  Modal as RNModal,
  StyleSheet,
  Text,
  View,
} from "react-native";

interface ModalProps {
  visible: boolean;
  title?: string;
  message?: string;
  children?: React.ReactNode;
  buttons?: Array<{
    label: string;
    onPress: () => void;
    type?: "primary" | "secondary" | "danger";
  }>;
  onClose?: () => void;
}

export default function Modal({
  visible,
  title,
  message,
  children,
  buttons = [],
  onClose,
}: ModalProps) {
  return (
    <RNModal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onClose}
    >
      <Pressable style={styles.backdrop} onPress={onClose}>
        <Pressable style={styles.centeredView}>
          <View style={styles.modalView}>
            {title && <Text style={styles.title}>{title}</Text>}
            {message && <Text style={styles.message}>{message}</Text>}
            {children}

            {buttons.length > 0 && (
              <View style={styles.buttonContainer}>
                {buttons.map((btn, idx) => (
                  <ModalButton
                    key={idx}
                    label={btn.label}
                    onPress={btn.onPress}
                    type={btn.type || "primary"}
                    isLast={idx === buttons.length - 1}
                  />
                ))}
              </View>
            )}
          </View>
        </Pressable>
      </Pressable>
    </RNModal>
  );
}

interface ModalButtonProps {
  label: string;
  onPress: () => void;
  type: "primary" | "secondary" | "danger";
  isLast: boolean;
}

function ModalButton({ label, onPress, type, isLast }: ModalButtonProps) {
  const bgColor =
    type === "primary"
      ? Colors.primary
      : type === "danger"
        ? Colors.error
        : Colors.gray[100];
  const textColor =
    type === "primary" || type === "danger" ? Colors.white : Colors.text;

  return (
    <Pressable
      style={[
        styles.button,
        { backgroundColor: bgColor },
        !isLast && styles.buttonNotLast,
      ]}
      onPress={onPress}
    >
      <Text style={[styles.buttonText, { color: textColor }]}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: "rgba(0, 0, 0, 0.5)",
    justifyContent: "center",
    alignItems: "center",
  },
  centeredView: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    width: "100%",
  },
  modalView: {
    backgroundColor: Colors.white,
    borderRadius: BorderRadius.xl,
    padding: Spacing.xl,
    width: "85%",
    maxWidth: 400,
    elevation: 5,
    shadowColor: Colors.shadowHeavy,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 1,
    shadowRadius: 8,
  },
  title: {
    ...Typography.h4,
    color: Colors.text,
    marginBottom: Spacing.sm,
  },
  message: {
    ...Typography.body,
    color: Colors.textSecondary,
    marginBottom: Spacing.lg,
  },
  buttonContainer: {
    marginTop: Spacing.lg,
    gap: Spacing.sm,
  },
  button: {
    borderRadius: BorderRadius.md,
    paddingVertical: Spacing.md,
    alignItems: "center",
    minHeight: 44,
    justifyContent: "center",
  },
  buttonNotLast: {
    marginBottom: Spacing.sm,
  },
  buttonText: {
    ...Typography.label,
    fontWeight: "700",
  },
});
