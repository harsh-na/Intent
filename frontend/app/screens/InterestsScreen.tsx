import React, { useEffect, useState } from "react";
import {
  FlatList,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
  ActivityIndicator,
  Image,
  Alert,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useAppDispatch, useAppSelector } from "@/redux/hooks";
import {
  fetchReceivedInterests,
  fetchSentInterests,
  acceptRequestThunk,
  rejectRequestThunk,
  InterestRequest,
} from "@/redux/slices/interestSlice";
import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import type { RootStackParamList } from "../navigation";
import { Colors, Spacing, Typography, BorderRadius, Shadows } from "@/constants/design";
import Toast, { ToastMessage, ToastType } from "@/components/ui/Toast";

type Props = NativeStackScreenProps<RootStackParamList, "Interests">;

export default function InterestsScreen({ navigation }: Props) {
  const dispatch = useAppDispatch();
  const { receivedRequests, sentRequests, loading } = useAppSelector((state) => state.interests);

  const [activeTab, setActiveTab] = useState<"received" | "sent">("received");
  const [toastMessages, setToastMessages] = useState<ToastMessage[]>([]);

  useEffect(() => {
    if (activeTab === "received") {
      dispatch(fetchReceivedInterests());
    } else {
      dispatch(fetchSentInterests());
    }
  }, [dispatch, activeTab]);

  const showToast = (message: string, type: ToastType = "success") => {
    const id = Date.now().toString();
    setToastMessages((prev) => [...prev, { id, message, type }]);
  };

  const handleDismissToast = (id: string) => {
    setToastMessages((prev) => prev.filter((msg) => msg.id !== id));
  };

  const handleAccept = (id: string) => {
    dispatch(acceptRequestThunk(id))
      .unwrap()
      .then(() => {
        showToast("Request accepted successfully! User details revealed.", "success");
      })
      .catch((err) => {
        showToast(err || "Failed to accept request.", "error");
      });
  };

  const handleReject = (id: string) => {
    dispatch(rejectRequestThunk(id))
      .unwrap()
      .then(() => {
        showToast("Request declined.", "success");
      })
      .catch((err) => {
        showToast(err || "Failed to reject request.", "error");
      });
  };

  const renderRequestItem = ({ item }: { item: InterestRequest }) => {
    const isReceived = activeTab === "received";
    const statusColor =
      item.status === "ACCEPTED"
        ? Colors.success
        : item.status === "REJECTED"
        ? Colors.error
        : Colors.primary;

    return (
      <View style={styles.card}>
        <View style={styles.cardHeader}>
          <Text style={styles.categoryBadge}>{item.intent_category}</Text>
          <Text style={[styles.statusText, { color: statusColor }]}>{item.status}</Text>
        </View>

        <Text style={styles.intentTitle}>Intent: {item.intent_title}</Text>
        <Text style={styles.intentLocation}>📍 Locality: {item.intent_location}</Text>

        <View style={styles.divider} />

        {/* User profile row (anonymized or revealed depending on backend state) */}
        <View style={styles.userRow}>
          <Image
            source={
              item.profile_picture
                ? { uri: item.profile_picture }
                : require("@/assets/images/react-logo.png")
            }
            style={styles.avatar}
          />
          <View style={styles.userMeta}>
            <Text style={styles.userName}>{item.name}</Text>
            {item.status === "ACCEPTED" ? (
              <>
                <Text style={styles.userDetails}>
                  {item.age ? `${item.age} yrs` : ""} {item.gender ? `• ${item.gender}` : ""}
                </Text>
                {item.locality && <Text style={styles.userDetails}>📍 {item.locality}</Text>}
                {item.bio && <Text style={styles.userBio}>{item.bio}</Text>}
                {item.interests && item.interests.length > 0 && (
                  <View style={styles.interestWrap}>
                    {item.interests.map((interest) => (
                      <View key={interest} style={styles.interestChip}>
                        <Text style={styles.interestText}>{interest}</Text>
                      </View>
                    ))}
                  </View>
                )}
              </>
            ) : (
              <Text style={styles.anonymousWarning}>
                {isReceived 
                  ? "Accept request to reveal their profile details."
                  : "Profile hidden until creator accepts your request."}
              </Text>
            )}
          </View>
        </View>

        {/* Action buttons for received pending requests */}
        {isReceived && item.status === "PENDING" && (
          <View style={styles.actionRow}>
            <TouchableOpacity
              style={styles.rejectBtn}
              onPress={() => handleReject(item.id)}
            >
              <Text style={styles.rejectBtnText}>Decline</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.acceptBtn}
              onPress={() => handleAccept(item.id)}
            >
              <Text style={styles.acceptBtnText}>Accept</Text>
            </TouchableOpacity>
          </View>
        )}

        {/* Chat action button for accepted requests */}
        {item.status === "ACCEPTED" && (
          <View style={styles.actionRow}>
            <TouchableOpacity
              style={styles.chatBtn}
              onPress={() =>
                navigation.navigate("Chat", {
                  requestId: item.id,
                  title: item.intent_title,
                  recipientName: item.name,
                })
              }
            >
              <Text style={styles.chatBtnText}>Chat 💬</Text>
            </TouchableOpacity>
          </View>
        )}
      </View>
    );
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.navigate("Home")} style={styles.backButton}>
          <Text style={styles.backButtonText}>← Home</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Interests</Text>
        <View style={{ width: 60 }} />
      </View>

      {/* TABS CONTAINER */}
      <View style={styles.tabContainer}>
        <TouchableOpacity
          style={[styles.tab, activeTab === "received" && styles.activeTab]}
          onPress={() => setActiveTab("received")}
        >
          <Text style={[styles.tabText, activeTab === "received" && styles.activeTabText]}>
            Received ({receivedRequests.length})
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.tab, activeTab === "sent" && styles.activeTab]}
          onPress={() => setActiveTab("sent")}
        >
          <Text style={[styles.tabText, activeTab === "sent" && styles.activeTabText]}>
            Sent ({sentRequests.length})
          </Text>
        </TouchableOpacity>
      </View>

      {loading ? (
        <View style={styles.center}>
          <ActivityIndicator color={Colors.primary} size="large" />
        </View>
      ) : (
        <FlatList
          data={activeTab === "received" ? receivedRequests : sentRequests}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.listContainer}
          renderItem={renderRequestItem}
          ListEmptyComponent={
            <View style={styles.emptyState}>
              <Text style={styles.emptyText}>No interest requests found.</Text>
            </View>
          }
        />
      )}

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
  tabContainer: {
    flexDirection: "row",
    backgroundColor: Colors.surface,
    borderBottomWidth: 1,
    borderColor: Colors.gray[200],
  },
  tab: {
    flex: 1,
    paddingVertical: Spacing.md,
    alignItems: "center",
    borderBottomWidth: 2,
    borderBottomColor: "transparent",
  },
  activeTab: {
    borderBottomColor: Colors.primary,
  },
  tabText: {
    ...Typography.labelSmall,
    color: Colors.textSecondary,
  },
  activeTabText: {
    color: Colors.primary,
    fontWeight: "700",
  },
  listContainer: {
    padding: Spacing.lg,
  },
  center: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  card: {
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.md,
    padding: Spacing.lg,
    marginBottom: Spacing.md,
    ...Shadows.sm,
  },
  cardHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: Spacing.sm,
  },
  categoryBadge: {
    fontSize: 11,
    fontWeight: "700",
    color: Colors.primaryDark,
    backgroundColor: Colors.primaryLight,
    paddingHorizontal: Spacing.sm,
    paddingVertical: 2,
    borderRadius: BorderRadius.sm,
    overflow: "hidden",
  },
  statusText: {
    fontSize: 12,
    fontWeight: "700",
  },
  intentTitle: {
    ...Typography.labelSmall,
    fontSize: 15,
    color: Colors.text,
    marginBottom: 4,
  },
  intentLocation: {
    fontSize: 12,
    color: Colors.textSecondary,
    marginBottom: Spacing.md,
  },
  divider: {
    height: 1,
    backgroundColor: Colors.gray[200],
    marginBottom: Spacing.md,
  },
  userRow: {
    flexDirection: "row",
    gap: Spacing.md,
    alignItems: "flex-start",
  },
  avatar: {
    width: 44,
    height: 44,
    borderRadius: BorderRadius.full,
    borderWidth: 1.5,
    borderColor: Colors.primary,
  },
  userMeta: {
    flex: 1,
  },
  userName: {
    ...Typography.labelSmall,
    color: Colors.text,
  },
  userDetails: {
    fontSize: 12,
    color: Colors.textSecondary,
    marginTop: 2,
  },
  userBio: {
    ...Typography.bodyMedium,
    color: Colors.text,
    marginTop: Spacing.sm,
    lineHeight: 18,
  },
  anonymousWarning: {
    fontSize: 12,
    fontStyle: "italic",
    color: Colors.gray[400],
    marginTop: 4,
  },
  interestWrap: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: Spacing.xs,
    marginTop: Spacing.sm,
  },
  interestChip: {
    backgroundColor: Colors.primaryLight,
    borderRadius: BorderRadius.full,
    paddingHorizontal: Spacing.sm,
    paddingVertical: 2,
  },
  interestText: {
    color: Colors.primaryDark,
    fontSize: 11,
    fontWeight: "600",
  },
  actionRow: {
    flexDirection: "row",
    justifyContent: "flex-end",
    gap: Spacing.md,
    marginTop: Spacing.lg,
  },
  rejectBtn: {
    paddingVertical: Spacing.sm,
    paddingHorizontal: Spacing.lg,
    borderRadius: BorderRadius.sm,
    borderWidth: 1.5,
    borderColor: Colors.gray[300],
  },
  rejectBtnText: {
    color: Colors.text,
    fontWeight: "600",
  },
  acceptBtn: {
    backgroundColor: Colors.primary,
    paddingVertical: Spacing.sm,
    paddingHorizontal: Spacing.lg,
    borderRadius: BorderRadius.sm,
  },
  acceptBtnText: {
    color: Colors.white,
    fontWeight: "700",
  },
  chatBtn: {
    backgroundColor: Colors.primary,
    paddingVertical: Spacing.sm,
    paddingHorizontal: Spacing.lg,
    borderRadius: BorderRadius.sm,
    alignItems: "center",
    justifyContent: "center",
  },
  chatBtnText: {
    color: Colors.white,
    fontWeight: "700",
  },
  emptyState: {
    paddingTop: Spacing.xxxl,
    alignItems: "center",
  },
  emptyText: {
    color: Colors.textSecondary,
    fontSize: 15,
  },
});
