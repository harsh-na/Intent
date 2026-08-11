import React, { useEffect, useMemo, useState } from "react";
import {
  FlatList,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
  Modal as RNModal,
  Image,
  Alert,
  ActivityIndicator,
  Platform,
} from "react-native";
import DateTimePicker from "@react-native-community/datetimepicker";
import { SafeAreaView } from "react-native-safe-area-context";
import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import type { RootStackParamList } from "../navigation";
import { useAppDispatch, useAppSelector } from "@/redux/hooks";
import { logoutUser } from "@/redux/slices/authSlice";
import {
  fetchNearbyIntents,
  fetchMyIntents,
  createIntentThunk,
  editIntentThunk,
  deleteIntentThunk,
  completeIntentThunk,
  Intent,
} from "@/redux/slices/intentSlice";
import { expressInterestThunk, fetchReceivedInterests } from "@/redux/slices/interestSlice";
import { fetchNotifications } from "@/redux/slices/notificationSlice";
import intentService from "@/services/intentService";
import IntentCard from "@/components/ui/IntentCard";
import Input from "@/components/ui/Input";
import ChoiceChip from "@/components/ui/ChoiceChip";
import Button from "@/components/ui/Button";
import { Colors, Spacing, Typography, BorderRadius, Shadows } from "@/constants/design";
import Toast, { ToastMessage, ToastType } from "@/components/ui/Toast";

type Props = NativeStackScreenProps<RootStackParamList, "Home">;

const categories = [
  "All",
  "Food Sharing",
  "Delivery Sharing",
  "Roommate",
  "Cab Sharing",
  "Study Partner",
  "Gym Partner",
  "Miscellaneous",
];

const createCategories = [
  "Food Sharing",
  "Delivery Sharing",
  "Roommate",
  "Cab Sharing",
  "Study Partner",
  "Gym Partner",
  "Miscellaneous",
];

