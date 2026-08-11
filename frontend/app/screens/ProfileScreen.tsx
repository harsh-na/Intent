import React, { useState } from "react";
import {
  Image,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
  Modal as RNModal,
  Platform,
  KeyboardAvoidingView,
  Alert,
  ActivityIndicator,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useAppDispatch, useAppSelector } from "@/redux/hooks";
import { logoutUser, updateProfile } from "@/redux/slices/authSlice";
import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import type { RootStackParamList } from "../navigation";
import { Colors, Spacing, Typography, BorderRadius, Shadows } from "@/constants/design";
import Input from "@/components/ui/Input";
import ChoiceChip from "@/components/ui/ChoiceChip";
import Button from "@/components/ui/Button";
import * as ImagePicker from "expo-image-picker";
import Toast, { ToastMessage, ToastType } from "@/components/ui/Toast";

type Props = NativeStackScreenProps<RootStackParamList, "Profile">;

const genderOptions = ["Male", "Female", "Non-binary", "Prefer not to say"];
const dietOptions = ["Vegetarian", "Vegan", "Pescatarian", "Omnivore"];
const smokingOptions = ["No", "Occasionally", "Yes"];
const drinkingOptions = ["No", "Socially", "Yes"];

export default function ProfileScreen({ navigation }: Props) {
  const dispatch = useAppDispatch();
  const { user, loading } = useAppSelector((state) => state.auth);

  const [editModalVisible, setEditModalVisible] = useState(false);
  const [toastMessages, setToastMessages] = useState<ToastMessage[]>([]);
  const [saving, setSaving] = useState(false);

  // Edit states
  const [editName, setEditName] = useState(user?.name || "");
  const [editLocality, setEditLocality] = useState(user?.locality || "");
  const [editAge, setEditAge] = useState(user?.age ? String(user.age) : "");
  const [editGender, setEditGender] = useState(user?.gender || "");
  const [editDietary, setEditDietary] = useState(user?.dietary_preference || "");
  const [editSmoking, setEditSmoking] = useState(user?.smoking_preference || "");
  const [editDrinking, setEditDrinking] = useState(user?.drinking_preference || "");
  const [editBio, setEditBio] = useState(user?.bio || "");
  const [editInterests, setEditInterests] = useState<string[]>(user?.interests || []);
  const [interestInput, setInterestInput] = useState("");
  const [editProfilePic, setEditProfilePic] = useState<string | null>(user?.profile_picture || null);

  const showToast = (message: string, type: ToastType = "success") => {
    const id = Date.now().toString();
    setToastMessages((prev) => [...prev, { id, message, type }]);
  };

  const handleDismissToast = (id: string) => {
    setToastMessages((prev) => prev.filter((msg) => msg.id !== id));
  };

  const handleOpenEdit = () => {
    setEditName(user?.name || "");
    setEditLocality(user?.locality || "");
    setEditAge(user?.age ? String(user.age) : "");
    setEditGender(user?.gender || "");
    setEditDietary(user?.dietary_preference || "");
    setEditSmoking(user?.smoking_preference || "");
    setEditDrinking(user?.drinking_preference || "");
    setEditBio(user?.bio || "");
    setEditInterests(user?.interests || []);
    setEditProfilePic(user?.profile_picture || null);
    setEditModalVisible(true);
  };

  const handlePickImage = async () => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== "granted") {
      Alert.alert("Permission required", "Allow photo access to change your profile picture.");
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ["images"] as any,
      allowsEditing: true,
      quality: 0.7,
      aspect: [1, 1],
    });

    if (!result.canceled && result.assets.length > 0) {
      setEditProfilePic(result.assets[0].uri);
    }
  };

  const handleAddInterest = () => {
    if (!interestInput.trim()) return;
    if (!editInterests.includes(interestInput.trim())) {
      setEditInterests((prev) => [...prev, interestInput.trim()]);
    }
    setInterestInput("");
  };

  const handleRemoveInterest = (interest: string) => {
    setEditInterests((prev) => prev.filter((i) => i !== interest));
  };

  const handleSaveChanges = () => {
    if (!editName.trim()) {
      showToast("Name is required.", "error");
      return;
    }
    const ageNum = parseInt(editAge, 10);
    if (!editAge.trim() || isNaN(ageNum) || ageNum <= 0 || ageNum > 120) {
      showToast("Please enter a valid age.", "error");
      return;
    }
    if (!editLocality.trim()) {
      showToast("Locality is required.", "error");
      return;
    }

    setSaving(true);
    dispatch(
      updateProfile({
        name: editName,
        profile_picture: editProfilePic,
        age: ageNum,
        gender: editGender,
        dietary_preference: editDietary,
        smoking_preference: editSmoking,
        drinking_preference: editDrinking,
        locality: editLocality,
        bio: editBio,
        interests: editInterests,
      })
    )
      .unwrap()
      .then(() => {
        setSaving(false);
        setEditModalVisible(false);
        showToast("Profile updated successfully.", "success");
      })
      .catch((err) => {
        setSaving(false);
        showToast(err || "Failed to update profile.", "error");
      });
  };

  const handleLogout = () => {
    Alert.alert("Confirm Logout", "Are you sure you want to log out?", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Logout",
        style: "destructive",
        onPress: () => {
          dispatch(logoutUser());
        },
      },
    ]);
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.headerBar}>
        <TouchableOpacity onPress={() => navigation.navigate("Home")} style={styles.backButton}>
          <Text style={styles.backButtonText}>← Home</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>My Profile</Text>
        <View style={{ width: 60 }} />
      </View>

      <ScrollView contentContainerStyle={styles.container} showsVerticalScrollIndicator={false}>
        {/* Profile Card Header */}
        <View style={styles.profileCard}>
          <Image
            source={
              user?.profile_picture
                ? { uri: user.profile_picture }
                : require("@/assets/images/react-logo.png")
            }
            style={styles.profilePic}
          />
          <Text style={styles.profileName}>{user?.name || "Anonymous User"}</Text>
          <Text style={styles.profileLocality}>📍 {user?.locality || "Not provided"}</Text>
        </View>

        {/* Details Section */}
        <View style={styles.detailsCard}>
          <Text style={styles.sectionTitle}>User Details</Text>

          <View style={styles.detailRow}>
            <Text style={styles.detailLabel}>Age</Text>
            <Text style={styles.detailValue}>{user?.age || "Not specified"}</Text>
          </View>
          <View style={styles.divider} />

          <View style={styles.detailRow}>
            <Text style={styles.detailLabel}>Gender</Text>
            <Text style={styles.detailValue}>{user?.gender || "Not specified"}</Text>
          </View>
          <View style={styles.divider} />

          <View style={styles.detailRow}>
            <Text style={styles.detailLabel}>Dietary Preference</Text>
            <Text style={styles.detailValue}>{user?.dietary_preference || "Not specified"}</Text>
          </View>
          <View style={styles.divider} />

          <View style={styles.detailRow}>
            <Text style={styles.detailLabel}>Smoking</Text>
            <Text style={styles.detailValue}>{user?.smoking_preference || "Not specified"}</Text>
          </View>
          <View style={styles.divider} />

          <View style={styles.detailRow}>
            <Text style={styles.detailLabel}>Drinking</Text>
            <Text style={styles.detailValue}>{user?.drinking_preference || "Not specified"}</Text>
          </View>
        </View>

        {/* Bio Card */}
        <View style={styles.detailsCard}>
          <Text style={styles.sectionTitle}>About Me</Text>
          <Text style={styles.bioText}>
            {user?.bio || "No bio added yet. Tell others about yourself!"}
          </Text>
        </View>

        {/* Interests Card */}
        <View style={styles.detailsCard}>
          <Text style={styles.sectionTitle}>Interests</Text>
          {user?.interests && user.interests.length > 0 ? (
            <View style={styles.interestWrap}>
              {user.interests.map((interest) => (
                <View key={interest} style={styles.interestBadge}>
                  <Text style={styles.interestText}>{interest}</Text>
                </View>
              ))}
            </View>
          ) : (
            <Text style={styles.emptyText}>No interests listed yet.</Text>
          )}
        </View>

        {/* Actions Button */}
        <View style={styles.actionRow}>
          <TouchableOpacity style={styles.editButton} onPress={handleOpenEdit}>
            <Text style={styles.editButtonText}>Edit Profile</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.logoutButton} onPress={handleLogout}>
            <Text style={styles.logoutButtonText}>Logout</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>

      {/* EDIT PROFILE MODAL */}
      <RNModal visible={editModalVisible} animationType="slide" transparent>
        <SafeAreaView style={styles.modalBackdrop}>
          <KeyboardAvoidingView
            behavior={Platform.OS === "ios" ? "padding" : undefined}
            style={styles.keyboardView}
          >
            <View style={styles.modalContent}>
              <View style={styles.modalHeader}>
                <Text style={styles.modalTitle}>Edit Profile</Text>
                <TouchableOpacity onPress={() => setEditModalVisible(false)}>
                  <Text style={styles.closeModalText}>Cancel</Text>
                </TouchableOpacity>
              </View>

              <ScrollView contentContainerStyle={styles.modalForm} keyboardShouldPersistTaps="handled">
                <View style={styles.editAvatarContainer}>
                  <TouchableOpacity onPress={handlePickImage} style={styles.editAvatarBtn}>
                    <Image
                      source={
                        editProfilePic
                          ? { uri: editProfilePic }
                          : require("@/assets/images/react-logo.png")
                      }
                      style={styles.editAvatarImage}
                    />
                    <View style={styles.editAvatarOverlay}>
                      <Text style={styles.editAvatarText}>Change</Text>
                    </View>
                  </TouchableOpacity>
                </View>

                <Input label="Name" placeholder="Name" value={editName} onChangeText={setEditName} />
                <Input label="Age" placeholder="Age" keyboardType="numeric" value={editAge} onChangeText={setEditAge} />
                <Input label="Locality" placeholder="Locality" value={editLocality} onChangeText={setEditLocality} />

                <Text style={styles.groupTitle}>Gender</Text>
                <View style={styles.chipWrap}>
                  {genderOptions.map((opt) => (
                    <ChoiceChip
                      key={opt}
                      label={opt}
                      selected={editGender === opt}
                      onPress={() => setEditGender(opt)}
                    />
                  ))}
                </View>

                <Text style={styles.groupTitle}>Dietary Preference</Text>
                <View style={styles.chipWrap}>
                  {dietOptions.map((opt) => (
                    <ChoiceChip
                      key={opt}
                      label={opt}
                      selected={editDietary === opt}
                      onPress={() => setEditDietary(opt)}
                    />
                  ))}
                </View>

                <Text style={styles.groupTitle}>Smoking Preference</Text>
                <View style={styles.chipWrap}>
                  {smokingOptions.map((opt) => (
                    <ChoiceChip
                      key={opt}
                      label={opt}
                      selected={editSmoking === opt}
                      onPress={() => setEditSmoking(opt)}
                    />
                  ))}
                </View>

                <Text style={styles.groupTitle}>Drinking Preference</Text>
                <View style={styles.chipWrap}>
                  {drinkingOptions.map((opt) => (
                    <ChoiceChip
                      key={opt}
                      label={opt}
                      selected={editDrinking === opt}
                      onPress={() => setEditDrinking(opt)}
                    />
                  ))}
                </View>

                <Input
                  label="Bio"
                  placeholder="Tell others about you"
                  value={editBio}
                  onChangeText={setEditBio}
                  multiline
                  numberOfLines={3}
                  style={styles.modalTextArea}
                />

                <Text style={styles.groupTitle}>Interests</Text>
                <View style={styles.interestInputRow}>
                  <View style={{ flex: 1 }}>
                    <Input
                      label=""
                      placeholder="Add interest"
                      value={interestInput}
                      onChangeText={setInterestInput}
                      style={{ marginBottom: 0 }}
                    />
                  </View>
                  <TouchableOpacity style={styles.addInterestBtn} onPress={handleAddInterest}>
                    <Text style={styles.addInterestText}>Add</Text>
                  </TouchableOpacity>
                </View>

                <View style={styles.interestWrap}>
                  {editInterests.map((interest) => (
                    <TouchableOpacity
                      key={interest}
                      style={styles.modalInterestChip}
                      onPress={() => handleRemoveInterest(interest)}
                    >
                      <Text style={styles.modalInterestText}>{interest} ✕</Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </ScrollView>

              <View style={styles.modalFooter}>
                <Button label="Save Changes" onPress={handleSaveChanges} disabled={saving} loading={saving} />
              </View>
            </View>
          </KeyboardAvoidingView>
        </SafeAreaView>
      </RNModal>

      <Toast messages={toastMessages} onDismiss={handleDismissToast} />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  headerBar: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.md,
    backgroundColor: Colors.surface,
    borderBottomWidth: 1,
    borderColor: Colors.gray[200],
  },
  backButton: {
    paddingVertical: Spacing.xs,
    paddingHorizontal: Spacing.sm,
    width: 60,
  },
  backButtonText: {
    color: Colors.primary,
    fontWeight: "700",
  },
  headerTitle: {
    ...Typography.h4,
    color: Colors.text,
  },
  container: {
    padding: Spacing.lg,
    paddingBottom: Spacing.xxxl,
  },
  profileCard: {
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.lg,
    padding: Spacing.xl,
    alignItems: "center",
    marginBottom: Spacing.lg,
    ...Shadows.sm,
  },
  profilePic: {
    width: 100,
    height: 100,
    borderRadius: BorderRadius.full,
    marginBottom: Spacing.md,
    borderWidth: 2,
    borderColor: Colors.primary,
  },
  profileName: {
    ...Typography.h3,
    color: Colors.text,
  },
  profileLocality: {
    ...Typography.bodyMedium,
    color: Colors.textSecondary,
    marginTop: Spacing.xs,
  },
  detailsCard: {
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.lg,
    padding: Spacing.lg,
    marginBottom: Spacing.lg,
    ...Shadows.sm,
  },
  sectionTitle: {
    ...Typography.label,
    fontSize: 16,
    color: Colors.text,
    marginBottom: Spacing.md,
  },
  detailRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingVertical: Spacing.sm,
  },
  detailLabel: {
    ...Typography.bodyMedium,
    color: Colors.textSecondary,
  },
  detailValue: {
    ...Typography.bodyMedium,
    fontWeight: "600",
    color: Colors.text,
  },
  divider: {
    height: 1,
    backgroundColor: Colors.gray[200],
  },
  bioText: {
    ...Typography.bodyMedium,
    color: Colors.text,
    lineHeight: 22,
  },
  interestWrap: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: Spacing.sm,
  },
  interestBadge: {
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
  emptyText: {
    ...Typography.bodyMedium,
    color: Colors.textSecondary,
    fontStyle: "italic",
  },
  actionRow: {
    gap: Spacing.md,
    marginTop: Spacing.md,
  },
  editButton: {
    backgroundColor: Colors.primary,
    borderRadius: BorderRadius.md,
    paddingVertical: Spacing.md,
    alignItems: "center",
  },
  editButtonText: {
    color: Colors.white,
    fontWeight: "700",
    fontSize: 16,
  },
  logoutButton: {
    backgroundColor: Colors.white,
    borderRadius: BorderRadius.md,
    paddingVertical: Spacing.md,
    alignItems: "center",
    borderWidth: 1.5,
    borderColor: Colors.error,
  },
  logoutButtonText: {
    color: Colors.error,
    fontWeight: "700",
    fontSize: 16,
  },
  // Modal Styles
  modalBackdrop: {
    flex: 1,
    backgroundColor: "rgba(0, 0, 0, 0.5)",
    justifyContent: "flex-end",
  },
  keyboardView: {
    flex: 1,
    justifyContent: "flex-end",
  },
  modalContent: {
    backgroundColor: Colors.white,
    borderTopLeftRadius: BorderRadius.xl,
    borderTopRightRadius: BorderRadius.xl,
    height: "90%",
  },
  modalHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    padding: Spacing.lg,
    borderBottomWidth: 1,
    borderColor: Colors.gray[200],
  },
  modalTitle: {
    ...Typography.h4,
    color: Colors.text,
  },
  closeModalText: {
    color: Colors.textSecondary,
    fontWeight: "600",
  },
  modalForm: {
    padding: Spacing.lg,
  },
  editAvatarContainer: {
    alignItems: "center",
    marginBottom: Spacing.lg,
  },
  editAvatarBtn: {
    width: 90,
    height: 90,
    borderRadius: BorderRadius.full,
    overflow: "hidden",
    borderWidth: 2,
    borderColor: Colors.primary,
  },
  editAvatarImage: {
    width: "100%",
    height: "100%",
  },
  editAvatarOverlay: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: "rgba(0,0,0,0.5)",
    paddingVertical: 4,
    alignItems: "center",
  },
  editAvatarText: {
    color: Colors.white,
    fontSize: 10,
    fontWeight: "600",
  },
  groupTitle: {
    ...Typography.label,
    color: Colors.text,
    marginTop: Spacing.md,
    marginBottom: Spacing.sm,
  },
  chipWrap: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: Spacing.xs,
    marginBottom: Spacing.sm,
  },
  modalTextArea: {
    height: 80,
    textAlignVertical: "top",
    paddingTop: Spacing.sm,
  },
  interestInputRow: {
    flexDirection: "row",
    gap: Spacing.sm,
    alignItems: "center",
    marginBottom: Spacing.sm,
  },
  addInterestBtn: {
    backgroundColor: Colors.primary,
    borderRadius: BorderRadius.md,
    height: 52,
    paddingHorizontal: Spacing.lg,
    justifyContent: "center",
    alignItems: "center",
    marginTop: 8,
  },
  addInterestText: {
    color: Colors.white,
    fontWeight: "700",
  },
  modalInterestChip: {
    backgroundColor: Colors.primaryLight,
    borderRadius: BorderRadius.full,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    marginRight: Spacing.xs,
    marginBottom: Spacing.xs,
  },
  modalInterestText: {
    color: Colors.primaryDark,
    fontSize: 12,
    fontWeight: "600",
  },
  modalFooter: {
    padding: Spacing.lg,
    borderTopWidth: 1,
    borderColor: Colors.gray[200],
    backgroundColor: Colors.white,
  },
});
