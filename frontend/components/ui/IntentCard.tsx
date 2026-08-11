import React, { useEffect, useState } from "react";
import { Pressable, StyleSheet, Text, View, Image, TouchableOpacity } from "react-native";
import { Colors, Spacing, Typography, BorderRadius, Shadows } from "@/constants/design";

type IntentProps = {
  category: string;
  distance: string;
  timePosted: string;
  title?: string;
  description: string;
  interested: number;
  onPressInterested: () => void;
  isUserOwned?: boolean;
  isCompleted?: boolean;
  onEdit?: () => void;
  onDelete?: () => void;
  onMarkCompleted?: () => void;
  
  // Phase 3 attributes
  expiresAt?: string;
  creatorName?: string;
  creatorProfilePicture?: string | null;
  creatorId?: string;
  onReportUser?: (creatorId: string, name: string) => void;
  onBlockUser?: (creatorId: string) => void;
};

const getCategoryEmoji = (category: string): string => {
  switch (category) {
    case "Food Sharing":
      return "🍕";
    case "Delivery Sharing":
      return "📦";
    case "Roommate":
      return "🏠";
    case "Cab Sharing":
      return "🚗";
    case "Study Partner":
      return "📚";
    case "Gym Partner":
      return "💪";
    default:
      return "✨";
  }
};