export default function HomeScreen({ navigation }: Props) {
  const dispatch = useAppDispatch();
  const { intents, loading } = useAppSelector((state) => state.intents);
  const auth = useAppSelector((state) => state.auth);
  const user = auth.user;

  // Unread badge selectors
  const notifications = useAppSelector((state) => state.notifications.notifications);
  const unreadNotificationsCount = notifications.filter((n) => !n.is_read).length;
  const { receivedRequests } = useAppSelector((state) => state.interests);
  const pendingInterestsCount = receivedRequests.filter((r) => r.status === "PENDING").length;

  // UI States
  const [activeSegment, setActiveSegment] = useState<"nearby" | "my_intents">("nearby");
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [searchQuery, setSearchQuery] = useState("");
  const [toastMessages, setToastMessages] = useState<ToastMessage[]>([]);

  // Create/Edit Intent Modal States
  const [createModalVisible, setCreateModalVisible] = useState(false);
  const [createStep, setCreateStep] = useState<1 | 2>(1);
  const [editingIntentId, setEditingIntentId] = useState<string | null>(null);
  const [intentCategory, setIntentCategory] = useState("Food Sharing");

  // Dynamic Fields
  const [dishName, setDishName] = useState("");
  const [location, setLocation] = useState("");
  const [costSplit, setCostSplit] = useState("");
  const [peopleNeeded, setPeopleNeeded] = useState("");

  const [storeName, setStoreName] = useState("");
  const [freeDeliveryAmount, setFreeDeliveryAmount] = useState("");
  const [deliveryPlatform, setDeliveryPlatform] = useState("");

  const [budget, setBudget] = useState("");
  const [foodPreference, setFoodPreference] = useState("");
  const [smokingPreference, setSmokingPreference] = useState("");
  const [genderPreference, setGenderPreference] = useState("");

  const [pickupLocation, setPickupLocation] = useState("");
  const [destination, setDestination] = useState("");
  const [departureTime, setDepartureTime] = useState("");
  const [departureDate, setDepartureDate] = useState<Date>(new Date(Date.now() + 30 * 60 * 1000));
  const [showDepDatePicker, setShowDepDatePicker] = useState(false);

  // Expiry picker states
  const [expiryOption, setExpiryOption] = useState<"15m" | "30m" | "1h" | "2h" | "4h" | "eod" | "custom">("1h");
  const [customExpiry, setCustomExpiry] = useState<Date>(new Date(Date.now() + 60 * 60 * 1000));
  const [showExpiryDatePicker, setShowExpiryDatePicker] = useState(false);

  const [subject, setSubject] = useState("");
  const [duration, setDuration] = useState("");
  const [studyMode, setStudyMode] = useState(""); // Online / Offline / Hybrid

  const [gymName, setGymName] = useState("");
  const [preferredTiming, setPreferredTiming] = useState("");

  const [miscTitle, setMiscTitle] = useState("");
  const [miscDescription, setMiscDescription] = useState("");

  // Delete Confirmation Modal State
  const [deleteConfirmVisible, setDeleteConfirmVisible] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  // Trust & Safety Modal States
  const [reportModalVisible, setReportModalVisible] = useState(false);
  const [reportedUserId, setReportedUserId] = useState<string | null>(null);
  const [reportedUserName, setReportedUserName] = useState("");
  const [reportReason, setReportReason] = useState("");
  const [reporting, setReporting] = useState(false);

  // Fetch Intents from Backend on Mount or Filter Changes
  useEffect(() => {
    if (activeSegment === "nearby") {
      dispatch(
        fetchNearbyIntents({
          category: selectedCategory === "All" ? undefined : selectedCategory,
          search: searchQuery.trim() || undefined,
        })
      );
    } else {
      dispatch(fetchMyIntents());
    }
  }, [dispatch, activeSegment, selectedCategory, searchQuery]);

  // Poll for notifications and interests to keep badges updated in real-time
  useEffect(() => {
    dispatch(fetchNotifications());
    dispatch(fetchReceivedInterests());

    const interval = setInterval(() => {
      dispatch(fetchNotifications());
      dispatch(fetchReceivedInterests());
    }, 10000); // every 10 seconds

    return () => clearInterval(interval);
  }, [dispatch]);

  const showToast = (message: string, type: ToastType = "success") => {
    const id = Date.now().toString();
    setToastMessages((prev) => [...prev, { id, message, type }]);
  };

  const handleDismissToast = (id: string) => {
    setToastMessages((prev) => prev.filter((msg) => msg.id !== id));
  };

  // Filter My Intents on Client if required, otherwise show list
  const filteredMyIntents = useMemo(() => {
    if (activeSegment === "nearby") return intents;
    
    return intents.filter((item) => {
      // Category filter
      if (selectedCategory !== "All" && item.category !== selectedCategory) {
        return false;
      }
      // Search filter
      if (searchQuery.trim()) {
        const query = searchQuery.toLowerCase();
        const matchesTitle = item.title?.toLowerCase().includes(query);
        const matchesDesc = item.description?.toLowerCase().includes(query);
        return matchesTitle || matchesDesc;
      }
      return true;
    });
  }, [intents, activeSegment, selectedCategory, searchQuery]);

  // Split owned intents into active and completed
  const myActiveIntents = useMemo(() => {
    return filteredMyIntents.filter((item) => !item.isCompleted);
  }, [filteredMyIntents]);

  const myCompletedIntents = useMemo(() => {
    return filteredMyIntents.filter((item) => item.isCompleted);
  }, [filteredMyIntents]);

  const handleOpenCreateModal = () => {
    setEditingIntentId(null);
    setIntentCategory("Food Sharing");
    setCreateStep(1);
    resetFormFields();
    setCreateModalVisible(true);
  };

  const resetFormFields = () => {
    setDishName("");
    setLocation("");
    setCostSplit("");
    setPeopleNeeded("");
    setStoreName("");
    setFreeDeliveryAmount("");
    setDeliveryPlatform("");
    setBudget("");
    setFoodPreference("");
    setSmokingPreference("");
    setGenderPreference("");
    setPickupLocation("");
    setDestination("");
    setDepartureTime("");
    setDepartureDate(new Date(Date.now() + 30 * 60 * 1000));
    setExpiryOption("1h");
    setCustomExpiry(new Date(Date.now() + 60 * 60 * 1000));
    setSubject("");
    setDuration("");
    setStudyMode("");
    setGymName("");
    setPreferredTiming("");
    setMiscTitle("");
    setMiscDescription("");
  };

  const handleOpenEditModal = (item: Intent) => {
    setEditingIntentId(item.id);
    setIntentCategory(item.category);
    setCreateStep(2);

    // Prefill fields
    setDishName(item.dishName || "");
    setLocation(item.location || "");
    setCostSplit(item.costSplit || "");
    setPeopleNeeded(item.peopleNeeded || "");
    setStoreName(item.storeName || "");
    setFreeDeliveryAmount(item.freeDeliveryAmount || "");
    setDeliveryPlatform(item.platform || "");
    setBudget(item.budget || "");
    setFoodPreference(item.foodPreference || "");
    setSmokingPreference(item.smokingPreference || "");
    setGenderPreference(item.genderPreference || "");
    setPickupLocation(item.pickupLocation || "");
    setDestination(item.destination || "");
    setDepartureTime(item.departureTime || "");
    if (item.departureTime) {
      const parsedDate = new Date(item.departureTime);
      if (!isNaN(parsedDate.getTime())) {
        setDepartureDate(parsedDate);
      }
    }
    if (item.expires_at) {
      setCustomExpiry(new Date(item.expires_at));
      setExpiryOption("custom");
    }
    setSubject(item.subject || "");
    setDuration(item.duration || "");
    setStudyMode(item.mode || "");
    setGymName(item.gymName || "");
    setPreferredTiming(item.preferredTiming || "");
    setMiscTitle(item.title || "");
    setMiscDescription(item.description || "");

    setCreateModalVisible(true);
  };

  const handleSaveIntent = () => {
    let title = "";
    let description = "";

    const intentLocation = user?.locality || "General";

    // Cost fields validation helper
    const validateCost = (valStr: string, fieldName: string, maxLimit = 100000) => {
      const trimmed = valStr.trim();
      if (!trimmed) {
        throw new Error(`${fieldName} is required.`);
      }
      const num = Number(trimmed);
      if (isNaN(num) || num < 0) {
        throw new Error(`${fieldName} must be a positive number.`);
      }
      if (num > maxLimit) {
        throw new Error(`${fieldName} must not exceed realistic limit of ₹${maxLimit}.`);
      }
      return trimmed;
    };

    const validatePeople = (valStr: string) => {
      const trimmed = valStr.trim();
      if (!trimmed) {
        throw new Error("Number of people needed is required.");
      }
      const num = Number(trimmed);
      if (!Number.isInteger(num) || num < 1) {
        throw new Error("Number of people needed must be a positive integer (minimum 1).");
      }
      if (num > 50) {
        throw new Error("Number of people needed cannot exceed 50.");
      }
      return trimmed;
    };

    const validateText = (valStr: string, fieldName: string, minLen = 3, maxLen = 500) => {
      const trimmed = valStr.trim();
      if (!trimmed) {
        throw new Error(`${fieldName} is required.`);
      }
      if (trimmed.length < minLen) {
        throw new Error(`${fieldName} must be at least ${minLen} characters.`);
      }
      if (trimmed.length > maxLen) {
        throw new Error(`${fieldName} cannot exceed ${maxLen} characters.`);
      }
      return trimmed;
    };

    try {
      if (intentCategory === "Food Sharing") {
        const validDish = validateText(dishName, "Dish name", 2, 50);
        const validLoc = validateText(location, "Location / Restaurant", 3, 100);
        const validPeople = validatePeople(peopleNeeded);
        let validCost = "Not specified";
        if (costSplit.trim()) {
          validCost = validateCost(costSplit, "Cost split estimate", 10000);
        }

        title = `Food Sharing: ${validDish}`;
        description = `Splitting ${validDish} from ${validLoc}. Estimated cost split: ₹${validCost}. Need ${validPeople} person(s).`;
      } else if (intentCategory === "Delivery Sharing") {
        const validStore = validateText(storeName, "Store name", 2, 50);
        const validAmount = validateCost(freeDeliveryAmount, "Amount needed for free delivery", 5000);
        let platformText = deliveryPlatform.trim() || "platform";

        title = `Delivery Sharing: ${validStore}`;
        description = `Ordering from ${validStore} via ${platformText}. Need ₹${validAmount} more to unlock free delivery.`;
      } else if (intentCategory === "Roommate") {
        const validRent = validateCost(budget, "Monthly rent budget", 200000);
        const validGender = validateText(genderPreference, "Gender preference", 3, 20);
        let foodPrefText = foodPreference.trim() || "Any";
        let smokingPrefText = smokingPreference.trim() || "Any";

        title = `Roommate Needed: Budget ₹${validRent}`;
        description = `Looking for flatmate. Budget: ₹${validRent}. Food preference: ${foodPrefText}. Smoking: ${smokingPrefText}. Gender pref: ${validGender}.`;
      } else if (intentCategory === "Cab Sharing") {
        const validPickup = validateText(pickupLocation, "Pickup location", 3, 100);
        const validDest = validateText(destination, "Destination", 3, 100);
        
        // Use departureDate timestamp
        if (departureDate <= new Date()) {
          throw new Error("Departure time must be in the future.");
        }
        const formattedDeparture = departureDate.toLocaleString();

        title = `Cab Sharing: to ${validDest}`;
        description = `Looking for cab partner from ${validPickup} to ${validDest}. Scheduled departure: ${formattedDeparture}.`;
      } else if (intentCategory === "Study Partner") {
        const validSubject = validateText(subject, "Subject / Exam", 2, 100);
        const validMode = validateText(studyMode, "Mode (Online / Offline / Hybrid)", 3, 20);
        let durText = duration.trim() || "Not specified";

        title = `Study Partner: ${validSubject}`;
        description = `Prep partner wanted for ${validSubject}. Duration: ${durText}. Mode: ${validMode}.`;
      } else if (intentCategory === "Gym Partner") {
        const validGym = validateText(gymName, "Gym name", 3, 100);
        const validTiming = validateText(preferredTiming, "Preferred timing", 3, 50);

        title = `Gym Partner: ${validGym}`;
        description = `Looking for workout buddy at ${validGym}. Preferred hours: ${validTiming}.`;
      } else {
        // Miscellaneous
        title = validateText(miscTitle, "Title", 5, 100);
        description = validateText(miscDescription, "Description", 10, 1000);
      }
    } catch (validationErr: any) {
      showToast(validationErr.message, "error");
      return;
    }

    // Calculate Expiry Date
    let expiresAtDate = new Date();
    if (expiryOption === "15m") {
      expiresAtDate = new Date(Date.now() + 15 * 60 * 1000);
    } else if (expiryOption === "30m") {
      expiresAtDate = new Date(Date.now() + 30 * 60 * 1000);
    } else if (expiryOption === "1h") {
      expiresAtDate = new Date(Date.now() + 60 * 60 * 1000);
    } else if (expiryOption === "2h") {
      expiresAtDate = new Date(Date.now() + 2 * 60 * 60 * 1000);
    } else if (expiryOption === "4h") {
      expiresAtDate = new Date(Date.now() + 4 * 60 * 60 * 1000);
    } else if (expiryOption === "eod") {
      expiresAtDate = new Date();
      expiresAtDate.setHours(23, 59, 59, 999);
    } else if (expiryOption === "custom") {
      expiresAtDate = customExpiry;
    }

    if (expiresAtDate <= new Date()) {
      showToast("Expiry date and time must be in the future.", "error");
      return;
    }

    const maxExpiry = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);
    if (expiresAtDate > maxExpiry) {
      showToast("Expiry date cannot exceed 7 days from now.", "error");
      return;
    }

    const payload = {
      category: intentCategory,
      title,
      description,
      location: intentLocation,
      dishName,
      locationDetails: location,
      costSplit,
      peopleNeeded,
      storeName,
      freeDeliveryAmount,
      platform: deliveryPlatform,
      budget,
      foodPreference,
      smokingPreference,
      genderPreference,
      pickupLocation,
      destination,
      departureTime: departureDate.toISOString(),
      subject,
      duration,
      mode: studyMode,
      gymName,
      preferredTiming,
      expires_at: expiresAtDate.toISOString(),
    };

    if (editingIntentId) {
      dispatch(editIntentThunk({ id: editingIntentId, payload }))
        .unwrap()
        .then(() => {
          showToast("Intent updated successfully.", "success");
          setCreateModalVisible(false);
        })
        .catch((err) => {
          showToast(err || "Failed to update intent.", "error");
        });
    } else {
      dispatch(createIntentThunk(payload))
        .unwrap()
        .then(() => {
          showToast("Intent created successfully.", "success");
          setCreateModalVisible(false);
        })
        .catch((err) => {
          showToast(err || "Failed to create intent.", "error");
        });
    }
  };

  const triggerDeleteConfirm = (id: string) => {
    setDeletingId(id);
    setDeleteConfirmVisible(true);
  };

  const handleDelete = () => {
    if (deletingId) {
      dispatch(deleteIntentThunk(deletingId))
        .unwrap()
        .then(() => {
          showToast("Intent deleted successfully.", "success");
          setDeletingId(null);
          setDeleteConfirmVisible(false);
        })
        .catch((err) => {
          showToast(err || "Failed to delete intent.", "error");
        });
    }
  };

  const handleMarkCompleted = (id: string) => {
    dispatch(completeIntentThunk(id))
      .unwrap()
      .then(() => {
        showToast("Intent marked as completed.", "success");
      })
      .catch((err) => {
        showToast(err || "Failed to complete intent.", "error");
      });
  };

  const handleExpressInterest = (intentId: string) => {
    dispatch(expressInterestThunk(intentId))
      .unwrap()
      .then(() => {
        showToast("Expression of interest sent to creator!", "success");
      })
      .catch((err) => {
        showToast(err || "Failed to express interest.", "error");
      });
  };

  const handleReportUser = () => {
    if (!reportedUserId || !reportReason.trim()) {
      showToast("Please specify a reason for the report.", "error");
      return;
    }

    setReporting(true);
    intentService
      .reportUser(reportedUserId, reportReason)
      .then(() => {
        setReporting(false);
        setReportModalVisible(false);
        setReportReason("");
        showToast("User reported successfully. Safety team will investigate.", "success");
      })
      .catch((err) => {
        setReporting(false);
        showToast(err.message || "Failed to report user.", "error");
      });
  };

  const handleBlockUser = (creatorId: string) => {
    Alert.alert(
      "Block User",
      "Are you sure you want to block this user? You will no longer see their intents on your feed.",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Block",
          style: "destructive",
          onPress: () => {
            intentService
              .blockUser(creatorId)
              .then(() => {
                showToast("User blocked successfully.", "success");
                // Refresh list
                dispatch(
                  fetchNearbyIntents({
                    category: selectedCategory === "All" ? undefined : selectedCategory,
                    search: searchQuery.trim() || undefined,
                  })
                );
              })
              .catch((err) => {
                showToast(err.message || "Failed to block user.", "error");
              });
          },
        },
      ]
    );
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      {/* HEADER */}
      <View style={styles.header}>
        <View style={styles.headerRow}>
          <TouchableOpacity onPress={() => navigation.navigate("Profile")}>
            <Image
              source={
                user?.profile_picture
                  ? { uri: user.profile_picture }
                  : require("@/assets/images/react-logo.png")
              }
              style={styles.avatar}
            />
          </TouchableOpacity>
          <View style={styles.logoContainer}>
            <Text style={styles.logoText}>Intent54</Text>
            <Text style={styles.headerLocality}>📍 {user?.locality || "Set locality"}</Text>
          </View>
          <View style={styles.headerRightActions}>
            <TouchableOpacity style={styles.notificationBtn} onPress={() => navigation.navigate("Interests")}>
              <Text style={styles.notificationEmoji}>🤝</Text>
              {pendingInterestsCount > 0 && (
                <View style={styles.badgeContainer}>
                  <Text style={styles.badgeText}>{pendingInterestsCount}</Text>
                </View>
              )}
            </TouchableOpacity>
            <TouchableOpacity style={styles.notificationBtn} onPress={() => navigation.navigate("Notifications")}>
              <Text style={styles.notificationEmoji}>🔔</Text>
              {unreadNotificationsCount > 0 && (
                <View style={styles.badgeContainer}>
                  <Text style={styles.badgeText}>{unreadNotificationsCount}</Text>
                </View>
              )}
            </TouchableOpacity>
          </View>
        </View>

        {/* SEARCH BAR */}
        <View style={styles.searchContainer}>
          <TextInput
            placeholder="Search intents, categories..."
            placeholderTextColor={Colors.gray[400]}
            style={styles.searchBar}
            value={searchQuery}
            onChangeText={setSearchQuery}
          />
        </View>

        {/* SEGMENT TOGGLE */}
        <View style={styles.segmentContainer}>
          <TouchableOpacity
            style={[styles.segmentBtn, activeSegment === "nearby" && styles.segmentActive]}
            onPress={() => setActiveSegment("nearby")}
          >
            <Text style={[styles.segmentText, activeSegment === "nearby" && styles.segmentTextActive]}>
              Nearby Intents
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.segmentBtn, activeSegment === "my_intents" && styles.segmentActive]}
            onPress={() => setActiveSegment("my_intents")}
          >
            <Text style={[styles.segmentText, activeSegment === "my_intents" && styles.segmentTextActive]}>
              My Intents
            </Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* CATEGORIES SECTION */}
      <View style={styles.categoriesSection}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.categoriesScroll}>
          {categories.map((cat) => (
            <TouchableOpacity
              key={cat}
              style={[styles.chip, selectedCategory === cat && styles.chipActive]}
              onPress={() => setSelectedCategory(cat)}
            >
              <Text style={[styles.chipText, selectedCategory === cat && styles.chipTextActive]}>
                {cat}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>

      {/* LOADING INDICATOR */}
      {loading && (
        <View style={{ paddingVertical: Spacing.md }}>
          <ActivityIndicator color={Colors.primary} size="small" />
        </View>
      )}

      {/* INTENTS LIST */}
      {activeSegment === "nearby" ? (
        <FlatList
          data={filteredMyIntents}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.listContainer}
          renderItem={({ item }) => (
            <IntentCard
              category={item.category}
              distance={item.distance}
              timePosted={item.timePosted}
              title={item.title}
              description={item.description}
              interested={item.interested}
              isUserOwned={item.isUserOwned}
              isCompleted={item.isCompleted}
              expiresAt={item.expires_at}
              creatorName={item.creator_name}
              creatorProfilePicture={item.creator_profile_picture}
              creatorId={item.creator_id}
              onReportUser={(creatorId, name) => {
                setReportedUserId(creatorId);
                setReportedUserName(name);
                setReportModalVisible(true);
              }}
              onBlockUser={handleBlockUser}
              onPressInterested={() => handleExpressInterest(item.id)}
            />
          )}
          ListEmptyComponent={
            !loading ? (
              <View style={styles.emptyState}>
                <Text style={styles.emptyText}>No active intents found near you.</Text>
              </View>
            ) : null
          }
        />
      ) : (
        <ScrollView contentContainerStyle={styles.listContainer}>
          {/* Active section */}
          <Text style={styles.listSectionHeader}>Active Intents ({myActiveIntents.length})</Text>
          {myActiveIntents.length > 0 ? (
            myActiveIntents.map((item) => (
              <IntentCard
                key={item.id}
                category={item.category}
                distance={item.distance}
                timePosted={item.timePosted}
                title={item.title}
                description={item.description}
                interested={item.interested}
                isUserOwned={true}
                isCompleted={false}
                expiresAt={item.expires_at}
                creatorName={user?.name}
                creatorProfilePicture={user?.profile_picture}
                onEdit={() => handleOpenEditModal(item)}
                onDelete={() => triggerDeleteConfirm(item.id)}
                onMarkCompleted={() => handleMarkCompleted(item.id)}
                onPressInterested={() => {}}
              />
            ))
          ) : (
            <Text style={styles.emptySectionText}>No active intents.</Text>
          )}

          {/* Completed section */}
          <Text style={[styles.listSectionHeader, { marginTop: Spacing.xl }]}>
            Completed Intents ({myCompletedIntents.length})
          </Text>
          {myCompletedIntents.length > 0 ? (
            myCompletedIntents.map((item) => (
              <IntentCard
                key={item.id}
                category={item.category}
                distance={item.distance}
                timePosted={item.timePosted}
                title={item.title}
                description={item.description}
                interested={item.interested}
                isUserOwned={true}
                isCompleted={true}
                creatorName={user?.name}
                creatorProfilePicture={user?.profile_picture}
                onDelete={() => triggerDeleteConfirm(item.id)}
                onPressInterested={() => {}}
              />
            ))
          ) : (
            <Text style={styles.emptySectionText}>No completed intents.</Text>
          )}
        </ScrollView>
      )}

      {/* FAB CREATE */}
      <TouchableOpacity style={styles.fab} onPress={handleOpenCreateModal}>
        <Text style={styles.fabText}>+</Text>
      </TouchableOpacity>

      {/* CREATE INTENT MODAL */}
      <RNModal visible={createModalVisible} animationType="slide" transparent>
        <SafeAreaView style={styles.modalBackdrop}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>
                {editingIntentId ? "Edit Intent" : "Create New Intent"}
              </Text>
              <TouchableOpacity onPress={() => setCreateModalVisible(false)}>
                <Text style={styles.closeModalText}>Cancel</Text>
              </TouchableOpacity>
            </View>

            {createStep === 1 ? (
              <View style={styles.stepContainer}>
                <Text style={styles.stepTitle}>Step 1: Select a Category</Text>
                <ScrollView contentContainerStyle={styles.categoryPickerList}>
                  {createCategories.map((cat) => (
                    <TouchableOpacity
                      key={cat}
                      style={[styles.categorySelectBtn, intentCategory === cat && styles.categorySelectBtnActive]}
                      onPress={() => setIntentCategory(cat)}
                    >
                      <Text style={[styles.categorySelectText, intentCategory === cat && styles.categorySelectTextActive]}>
                        {cat}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </ScrollView>
                <View style={styles.modalFooter}>
                  <Button label="Next" onPress={() => setCreateStep(2)} />
                </View>
              </View>
            ) : (
              <View style={{ flex: 1 }}>
                <ScrollView contentContainerStyle={styles.modalForm} keyboardShouldPersistTaps="handled">
                  <Text style={styles.stepTitle}>Step 2: Enter Details for {intentCategory}</Text>

                  {intentCategory === "Food Sharing" && (
                    <>
                      <Input label="Dish Name *" placeholder="e.g. Paneer Tikka / Biryani" value={dishName} onChangeText={setDishName} />
                      <Input label="Location / Restaurant *" placeholder="e.g. Punjabi Dhaba" value={location} onChangeText={setLocation} />
                      <Input label="Cost Split Estimate" placeholder="e.g. ₹300 total (50-50)" value={costSplit} onChangeText={setCostSplit} />
                      <Input label="Number of People Needed *" placeholder="e.g. 1 / 2" keyboardType="numeric" value={peopleNeeded} onChangeText={setPeopleNeeded} />
                    </>
                  )}

                  {intentCategory === "Delivery Sharing" && (
                    <>
                      <Input label="Store Name *" placeholder="e.g. Blinkit / Instamart" value={storeName} onChangeText={setStoreName} />
                      <Input label="Amount needed for Free Delivery *" placeholder="e.g. 150" keyboardType="numeric" value={freeDeliveryAmount} onChangeText={setFreeDeliveryAmount} />
                      <Input label="Delivery Platform" placeholder="e.g. Swiggy Instamart" value={deliveryPlatform} onChangeText={setDeliveryPlatform} />
                    </>
                  )}

                  {intentCategory === "Roommate" && (
                    <>
                      <Input label="Monthly Rent Budget *" placeholder="e.g. ₹8000" value={budget} onChangeText={setBudget} />
                      <Input label="Food Preference" placeholder="e.g. Vegetarian / Vegan / Non-Veg" value={foodPreference} onChangeText={setFoodPreference} />
                      <Input label="Smoking Preference" placeholder="e.g. No Smoking / Outdoors Ok" value={smokingPreference} onChangeText={setSmokingPreference} />
                      <Input label="Gender Preference *" placeholder="e.g. Male / Female / Any" value={genderPreference} onChangeText={setGenderPreference} />
                    </>
                  )}

                  {intentCategory === "Cab Sharing" && (
                    <>
                      <Input label="Pickup Location *" placeholder="e.g. Main Gate" value={pickupLocation} onChangeText={setPickupLocation} />
                      <Input label="Destination *" placeholder="e.g. Railway Station / Airport" value={destination} onChangeText={setDestination} />
                      
                      <Text style={styles.pickerLabel}>Departure Time *</Text>
                      <TouchableOpacity
                        style={styles.datePickerToggle}
                        onPress={() => setShowDepDatePicker(true)}
                      >
                        <Text style={styles.datePickerToggleText}>
                          📅 {departureDate.toLocaleString()}
                        </Text>
                      </TouchableOpacity>
                      {showDepDatePicker && (
                        <DateTimePicker
                          value={departureDate}
                          mode="datetime"
                          display="default"
                          minimumDate={new Date()}
                          onChange={(event, selectedDate) => {
                            setShowDepDatePicker(Platform.OS === "ios");
                            if (selectedDate) {
                              setDepartureDate(selectedDate);
                            }
                          }}
                        />
                      )}
                    </>
                  )}

                  {intentCategory === "Study Partner" && (
                    <>
                      <Input label="Subject / Exam *" placeholder="e.g. React Native / UPSC" value={subject} onChangeText={setSubject} />
                      <Input label="Duration" placeholder="e.g. 2 weeks / 1 month" value={duration} onChangeText={setDuration} />
                      <Input label="Mode (Online / Offline / Hybrid) *" placeholder="Hybrid" value={studyMode} onChangeText={setStudyMode} />
                    </>
                  )}

                  {intentCategory === "Gym Partner" && (
                    <>
                      <Input label="Gym Name *" placeholder="e.g. Cult.fit Indiranagar" value={gymName} onChangeText={setGymName} />
                      <Input label="Preferred Timing *" placeholder="e.g. 7:00 AM - 8:30 AM" value={preferredTiming} onChangeText={setPreferredTiming} />
                    </>
                  )}

                  {intentCategory === "Miscellaneous" && (
                    <>
                      <Input label="Title *" placeholder="e.g. Need football player" value={miscTitle} onChangeText={setMiscTitle} />
                      <Input
                        label="Description *"
                        placeholder="Tell others what you need..."
                        value={miscDescription}
                        onChangeText={setMiscDescription}
                        multiline
                        numberOfLines={4}
                        style={{ height: 100, textAlignVertical: "top", paddingTop: Spacing.sm }}
                      />
                    </>
                  )}

                  {/* Intent Expiry Options */}
                  <Text style={[styles.pickerLabel, { marginTop: Spacing.md }]}>Intent Expiry *</Text>
                  <View style={styles.expiryOptionsContainer}>
                    {(["15m", "30m", "1h", "2h", "4h", "eod", "custom"] as const).map((opt) => {
                      const label = 
                        opt === "15m" ? "15m" :
                        opt === "30m" ? "30m" :
                        opt === "1h" ? "1h" :
                        opt === "2h" ? "2h" :
                        opt === "4h" ? "4h" :
                        opt === "eod" ? "EOD" : "Custom";

                      return (
                        <TouchableOpacity
                          key={opt}
                          style={[
                            styles.expiryChip,
                            expiryOption === opt && styles.expiryChipActive,
                          ]}
                          onPress={() => {
                            setExpiryOption(opt);
                            if (opt === "custom") {
                              setShowExpiryDatePicker(true);
                            }
                          }}
                        >
                          <Text
                            style={[
                              styles.expiryChipText,
                              expiryOption === opt && styles.expiryChipTextActive,
                            ]}
                          >
                            {label}
                          </Text>
                        </TouchableOpacity>
                      );
                    })}
                  </View>

                  {expiryOption === "custom" && (
                    <View style={{ marginTop: Spacing.sm }}>
                      <TouchableOpacity
                        style={styles.datePickerToggle}
                        onPress={() => setShowExpiryDatePicker(true)}
                      >
                        <Text style={styles.datePickerToggleText}>
                          ⏳ Expiry: {customExpiry.toLocaleString()}
                        </Text>
                      </TouchableOpacity>
                      {showExpiryDatePicker && (
                        <DateTimePicker
                          value={customExpiry}
                          mode="datetime"
                          display="default"
                          minimumDate={new Date()}
                          onChange={(event, selectedDate) => {
                            setShowExpiryDatePicker(Platform.OS === "ios");
                            if (selectedDate) {
                              setCustomExpiry(selectedDate);
                            }
                          }}
                        />
                      )}
                    </View>
                  )}
                </ScrollView>
                <View style={styles.modalFooterDouble}>
                  {!editingIntentId && (
                    <TouchableOpacity style={styles.backStepBtn} onPress={() => setCreateStep(1)}>
                      <Text style={styles.backStepText}>Back</Text>
                    </TouchableOpacity>
                  )}
                  <View style={{ flex: 1 }}>
                    <Button label={editingIntentId ? "Save Changes" : "Create Intent"} onPress={handleSaveIntent} />
                  </View>
                </View>
              </View>
            )}
          </View>
        </SafeAreaView>
      </RNModal>

      {/* DELETE CONFIRMATION DIALOG */}
      <RNModal visible={deleteConfirmVisible} animationType="fade" transparent>
        <View style={styles.dialogBackdrop}>
          <View style={styles.dialogCard}>
            <Text style={styles.dialogTitle}>Delete Intent</Text>
            <Text style={styles.dialogMessage}>Are you sure you want to delete this intent?</Text>
            <View style={styles.dialogActions}>
              <TouchableOpacity style={styles.dialogCancelBtn} onPress={() => setDeleteConfirmVisible(false)}>
                <Text style={styles.dialogCancelText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.dialogDeleteBtn} onPress={handleDelete}>
                <Text style={styles.dialogDeleteText}>Delete</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </RNModal>

      {/* REPORT USER MODAL */}
      <RNModal visible={reportModalVisible} animationType="slide" transparent>
        <SafeAreaView style={styles.modalBackdrop}>
          <View style={[styles.modalContent, { height: "50%" }]}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Report User: {reportedUserName}</Text>
              <TouchableOpacity onPress={() => setReportModalVisible(false)}>
                <Text style={styles.closeModalText}>Cancel</Text>
              </TouchableOpacity>
            </View>
            <View style={{ flex: 1, padding: Spacing.lg }}>
              <Input
                label="Reason for Report"
                placeholder="Describe why you are reporting this user..."
                value={reportReason}
                onChangeText={setReportReason}
                multiline
                numberOfLines={4}
                style={{ height: 120, textAlignVertical: "top", paddingTop: Spacing.sm }}
              />
              <View style={{ marginTop: Spacing.lg }}>
                <Button
                  label="Submit Report"
                  onPress={handleReportUser}
                  loading={reporting}
                  disabled={reporting || !reportReason.trim()}
                />
              </View>
            </View>
          </View>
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
  header: {
    backgroundColor: Colors.surface,
    paddingHorizontal: Spacing.lg,
    paddingTop: Spacing.md,
    paddingBottom: Spacing.sm,
    borderBottomWidth: 1,
    borderColor: Colors.gray[200],
  },
  headerRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  avatar: {
    width: 44,
    height: 44,
    borderRadius: BorderRadius.full,
    borderWidth: 1.5,
    borderColor: Colors.primary,
  },
  logoContainer: {
    alignItems: "center",
    flex: 1,
  },
  logoText: {
    ...Typography.label,
    fontSize: 20,
    color: Colors.primary,
  },
  headerLocality: {
    fontSize: 12,
    color: Colors.textSecondary,
    marginTop: 2,
  },
  headerRightActions: {
    flexDirection: "row",
    gap: Spacing.sm,
  },
  notificationBtn: {
    width: 40,
    height: 40,
    borderRadius: BorderRadius.full,
    backgroundColor: Colors.gray[100],
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: Colors.gray[200],
  },
  notificationEmoji: {
    fontSize: 16,
  },
  searchContainer: {
    marginTop: Spacing.md,
  },
  searchBar: {
    height: 48,
    borderRadius: BorderRadius.md,
    borderWidth: 1,
    borderColor: Colors.gray[300],
    paddingHorizontal: Spacing.lg,
    backgroundColor: Colors.gray[50],
    fontSize: 15,
    color: Colors.text,
  },
  segmentContainer: {
    flexDirection: "row",
    marginTop: Spacing.md,
    backgroundColor: Colors.gray[100],
    borderRadius: BorderRadius.md,
    padding: 3,
  },
  segmentBtn: {
    flex: 1,
    paddingVertical: Spacing.sm,
    alignItems: "center",
    borderRadius: BorderRadius.sm,
  },
  segmentActive: {
    backgroundColor: Colors.white,
    ...Shadows.sm,
  },
  segmentText: {
    ...Typography.labelSmall,
    color: Colors.textSecondary,
  },
  segmentTextActive: {
    color: Colors.primary,
    fontWeight: "700",
  },
  categoriesSection: {
    backgroundColor: Colors.surface,
    paddingVertical: Spacing.sm,
    borderBottomWidth: 1,
    borderColor: Colors.gray[200],
  },
  categoriesScroll: {
    paddingHorizontal: Spacing.lg,
  },
  chip: {
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.sm,
    backgroundColor: Colors.gray[100],
    borderRadius: BorderRadius.full,
    marginRight: Spacing.sm,
  },
  chipActive: {
    backgroundColor: Colors.primary,
  },
  chipText: {
    ...Typography.labelSmall,
    color: Colors.text,
  },
  chipTextActive: {
    color: Colors.white,
  },
  listContainer: {
    padding: Spacing.lg,
    paddingBottom: 100, // Space for FAB
  },
  listSectionHeader: {
    ...Typography.label,
    fontSize: 15,
    color: Colors.text,
    marginBottom: Spacing.md,
  },
  emptySectionText: {
    ...Typography.bodyMedium,
    color: Colors.textSecondary,
    fontStyle: "italic",
    marginBottom: Spacing.lg,
  },
  emptyState: {
    paddingTop: Spacing.xxxl,
    alignItems: "center",
  },
  emptyText: {
    color: Colors.textSecondary,
    fontSize: 15,
  },
  fab: {
    position: "absolute",
    right: Spacing.xxl,
    bottom: Spacing.xxl,
    width: 60,
    height: 60,
    borderRadius: BorderRadius.full,
    backgroundColor: Colors.primary,
    alignItems: "center",
    justifyContent: "center",
    ...Shadows.md,
  },
  fabText: {
    color: Colors.white,
    fontSize: 32,
    fontWeight: "700",
    marginTop: -2,
  },
  // Create Modal Styles
  modalBackdrop: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.5)",
    justifyContent: "flex-end",
  },
  modalContent: {
    backgroundColor: Colors.white,
    borderTopLeftRadius: BorderRadius.xl,
    borderTopRightRadius: BorderRadius.xl,
    height: "85%",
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
  stepContainer: {
    flex: 1,
    padding: Spacing.lg,
  },
  stepTitle: {
    ...Typography.label,
    fontSize: 16,
    color: Colors.text,
    marginBottom: Spacing.md,
  },
  categoryPickerList: {
    gap: Spacing.sm,
  },
  categorySelectBtn: {
    padding: Spacing.md,
    borderRadius: BorderRadius.md,
    borderWidth: 1.5,
    borderColor: Colors.gray[200],
    backgroundColor: Colors.gray[50],
  },
  categorySelectBtnActive: {
    borderColor: Colors.primary,
    backgroundColor: Colors.primaryLight,
  },
  categorySelectText: {
    fontSize: 16,
    color: Colors.text,
    fontWeight: "600",
  },
  categorySelectTextActive: {
    color: Colors.primaryDark,
  },
  modalFooter: {
    paddingTop: Spacing.lg,
    borderTopWidth: 1,
    borderColor: Colors.gray[200],
  },
  modalFooterDouble: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.md,
    padding: Spacing.lg,
    borderTopWidth: 1,
    borderColor: Colors.gray[200],
    backgroundColor: Colors.white,
  },
  backStepBtn: {
    height: 52,
    borderRadius: BorderRadius.md,
    borderWidth: 1.5,
    borderColor: Colors.gray[300],
    paddingHorizontal: Spacing.xl,
    justifyContent: "center",
    alignItems: "center",
  },
  backStepText: {
    color: Colors.text,
    fontWeight: "700",
    fontSize: 16,
  },
  // Delete Dialog Styles
  dialogBackdrop: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.5)",
    justifyContent: "center",
    alignItems: "center",
    padding: Spacing.xl,
  },
  dialogCard: {
    backgroundColor: Colors.white,
    borderRadius: BorderRadius.lg,
    padding: Spacing.xl,
    width: "100%",
    maxWidth: 320,
    ...Shadows.md,
  },
  dialogTitle: {
    ...Typography.h4,
    color: Colors.text,
    marginBottom: Spacing.sm,
  },
  dialogMessage: {
    ...Typography.bodyMedium,
    color: Colors.textSecondary,
    marginBottom: Spacing.xl,
  },
  dialogActions: {
    flexDirection: "row",
    justifyContent: "flex-end",
    gap: Spacing.md,
  },
  dialogCancelBtn: {
    paddingVertical: Spacing.sm,
    paddingHorizontal: Spacing.md,
  },
  dialogCancelText: {
    color: Colors.textSecondary,
    fontWeight: "600",
  },
  dialogDeleteBtn: {
    backgroundColor: Colors.error,
    borderRadius: BorderRadius.sm,
    paddingVertical: Spacing.sm,
    paddingHorizontal: Spacing.md,
  },
  dialogDeleteText: {
    color: Colors.white,
    fontWeight: "700",
  },
  pickerLabel: {
    ...Typography.labelSmall,
    color: Colors.text,
    marginTop: Spacing.sm,
    marginBottom: Spacing.xs,
  },
  datePickerToggle: {
    backgroundColor: Colors.gray[100],
    borderWidth: 1.5,
    borderColor: Colors.gray[300],
    borderRadius: BorderRadius.md,
    height: 52,
    paddingHorizontal: Spacing.md,
    justifyContent: "center",
    marginBottom: Spacing.md,
  },
  datePickerToggleText: {
    ...Typography.bodyMedium,
    color: Colors.text,
    fontWeight: "600",
  },
  expiryOptionsContainer: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: Spacing.xs,
    marginBottom: Spacing.md,
  },
  expiryChip: {
    backgroundColor: Colors.gray[100],
    borderRadius: BorderRadius.full,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    borderWidth: 1.5,
    borderColor: Colors.gray[300],
  },
  expiryChipActive: {
    backgroundColor: Colors.primary,
    borderColor: Colors.primary,
  },
  expiryChipText: {
    color: Colors.textSecondary,
    fontSize: 12,
    fontWeight: "600",
  },
  expiryChipTextActive: {
    color: Colors.white,
    fontWeight: "700",
  },
  badgeContainer: {
    position: "absolute",
    top: -2,
    right: -2,
    backgroundColor: Colors.error,
    borderRadius: BorderRadius.full,
    minWidth: 16,
    height: 16,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 2,
  },
  badgeText: {
    color: Colors.white,
    fontSize: 9,
    fontWeight: "800",
  },
});
