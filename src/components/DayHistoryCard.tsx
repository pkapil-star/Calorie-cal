import React from "react";
import { StyleSheet, Text, View } from "react-native";
import {
    borderRadius,
    colors,
    fontSizes,
    spacing,
} from "../../constants/theme";
import { DayLog } from "../types/index";
import { formatDisplayDate } from "../utils/dateUtils";

interface DayHistoryCardProps {
  log: DayLog;
}

export const DayHistoryCard = ({ log }: DayHistoryCardProps) => {
  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.date}>{formatDisplayDate(log.date)}</Text>
        <Text style={styles.total}>{log.totalCalories} kcal</Text>
      </View>
      <Text style={styles.entryCount}>
        {log.entries.length} {log.entries.length === 1 ? "item" : "items"}{" "}
        logged
      </Text>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: colors.surfaceElevated,
    padding: spacing.md,
    borderRadius: borderRadius.md,
    marginBottom: spacing.sm,
    borderWidth: 1,
    borderColor: colors.border,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: spacing.xs,
  },
  date: {
    color: colors.textPrimary,
    fontSize: fontSizes.md,
    fontWeight: "600",
  },
  total: {
    color: colors.primary,
    fontSize: fontSizes.md,
    fontWeight: "700",
  },
  entryCount: {
    color: colors.textSecondary,
    fontSize: fontSizes.sm,
  },
});