export default function IntentCard({
  category,
  distance,
  timePosted,
  title,
  description,
  interested,
  onPressInterested,
  isUserOwned,
  isCompleted,
  onEdit,
  onDelete,
  onMarkCompleted,
  expiresAt,
  creatorName,
  creatorProfilePicture,
  creatorId,
  onReportUser,
  onBlockUser,
}: IntentProps) {
  const [timeLeft, setTimeLeft] = useState<string>("");

  // Countdown timer for expiry
  useEffect(() => {
    if (!expiresAt || isCompleted) return;

    const calculateTimeLeft = () => {
      const difference = +new Date(expiresAt) - +new Date();
      if (difference <= 0) {
        setTimeLeft("Expired");
        return;
      }

      const hours = Math.floor(difference / (1000 * 60 * 60));
      const minutes = Math.floor((difference / 1000 / 60) % 60);

      if (hours > 0) {
        setTimeLeft(`Expires In: ${hours}h${minutes > 0 ? " " + minutes + "m" : ""}`);
      } else {
        setTimeLeft(`Expires In: ${minutes}m`);
      }
    };

    calculateTimeLeft();
    const interval = setInterval(calculateTimeLeft, 60000); // Update every minute
    return () => clearInterval(interval);
  }, [expiresAt, isCompleted]);

  const isAnonymous = creatorName?.startsWith("Anonymous");

  return (
    <View style={[styles.card, isCompleted && styles.completedCard]}>
      {/* Creator Info Header Row */}
      {creatorName && (
        <View style={styles.creatorHeader}>
          <Image
            source={
              creatorProfilePicture
                ? { uri: creatorProfilePicture }
                : require("@/assets/images/react-logo.png")
            }
            style={styles.creatorAvatar}
          />
          <View style={styles.creatorMeta}>
            <Text style={[styles.creatorName, isAnonymous && styles.anonymousName]}>
              {creatorName}
            </Text>
            {timeLeft ? <Text style={styles.expiryText}>⏳ {timeLeft}</Text> : null}
          </View>

          {/* Safety Buttons (Report/Block) for non-owned cards */}
          {!isUserOwned && creatorId && (
            <View style={styles.safetyActions}>
              {onReportUser && (
                <TouchableOpacity onPress={() => onReportUser(creatorId, creatorName)} style={styles.safetyBtn}>
                  <Text style={styles.reportEmoji}>🚩</Text>
                </TouchableOpacity>
              )}
              {onBlockUser && (
                <TouchableOpacity onPress={() => onBlockUser(creatorId)} style={styles.safetyBtn}>
                  <Text style={styles.blockEmoji}>🚫</Text>
                </TouchableOpacity>
              )}
            </View>
          )}
        </View>
      )}

      <View style={styles.topRow}>
        <View style={styles.categoryRow}>
          <Text style={styles.categoryEmoji}>{getCategoryEmoji(category)}</Text>
          <View style={styles.categoryPill}>
            <Text style={styles.categoryText}>{category}</Text>
          </View>
        </View>
        <View style={styles.metaRow}>
          <Text style={styles.metaText}>{distance}</Text>
          <Text style={styles.metaSeparator}>·</Text>
          <Text style={styles.metaText}>{timePosted}</Text>
        </View>
      </View>

      {title && <Text style={styles.title}>{title}</Text>}
      <Text style={styles.description}>{description}</Text>

      {isUserOwned ? (
        <View style={styles.ownerActions}>
          {!isCompleted && onMarkCompleted && (
            <Pressable style={[styles.actionBtn, styles.completeBtn]} onPress={onMarkCompleted}>
              <Text style={styles.completeBtnText}>✓ Complete</Text>
            </Pressable>
          )}
          {!isCompleted && onEdit && (
            <Pressable style={[styles.actionBtn, styles.editBtn]} onPress={onEdit}>
              <Text style={styles.editBtnText}>Edit</Text>
            </Pressable>
          )}
          {onDelete && (
            <Pressable style={[styles.actionBtn, styles.deleteBtn]} onPress={onDelete}>
              <Text style={styles.deleteBtnText}>Delete</Text>
            </Pressable>
          )}
        </View>
      ) : (
        <Pressable
          style={[styles.interestedButton, isCompleted && styles.disabledBtn]}
          onPress={onPressInterested}
          disabled={isCompleted}
        >
          <Text style={styles.interestedLabel}>
            {isCompleted ? "Completed" : `Interested (${interested})`}
          </Text>
        </Pressable>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: Colors.white,
    borderRadius: BorderRadius.lg,
    padding: Spacing.lg,
    marginBottom: Spacing.lg,
    ...Shadows.sm,
  },
  completedCard: {
    opacity: 0.65,
    backgroundColor: Colors.gray[100],
  },
  creatorHeader: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: Spacing.md,
    borderBottomWidth: 1,
    borderColor: Colors.gray[100],
    paddingBottom: Spacing.sm,
  },
  creatorAvatar: {
    width: 32,
    height: 32,
    borderRadius: BorderRadius.full,
    marginRight: Spacing.sm,
    borderWidth: 1,
    borderColor: Colors.primary,
  },
  creatorMeta: {
    flex: 1,
  },
  creatorName: {
    fontSize: 13,
    fontWeight: "700",
    color: Colors.text,
  },
  anonymousName: {
    color: Colors.textSecondary,
    fontStyle: "italic",
  },
  expiryText: {
    fontSize: 11,
    color: Colors.gray[500],
    marginTop: 2,
  },
  safetyActions: {
    flexDirection: "row",
    gap: Spacing.xs,
  },
  safetyBtn: {
    padding: 6,
    borderRadius: BorderRadius.sm,
    backgroundColor: Colors.gray[100],
  },
  reportEmoji: {
    fontSize: 12,
  },
  blockEmoji: {
    fontSize: 12,
  },
  topRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: Spacing.md,
  },
  categoryRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.xs,
  },
  categoryEmoji: {
    fontSize: 18,
  },
  categoryPill: {
    backgroundColor: Colors.primaryLight,
    borderRadius: BorderRadius.full,
    paddingHorizontal: Spacing.md,
    paddingVertical: 4,
  },
  categoryText: {
    color: Colors.primaryDark,
    fontSize: 12,
    fontWeight: "700",
  },
  metaRow: {
    flexDirection: "row",
    alignItems: "center",
  },
  metaText: {
    color: Colors.textSecondary,
    fontSize: 12,
  },
  metaSeparator: {
    color: Colors.textSecondary,
    marginHorizontal: Spacing.xs,
    fontSize: 12,
  },
  title: {
    ...Typography.label,
    fontSize: 16,
    color: Colors.text,
    marginBottom: Spacing.xs,
  },
  description: {
    ...Typography.bodyMedium,
    color: Colors.textSecondary,
    marginBottom: Spacing.lg,
    lineHeight: 20,
  },
  interestedButton: {
    backgroundColor: Colors.primary,
    borderRadius: BorderRadius.md,
    paddingVertical: Spacing.md,
    alignItems: "center",
  },
  disabledBtn: {
    backgroundColor: Colors.gray[400],
  },
  interestedLabel: {
    color: Colors.white,
    fontWeight: "700",
    fontSize: 15,
  },
  ownerActions: {
    flexDirection: "row",
    gap: Spacing.sm,
    justifyContent: "flex-end",
  },
  actionBtn: {
    paddingVertical: Spacing.sm,
    paddingHorizontal: Spacing.lg,
    borderRadius: BorderRadius.md,
    justifyContent: "center",
    alignItems: "center",
    minWidth: 80,
  },
  completeBtn: {
    backgroundColor: Colors.success,
  },
  completeBtnText: {
    color: Colors.white,
    fontWeight: "700",
    fontSize: 13,
  },
  editBtn: {
    backgroundColor: Colors.gray[100],
    borderWidth: 1,
    borderColor: Colors.gray[300],
  },
  editBtnText: {
    color: Colors.text,
    fontWeight: "700",
    fontSize: 13,
  },
  deleteBtn: {
    backgroundColor: Colors.errorLight,
  },
  deleteBtnText: {
    color: Colors.error,
    fontWeight: "700",
    fontSize: 13,
  },
});
