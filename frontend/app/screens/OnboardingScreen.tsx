import Button from "@/components/ui/Button";
import ChoiceChip from "@/components/ui/ChoiceChip";
import Input from "@/components/ui/Input";
import OnboardingProgress from "@/components/ui/OnboardingProgress";
import Toast, { ToastMessage, ToastType } from "@/components/ui/Toast";
import { useAppDispatch, useAppSelector } from "@/redux/hooks";
import { logout, updateProfile } from "@/redux/slices/authSlice";
import {
  addInterest,
  completeOnboarding,
  removeInterest,
  setStep,
  updateField,
} from "@/redux/slices/onboardingSlice";
import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import * as ImagePicker from "expo-image-picker";
import React, { useMemo, useState } from "react";
import {
  Alert,
  Image,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import type { RootStackParamList } from "../navigation";
import { Colors, Spacing, Typography, BorderRadius } from "@/constants/design";

type Props = NativeStackScreenProps<RootStackParamList, "Onboarding">;

const genderOptions = ["Male", "Female", "Non-binary", "Prefer not to say"];
const dietOptions = ["Vegetarian", "Vegan", "Pescatarian", "Omnivore"];
const smokingOptions = ["No", "Occasionally", "Yes"];
const drinkingOptions = ["No", "Socially", "Yes"];

export default function OnboardingScreen({ navigation }: Props) {
  const dispatch = useAppDispatch();
  const onboarding = useAppSelector((state) => state.onboarding);
  
  const [interestInput, setInterestInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [toastMessages, setToastMessages] = useState<ToastMessage[]>([]);
  const [hasSubmittedStep, setHasSubmittedStep] = useState<Record<number, boolean>>({});

  const showToast = (message: string, type: ToastType = "success") => {
    const id = Date.now().toString();
    setToastMessages((prev) => [...prev, { id, message, type }]);
  };

  const handleDismissToast = (id: string) => {
    setToastMessages((prev) => prev.filter((msg) => msg.id !== id));
  };

  const stepLabel = useMemo(() => {
    switch (onboarding.currentStep) {
      case 1:
        return "Basic details";
      case 2:
        return "Preferences";
      default:
        return "About you";
    }
  }, [onboarding.currentStep]);

  // Validation
  const validationErrors = useMemo(() => {
    const errors: Record<string, string> = {};

    if (onboarding.currentStep === 1) {
      if (!onboarding.age.trim()) {
        errors.age = "Age is required.";
      } else {
        const ageNum = parseInt(onboarding.age, 10);
        if (isNaN(ageNum) || ageNum <= 0 || ageNum > 120) {
          errors.age = "Please enter a valid age (1-120).";
        }
      }
      if (!onboarding.gender) {
        errors.gender = "Please select a gender.";
      }
    }

    if (onboarding.currentStep === 2) {
      if (!onboarding.dietaryPreference) {
        errors.dietaryPreference = "Dietary preference is required.";
      }
      if (!onboarding.smokingPreference) {
        errors.smokingPreference = "Smoking preference is required.";
      }
      if (!onboarding.drinkingPreference) {
        errors.drinkingPreference = "Drinking preference is required.";
      }
      if (!onboarding.locality.trim()) {
        errors.locality = "Locality is required.";
      }
    }

    if (onboarding.currentStep === 3) {
      if (!onboarding.bio.trim()) {
        errors.bio = "Bio is required.";
      } else if (onboarding.bio.trim().length < 10) {
        errors.bio = "Bio must be at least 10 characters.";
      }
      if (onboarding.interests.length === 0) {
        errors.interests = "Please add at least one interest.";
      }
    }

    return errors;
  }, [onboarding, onboarding.currentStep]);

  const isStepValid = useMemo(() => {
    return Object.keys(validationErrors).length === 0;
  }, [validationErrors]);

  const handleNext = () => {
    setHasSubmittedStep((prev) => ({ ...prev, [onboarding.currentStep]: true }));

    if (!isStepValid) {
      showToast("Please fix the validation errors before proceeding.", "error");
      return;
    }

    if (onboarding.currentStep < 3) {
      dispatch(setStep(onboarding.currentStep + 1));
      return;
    }

    // On completion
    setLoading(true);
    const profilePayload = {
      profile_picture: onboarding.profilePicture || null,
      age: parseInt(onboarding.age, 10),
      gender: onboarding.gender,
      dietary_preference: onboarding.dietaryPreference || null,
      smoking_preference: onboarding.smokingPreference || null,
      drinking_preference: onboarding.drinkingPreference || null,
      locality: onboarding.locality,
      bio: onboarding.bio || null,
      interests: onboarding.interests,
      onboarding_completed: true,
    };

    dispatch(updateProfile(profilePayload))
      .unwrap()
      .then(() => {
        showToast("Profile created successfully.", "success");
        dispatch(completeOnboarding());
        setTimeout(() => {
          setLoading(false);
          navigation.replace("Home");
        }, 1500);
      })
      .catch((err) => {
        setLoading(false);
        showToast(err || "Failed to save profile details.", "error");
      });
  };

  const handleBack = () => {
    if (onboarding.currentStep > 1) {
      dispatch(setStep(onboarding.currentStep - 1));
    }
  };

  const handlePickImage = async () => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== "granted") {
      Alert.alert(
        "Permission required",
        "Allow photo access to choose a profile picture.",
      );
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ["images"] as any,
      allowsEditing: true,
      quality: 0.7,
      aspect: [1, 1],
    });

    if (!result.canceled && result.assets.length > 0) {
      dispatch(
        updateField({ field: "profilePicture", value: result.assets[0].uri }),
      );
    }
  };

  const handleAddInterest = () => {
    if (!interestInput.trim()) return;
    dispatch(addInterest(interestInput));
    setInterestInput("");
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <KeyboardAvoidingView
        style={styles.keyboardAvoidingView}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        <View style={styles.headerRow}>
          <Text style={styles.appTitle}>Intent54</Text>
          <TouchableOpacity
            onPress={() => {
              dispatch(logout());
            }}
            style={styles.logoutButton}
          >
            <Text style={styles.logoutText}>Logout</Text>
          </TouchableOpacity>
        </View>

        <ScrollView
          style={styles.scrollView}
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
        >
          <Text style={styles.header}>Create your profile</Text>
          <Text style={styles.subheader}>{stepLabel}</Text>
          <OnboardingProgress step={onboarding.currentStep} totalSteps={3} />

          {/* STEP 1: Basic Details */}
          {onboarding.currentStep === 1 && (
            <View style={styles.stepSection}>
              <View style={styles.avatarPickerContainer}>
                <TouchableOpacity
                  style={styles.avatarPicker}
                  onPress={handlePickImage}
                >
                  {onboarding.profilePicture ? (
                    <Image
                      source={{ uri: onboarding.profilePicture }}
                      style={styles.avatar}
                    />
                  ) : (
                    <View style={styles.avatarPlaceholder}>
                      <Text style={styles.avatarLabel}>Add Photo</Text>
                    </View>
                  )}
                </TouchableOpacity>
              </View>

              <Input
                label="Age"
                placeholder="Enter your age"
                keyboardType="numeric"
                value={onboarding.age}
                onChangeText={(value) =>
                  dispatch(updateField({ field: "age", value }))
                }
                error={hasSubmittedStep[1] ? validationErrors.age : undefined}
              />

              <View style={styles.fieldContainer}>
                <Text style={styles.fieldLabel}>Gender</Text>
                <View style={styles.chipWrap}>
                  {genderOptions.map((option) => (
                    <ChoiceChip
                      key={option}
                      label={option}
                      selected={onboarding.gender === option}
                      onPress={() =>
                        dispatch(updateField({ field: "gender", value: option }))
                      }
                    />
                  ))}
                </View>
                {hasSubmittedStep[1] && validationErrors.gender && (
                  <Text style={styles.fieldError}>{validationErrors.gender}</Text>
                )}
              </View>
            </View>
          )}

          {/* STEP 2: Preferences */}
          {onboarding.currentStep === 2 && (
            <View style={styles.stepSection}>
              <View style={styles.fieldContainer}>
                <Text style={styles.fieldLabel}>Dietary preference</Text>
                <View style={styles.chipWrap}>
                  {dietOptions.map((option) => (
                    <ChoiceChip
                      key={option}
                      label={option}
                      selected={onboarding.dietaryPreference === option}
                      onPress={() =>
                        dispatch(
                          updateField({
                            field: "dietaryPreference",
                            value: option,
                          }),
                        )
                      }
                    />
                  ))}
                </View>
                {hasSubmittedStep[2] && validationErrors.dietaryPreference && (
                  <Text style={styles.fieldError}>
                    {validationErrors.dietaryPreference}
                  </Text>
                )}
              </View>

              <View style={styles.fieldContainer}>
                <Text style={styles.fieldLabel}>Smoking Preference</Text>
                <View style={styles.chipWrap}>
                  {smokingOptions.map((option) => (
                    <ChoiceChip
                      key={option}
                      label={option}
                      selected={onboarding.smokingPreference === option}
                      onPress={() =>
                        dispatch(
                          updateField({
                            field: "smokingPreference",
                            value: option,
                          }),
                        )
                      }
                    />
                  ))}
                </View>
                {hasSubmittedStep[2] && validationErrors.smokingPreference && (
                  <Text style={styles.fieldError}>
                    {validationErrors.smokingPreference}
                  </Text>
                )}
              </View>

              <View style={styles.fieldContainer}>
                <Text style={styles.fieldLabel}>Drinking Preference</Text>
                <View style={styles.chipWrap}>
                  {drinkingOptions.map((option) => (
                    <ChoiceChip
                      key={option}
                      label={option}
                      selected={onboarding.drinkingPreference === option}
                      onPress={() =>
                        dispatch(
                          updateField({
                            field: "drinkingPreference",
                            value: option,
                          }),
                        )
                      }
                    />
                  ))}
                </View>
                {hasSubmittedStep[2] && validationErrors.drinkingPreference && (
                  <Text style={styles.fieldError}>
                    {validationErrors.drinkingPreference}
                  </Text>
                )}
              </View>

              <Input
                label="Locality"
                placeholder="e.g. Indiranagar, Bangalore"
                value={onboarding.locality}
                onChangeText={(value) =>
                  dispatch(updateField({ field: "locality", value }))
                }
                error={hasSubmittedStep[2] ? validationErrors.locality : undefined}
              />
            </View>
          )}

          {/* STEP 3: About You */}
          {onboarding.currentStep === 3 && (
            <View style={styles.stepSection}>
              <Input
                label="Bio"
                placeholder="Tell others a bit about yourself..."
                value={onboarding.bio}
                onChangeText={(value) =>
                  dispatch(updateField({ field: "bio", value }))
                }
                multiline
                numberOfLines={4}
                style={styles.textArea}
                error={hasSubmittedStep[3] ? validationErrors.bio : undefined}
              />

              <View style={styles.fieldContainer}>
                <Text style={styles.fieldLabel}>Interests</Text>
                <View style={styles.interestInputRow}>
                  <View style={{ flex: 1 }}>
                    <Input
                      label=""
                      placeholder="Add interest (e.g. Coding, Gym)"
                      value={interestInput}
                      onChangeText={setInterestInput}
                      style={styles.interestInput}
                    />
                  </View>
                  <TouchableOpacity
                    style={styles.addButton}
                    onPress={handleAddInterest}
                  >
                    <Text style={styles.addButtonLabel}>Add</Text>
                  </TouchableOpacity>
                </View>

                {hasSubmittedStep[3] && validationErrors.interests && (
                  <Text style={styles.fieldError}>{validationErrors.interests}</Text>
                )}

                <View style={styles.interestWrap}>
                  {onboarding.interests.map((interest) => (
                    <TouchableOpacity
                      key={interest}
                      style={styles.interestChip}
                      onPress={() => dispatch(removeInterest(interest))}
                    >
                      <Text style={styles.interestText}>{interest} ✕</Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </View>
            </View>
          )}
        </ScrollView>

        {/* STICKY FOOTER */}
        <View style={styles.stickyFooter}>
          <View style={styles.actions}>
            {onboarding.currentStep > 1 ? (
              <TouchableOpacity
                onPress={handleBack}
                style={styles.secondaryButton}
              >
                <Text style={styles.secondaryButtonText}>Back</Text>
              </TouchableOpacity>
            ) : (
              <View style={{ flex: 1 }} />
            )}
            
            <View style={{ flex: 1.5 }}>
              <Button
                label={onboarding.currentStep === 3 ? "Finish Profile" : "Continue"}
                onPress={handleNext}
                disabled={!isStepValid && hasSubmittedStep[onboarding.currentStep]}
                loading={loading}
              />
            </View>
          </View>
        </View>
      </KeyboardAvoidingView>

      <Toast messages={toastMessages} onDismiss={handleDismissToast} />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  keyboardAvoidingView: {
    flex: 1,
  },
  headerRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: Spacing.xxl,
    paddingVertical: Spacing.md,
    backgroundColor: Colors.surface,
    borderBottomWidth: 1,
    borderColor: Colors.gray[200],
  },
  appTitle: {
    ...Typography.label,
    fontSize: 18,
    color: Colors.primary,
  },
  logoutButton: {
    paddingVertical: Spacing.xs,
    paddingHorizontal: Spacing.sm,
  },
  logoutText: {
    color: Colors.error,
    fontWeight: "700",
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: Spacing.xxl,
    paddingTop: Spacing.xl,
    paddingBottom: 100, // offset for sticky footer
  },
  header: {
    ...Typography.h2,
    color: Colors.text,
    marginBottom: Spacing.xs,
  },
  subheader: {
    ...Typography.body,
    color: Colors.textSecondary,
    marginBottom: Spacing.xl,
  },
  stepSection: {
    marginTop: Spacing.md,
  },
  avatarPickerContainer: {
    alignItems: "center",
    marginBottom: Spacing.xl,
  },
  avatarPicker: {
    width: 110,
    height: 110,
    borderRadius: BorderRadius.full,
    borderWidth: 2,
    borderColor: Colors.primary,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: Colors.white,
    overflow: "hidden",
  },
  avatar: {
    width: "100%",
    height: "100%",
  },
  avatarPlaceholder: {
    alignItems: "center",
    justifyContent: "center",
  },
  avatarLabel: {
    color: Colors.primary,
    fontWeight: "600",
    fontSize: 14,
  },
  fieldContainer: {
    marginBottom: Spacing.xl,
  },
  fieldLabel: {
    ...Typography.label,
    color: Colors.text,
    marginBottom: Spacing.md,
  },
  fieldError: {
    color: Colors.error,
    fontSize: 12,
    marginTop: Spacing.xs,
  },
  chipWrap: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: Spacing.sm,
  },
  textArea: {
    height: 100,
    textAlignVertical: "top",
    paddingTop: Spacing.md,
  },
  interestInputRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.md,
  },
  interestInput: {
    marginBottom: 0,
  },
  addButton: {
    backgroundColor: Colors.primary,
    height: 52,
    borderRadius: BorderRadius.md,
    paddingHorizontal: Spacing.xl,
    alignItems: "center",
    justifyContent: "center",
    marginTop: 8, // offset to align with inputs
  },
  addButtonLabel: {
    color: Colors.white,
    fontWeight: "700",
  },
  interestWrap: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: Spacing.sm,
    marginTop: Spacing.md,
  },
  interestChip: {
    backgroundColor: Colors.primaryLight,
    borderRadius: BorderRadius.full,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
  },
  interestText: {
    color: Colors.primaryDark,
    fontSize: 13,
    fontWeight: "600",
  },
  stickyFooter: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: Colors.surface,
    borderTopWidth: 1,
    borderColor: Colors.gray[200],
    paddingHorizontal: Spacing.xxl,
    paddingVertical: Spacing.lg,
  },
  actions: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: Spacing.lg,
  },
  secondaryButton: {
    flex: 1,
    height: 52,
    borderRadius: BorderRadius.md,
    justifyContent: "center",
    alignItems: "center",
    borderWidth: 1.5,
    borderColor: Colors.gray[300],
    backgroundColor: Colors.white,
  },
  secondaryButtonText: {
    color: Colors.text,
    fontSize: 16,
    fontWeight: "700",
  },
});
