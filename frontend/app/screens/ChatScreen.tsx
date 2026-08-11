import React, { useEffect, useState, useRef } from "react";
import {
  StyleSheet,
  Text,
  View,
  TextInput,
  TouchableOpacity,
  FlatList,
  KeyboardAvoidingView,
  Platform,
  ActivityIndicator,
  Image,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useAppDispatch, useAppSelector } from "@/redux/hooks";
import {
  fetchMessagesThunk,
  sendMessageThunk,
  clearMessages,
} from "@/redux/slices/chatSlice";
import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import type { RootStackParamList } from "../navigation";
import { Colors, Spacing, Typography, BorderRadius, Shadows } from "@/constants/design";

type Props = NativeStackScreenProps<RootStackParamList, "Chat">;

export default function ChatScreen({ route, navigation }: Props) {
  const { requestId, title, recipientName } = route.params;
  const dispatch = useAppDispatch();
  
  const currentUser = useAppSelector((state) => state.auth.user);
  const { messages, loading, sending } = useAppSelector((state) => state.chat);
  
  const [inputText, setInputText] = useState("");
  const flatListRef = useRef<FlatList>(null);

  // Fetch latest requests and intents to ensure we have current status
  useEffect(() => {
    dispatch(fetchReceivedInterests());
    dispatch(fetchSentInterests());
  }, [dispatch]);

  const { receivedRequests, sentRequests } = useAppSelector((state) => state.interests);
  const interestRequest = receivedRequests.find((r) => r.id === requestId) || sentRequests.find((r) => r.id === requestId);
  const intents = useAppSelector((state) => state.intents.intents);
  const matchingIntent = intents.find((i) => i.id === interestRequest?.intent_id);

  // Determine chat status
  let chatStatus: "PENDING" | "ACCEPTED" | "REJECTED" | "BLOCKED" | "EXPIRED" | "AVAILABLE" = "AVAILABLE";
  let statusMessage = "Chat available. You can now plan details.";

  if (interestRequest) {
    if (interestRequest.status === "PENDING") {
      chatStatus = "PENDING";
      statusMessage = "Request Pending · Chat Locked";
    } else if (interestRequest.status === "REJECTED") {
      chatStatus = "REJECTED";
      statusMessage = "Request Declined · Chat Disabled";
    } else if (interestRequest.status === "ACCEPTED") {
      chatStatus = "AVAILABLE";
      statusMessage = "Accepted Request · Chat Enabled";
    }
  }

  // Check if intent is expired
  if (matchingIntent && (matchingIntent.isCompleted || (matchingIntent.expiresAt && new Date(matchingIntent.expiresAt) < new Date()))) {
    chatStatus = "EXPIRED";
    statusMessage = "Intent Expired · Chat Disabled";
  }

  // Check if blocked or forbidden via API error
  if (error && (error.toLowerCase().includes("block") || error.toLowerCase().includes("authorize") || error.toLowerCase().includes("forbidden"))) {
    chatStatus = "BLOCKED";
    statusMessage = "Blocked User · Chat Disabled";
  }

  const isChatDisabled = chatStatus !== "AVAILABLE";

  const handleSend = () => {
    if (!inputText.trim() || sending || isChatDisabled) return;
    const textToSend = inputText.trim();
    setInputText("");

    // Optimistic Update
    const { addOptimisticMessage } = require("@/redux/slices/chatSlice");
    const tempMessage = {
      id: `temp_${Date.now()}`,
      interest_request_id: requestId,
      sender_id: currentUser?.id || "",
      message: textToSend,
      created_at: new Date().toISOString(),
      sender_name: currentUser?.name || "Me",
      sender_profile_picture: currentUser?.profile_picture,
    };
    dispatch(addOptimisticMessage(tempMessage));
    scrollToBottom();

    dispatch(sendMessageThunk({ requestId, message: textToSend }))
      .unwrap()
      .then(() => {
        scrollToBottom();
      });
  };

  const formatTime = (dateString: string) => {
    try {
      const date = new Date(dateString);
      return date.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
    } catch (e) {
      return "";
    }
  };

  const renderMessageItem = ({ item }: { item: any }) => {
    const isMe = item.sender_id === currentUser?.id;
    const isTemp = String(item.id).startsWith("temp_");
    
    return (
      <View style={[styles.messageRow, isMe ? styles.myRow : styles.otherRow]}>
        {!isMe && (
          <View style={styles.avatarContainer}>
            {item.sender_profile_picture ? (
              <Image source={{ uri: item.sender_profile_picture }} style={styles.avatar} />
            ) : (
              <View style={styles.avatarPlaceholder}>
                <Text style={styles.avatarPlaceholderText}>
                  {item.sender_name ? item.sender_name.charAt(0).toUpperCase() : "?"}
                </Text>
              </View>
            )}
          </View>
        )}
        <View style={styles.bubbleContainer}>
          {!isMe && <Text style={styles.senderName}>{item.sender_name}</Text>}
          <View style={[styles.bubble, isMe ? styles.myBubble : styles.otherBubble, isTemp && { opacity: 0.7 }]}>
            <Text style={[styles.messageText, isMe ? styles.myText : styles.otherText]}>
              {item.message}
            </Text>
            <Text style={[styles.timeText, isMe ? styles.myTimeText : styles.otherTimeText]}>
              {isTemp ? "Sending..." : formatTime(item.created_at)}
            </Text>
          </View>
        </View>
      </View>
    );
  };

  // Status banner styling based on type
  const getBannerStyle = () => {
    switch (chatStatus) {
      case "PENDING":
        return styles.pendingBanner;
      case "REJECTED":
      case "BLOCKED":
        return styles.disabledBanner;
      case "EXPIRED":
        return styles.expiredBanner;
      case "AVAILABLE":
      default:
        return styles.activeBanner;
    }
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
          <Text style={styles.backButtonText}>← Back</Text>
        </TouchableOpacity>
        <View style={styles.headerTitleContainer}>
          <Text style={styles.headerTitle} numberOfLines={1}>
            {recipientName}
          </Text>
          <Text style={styles.headerSubtitle} numberOfLines={1}>
            Intent: {title}
          </Text>
        </View>
        <View style={{ width: 60 }} />
      </View>

      {/* Status Alert Banner */}
      <View style={[styles.statusBanner, getBannerStyle()]}>
        <Text style={styles.statusBannerText}>{statusMessage}</Text>
      </View>

      {/* Message List */}
      <KeyboardAvoidingView
        style={styles.keyboardAvoid}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
        keyboardVerticalOffset={Platform.OS === "ios" ? 90 : 0}
      >
        {loading && messages.length === 0 ? (
          <View style={styles.center}>
            <ActivityIndicator size="large" color={Colors.primary} />
            <Text style={styles.loadingText}>Connecting to chat...</Text>
          </View>
        ) : (
          <FlatList
            ref={flatListRef}
            data={messages}
            keyExtractor={(item) => item.id}
            renderItem={renderMessageItem}
            contentContainerStyle={styles.listContent}
            onContentSizeChange={scrollToBottom}
            onLayout={scrollToBottom}
            ListEmptyComponent={
              <View style={styles.emptyContainer}>
                <Text style={styles.emptyTitle}>No messages yet</Text>
                <Text style={styles.emptySubtitle}>
                  Say hello to start planning your shared intent!
                </Text>
              </View>
            }
          />
        )}

        {/* Input area */}
        <View style={[styles.inputArea, isChatDisabled && styles.inputAreaDisabled]}>
          <TextInput
            style={[styles.input, isChatDisabled && styles.inputDisabled]}
            placeholder={isChatDisabled ? "Chat is disabled" : "Type a message..."}
            placeholderTextColor={Colors.gray[400]}
            value={inputText}
            onChangeText={setInputText}
            multiline
            maxLength={1000}
            editable={!isChatDisabled}
          />
          <TouchableOpacity
            style={[
              styles.sendBtn,
              (!inputText.trim() || isChatDisabled) && styles.sendBtnDisabled,
            ]}
            onPress={handleSend}
            disabled={!inputText.trim() || sending || isChatDisabled}
          >
            {sending ? (
              <ActivityIndicator size="small" color={Colors.white} />
            ) : (
              <Text style={styles.sendBtnText}>Send</Text>
            )}
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>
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
  headerTitleContainer: {
    flex: 1,
    alignItems: "center",
  },
  headerTitle: {
    ...Typography.h4,
    color: Colors.text,
    fontSize: 16,
  },
  headerSubtitle: {
    fontSize: 12,
    color: Colors.textSecondary,
    marginTop: 2,
  },
  keyboardAvoid: {
    flex: 1,
  },
  center: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  loadingText: {
    marginTop: Spacing.md,
    color: Colors.textSecondary,
    fontSize: 14,
  },
  listContent: {
    padding: Spacing.lg,
    paddingBottom: Spacing.xxl,
  },
  messageRow: {
    flexDirection: "row",
    marginBottom: Spacing.md,
    maxWidth: "80%",
  },
  myRow: {
    alignSelf: "flex-end",
    flexDirection: "row-reverse",
  },
  otherRow: {
    alignSelf: "flex-start",
  },
  avatarContainer: {
    marginRight: Spacing.sm,
    justifyContent: "flex-end",
  },
  avatar: {
    width: 32,
    height: 32,
    borderRadius: BorderRadius.full,
  },
  avatarPlaceholder: {
    width: 32,
    height: 32,
    borderRadius: BorderRadius.full,
    backgroundColor: Colors.primaryLight,
    alignItems: "center",
    justifyContent: "center",
  },
  avatarPlaceholderText: {
    color: Colors.primaryDark,
    fontWeight: "700",
    fontSize: 12,
  },
  bubbleContainer: {
    flexDirection: "column",
  },
  senderName: {
    fontSize: 11,
    color: Colors.textSecondary,
    marginBottom: 2,
    marginLeft: 4,
  },
  bubble: {
    borderRadius: BorderRadius.md,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    ...Shadows.sm,
  },
  myBubble: {
    backgroundColor: Colors.primary,
    borderBottomRightRadius: 2,
  },
  otherBubble: {
    backgroundColor: Colors.surface,
    borderBottomLeftRadius: 2,
  },
  messageText: {
    ...Typography.bodyMedium,
    lineHeight: 18,
  },
  myText: {
    color: Colors.white,
  },
  otherText: {
    color: Colors.text,
  },
  timeText: {
    fontSize: 9,
    marginTop: 4,
    alignSelf: "flex-end",
  },
  myTimeText: {
    color: "rgba(255, 255, 255, 0.7)",
  },
  otherTimeText: {
    color: Colors.textTertiary,
  },
  emptyContainer: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingTop: 80,
  },
  emptyTitle: {
    ...Typography.h4,
    color: Colors.textSecondary,
    marginBottom: Spacing.xs,
  },
  emptySubtitle: {
    fontSize: 13,
    color: Colors.textTertiary,
    textAlign: "center",
    paddingHorizontal: Spacing.xxl,
  },
  inputArea: {
    flexDirection: "row",
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.md,
    backgroundColor: Colors.surface,
    borderTopWidth: 1,
    borderColor: Colors.gray[200],
    alignItems: "center",
    gap: Spacing.md,
  },
  input: {
    flex: 1,
    backgroundColor: Colors.background,
    borderRadius: BorderRadius.xl,
    paddingHorizontal: Spacing.lg,
    paddingVertical: Platform.OS === "ios" ? Spacing.sm : Spacing.xs,
    maxHeight: 100,
    ...Typography.bodyMedium,
    color: Colors.text,
  },
  sendBtn: {
    backgroundColor: Colors.primary,
    borderRadius: BorderRadius.full,
    paddingVertical: Spacing.sm,
    paddingHorizontal: Spacing.lg,
    alignItems: "center",
    justifyContent: "center",
  },
  sendBtnDisabled: {
    backgroundColor: Colors.gray[300],
  },
  sendBtnText: {
    color: Colors.white,
    fontWeight: "700",
    fontSize: 14,
  },
  statusBanner: {
    paddingVertical: Spacing.sm,
    paddingHorizontal: Spacing.lg,
    alignItems: "center",
    justifyContent: "center",
  },
  statusBannerText: {
    fontSize: 13,
    fontWeight: "700",
    color: Colors.text,
  },
  pendingBanner: {
    backgroundColor: Colors.gray[200],
  },
  activeBanner: {
    backgroundColor: Colors.successLight,
  },
  disabledBanner: {
    backgroundColor: Colors.errorLight,
  },
  expiredBanner: {
    backgroundColor: Colors.warningLight,
  },
  inputAreaDisabled: {
    backgroundColor: Colors.gray[100],
  },
  inputDisabled: {
    backgroundColor: Colors.gray[200],
    color: Colors.gray[400],
  },
});
