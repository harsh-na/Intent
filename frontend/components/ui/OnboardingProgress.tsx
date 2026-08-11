import React from "react";
import { StyleSheet, Text, View } from "react-native";

type Props = {
  step: number;
  totalSteps: number;
};

export default function OnboardingProgress({ step, totalSteps }: Props) {
  return (
    <View style={styles.container}>
      <Text style={styles.label}>
        Step {step} of {totalSteps}
      </Text>
      <View style={styles.barBackground}>
        <View
          style={[styles.barFill, { width: `${(step / totalSteps) * 100}%` }]}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    width: "100%",
    marginBottom: 24,
  },
  label: {
    fontSize: 14,
    color: "#4b5563",
    marginBottom: 8,
  },
  barBackground: {
    height: 8,
    borderRadius: 999,
    backgroundColor: "#e5e7eb",
    overflow: "hidden",
  },
  barFill: {
    height: "100%",
    backgroundColor: "#2563eb",
  },
});
