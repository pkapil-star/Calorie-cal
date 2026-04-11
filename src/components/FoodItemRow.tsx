import React from "react";
import { StyleSheet, Text, TouchableOpacity, View } from "react-native";
import {
    borderRadius,
    colors,
    fontSizes,
    spacing,
} from "../../constants/theme";
import { FoodEntry } from "../types/index";

interface FoodItemRowProps {
  item: FoodEntry;
  onDelete: (id: string) => void;
}

export const FoodItemRow = ({ item, onDelete }: FoodItemRowProps) => {
  return (
    <View style={styles.container}>
      <View style={styles.left}>
        <Text style={styles.name}>{item.name}</Text>
        <Text style={styles.meta}>
          {item.calories} kcal × {item.quantity}
        </Text>
      </View>
      <View style={styles.right}>
        <Text style={styles.total}>{item.totalCalories} kcal</Text>
        <TouchableOpacity
          onPress={() => onDelete(item.id)}
          style={styles.deleteBtn}
          activeOpacity={0.7}
        >
          <Text style={styles.deleteText}>✕</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    backgroundColor: colors.surfaceElevated,
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.md,
    borderRadius: borderRadius.md,
    marginBottom: spacing.sm,
    borderWidth: 1,
    borderColor: colors.border,
  },
  left: {
    flex: 1,
  },
  name: {
    color: colors.textPrimary,
    fontSize: fontSizes.md,
    fontWeight: "600",
    marginBottom: 2,
  },
  meta: {
    color: colors.textSecondary,
    fontSize: fontSizes.sm,
  },
  right: {
    alignItems: "flex-end",
    gap: spacing.xs,
  },
  total: {
    color: colors.primary,
    fontSize: fontSizes.md,
    fontWeight: "700",
  },
  deleteBtn: {
    padding: spacing.xs,
  },
  deleteText: {
    color: colors.textMuted,
    fontSize: fontSizes.sm,
  },
});
