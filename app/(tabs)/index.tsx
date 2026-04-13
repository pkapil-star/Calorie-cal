import { useRouter } from "expo-router";
import React from "react";
import {
  ActivityIndicator,
  FlatList,
  SafeAreaView,
  StatusBar,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import {
  borderRadius,
  colors,
  fontSizes,
  shadows,
  spacing,
} from "../../constants/theme";
import { CalorieSummaryCard } from "../../src/components/CalorieSummaryCard";
import { FoodItemRow } from "../../src/components/FoodItemRow";
import { useCalories } from "../../src/hooks/useCalories";

export default function HomeScreen() {
  const { entries, totalCalories, loading, removeEntry } = useCalories();
  const router = useRouter();

  if (loading) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator color={colors.primary} size="large" />
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.safe}>
      <StatusBar barStyle="light-content" backgroundColor={colors.background} />
      <View style={styles.container}>
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.greeting}>Today</Text>
          <Text style={styles.subtitle}>Track your calories</Text>
        </View>

        {/* Summary Card */}
        <CalorieSummaryCard totalCalories={totalCalories} />

        {/* Food List Header */}
        <View style={styles.listHeader}>
          <Text style={styles.listTitle}>
            {entries.length > 0
              ? `${entries.length} items logged`
              : "No food logged yet"}
          </Text>
        </View>

        {/* Food List */}
        <FlatList
          data={entries}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => (
            <FoodItemRow item={item} onDelete={removeEntry} />
          )}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.listContent}
          ListEmptyComponent={
            <View style={styles.emptyState}>
              <Text style={styles.emptyIcon}>🍽️</Text>
              <Text style={styles.emptyText}>Nothing logged yet</Text>
              <Text style={styles.emptySubtext}>
                Tap + to add your first meal
              </Text>
            </View>
          }
        />

        {/* FAB */}
        <TouchableOpacity
          style={[styles.fab, shadows.lg]}
          onPress={() => router.push("/add" as any)}
          activeOpacity={0.85}
        >
          <Text style={styles.fabIcon}>+</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: colors.background,
  },
  centered: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: colors.background,
  },
  container: {
    flex: 1,
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.lg,
  },
  header: {
    marginBottom: spacing.lg,
  },
  greeting: {
    color: colors.textPrimary,
    fontSize: fontSizes.xxl,
    fontWeight: "800",
  },
  subtitle: {
    color: colors.textSecondary,
    fontSize: fontSizes.sm,
    marginTop: 2,
  },
  listHeader: {
    marginBottom: spacing.sm,
  },
  listTitle: {
    color: colors.textSecondary,
    fontSize: fontSizes.sm,
    fontWeight: "500",
    textTransform: "uppercase",
    letterSpacing: 0.8,
  },
  listContent: {
    paddingBottom: 100,
  },
  emptyState: {
    alignItems: "center",
    paddingTop: spacing.xxl,
  },
  emptyIcon: {
    fontSize: 48,
    marginBottom: spacing.md,
  },
  emptyText: {
    color: colors.textSecondary,
    fontSize: fontSizes.lg,
    fontWeight: "600",
    marginBottom: spacing.xs,
  },
  emptySubtext: {
    color: colors.textMuted,
    fontSize: fontSizes.sm,
  },
  fab: {
    position: "absolute",
    bottom: spacing.xl,
    right: spacing.lg,
    width: 60,
    height: 60,
    borderRadius: borderRadius.full,
    backgroundColor: colors.primary,
    alignItems: "center",
    justifyContent: "center",
  },
  fabIcon: {
    color: colors.textPrimary,
    fontSize: 32,
    fontWeight: "300",
    lineHeight: 36,
  },
});
