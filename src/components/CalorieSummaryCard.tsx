import React from "react";
import { StyleSheet, Text, View } from "react-native";
import {
    borderRadius,
    colors,
    fontSizes,
    shadows,
    spacing,
} from "../../constants/theme";

interface CalorieSummaryCardProps {
  totalCalories: number;
  goal?: number;
}

export const CalorieSummaryCard = ({
  totalCalories,
  goal = 2000,
}: CalorieSummaryCardProps) => {
  const percentage = Math.min((totalCalories / goal) * 100, 100);
  const remaining = Math.max(goal - totalCalories, 0);
  const isOver = totalCalories > goal;

  return (
    <View style={[styles.container, shadows.lg]}>
      <Text style={styles.label}>Today Calories</Text>
      <Text style={[styles.total, isOver && styles.totalOver]}>
        {totalCalories}
      </Text>
      <Text style={styles.unit}>kcal</Text>

      <View style={styles.progressBar}>
        <View
          style={[
            styles.progressFill,
            { width: `${percentage}%` as any },
            isOver && styles.progressOver,
          ]}
        />
      </View>

      <Text style={styles.remaining}>
        {isOver
          ? `${totalCalories - goal} kcal over goal`
          : `${remaining} kcal remaining`}
      </Text>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: colors.surface,
    borderRadius: borderRadius.xl,
    padding: spacing.xl,
    alignItems: "center",
    borderWidth: 1,
    borderColor: colors.border,
    marginBottom: spacing.lg,
  },
  label: {
    color: colors.textSecondary,
    fontSize: fontSizes.sm,
    fontWeight: "500",
    marginBottom: spacing.sm,
    textTransform: "uppercase",
    letterSpacing: 1,
  },
  total: {
    color: colors.textPrimary,
    fontSize: fontSizes.xxxl,
    fontWeight: "800",
    lineHeight: fontSizes.xxxl * 1.1,
  },
  totalOver: {
    color: colors.error,
  },
  unit: {
    color: colors.textSecondary,
    fontSize: fontSizes.md,
    marginBottom: spacing.lg,
  },
  progressBar: {
    width: "100%",
    height: 6,
    backgroundColor: colors.border,
    borderRadius: borderRadius.full,
    overflow: "hidden",
    marginBottom: spacing.sm,
  },
  progressFill: {
    height: "100%",
    backgroundColor: colors.primary,
    borderRadius: borderRadius.full,
  },
  progressOver: {
    backgroundColor: colors.error,
  },
  remaining: {
    color: colors.textSecondary,
    fontSize: fontSizes.sm,
  },
});
