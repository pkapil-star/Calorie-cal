import { useRouter } from "expo-router";
import React, { useState } from "react";
import {
    KeyboardAvoidingView,
    Platform,
    SafeAreaView,
    ScrollView,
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
    spacing,
} from "../../constants/theme";
import { Button } from "../../src/components/Button";
import { InputField } from "../../src/components/InputField";
import { useCalories } from "../../src/hooks/useCalories";
import { validateFoodEntry } from "../../src/utils/validation";

export default function AddFoodScreen() {
  const router = useRouter();
  const { addEntry } = useCalories();

  const [name, setName] = useState("");
  const [calories, setCalories] = useState("");
  const [quantity, setQuantity] = useState("1");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSave = async () => {
    const result = validateFoodEntry(name, calories, quantity);
    if (!result.valid) {
      setError(result.error);
      return;
    }

    setError(null);
    setLoading(true);

    const success = await addEntry(name, Number(calories), Number(quantity));

    setLoading(false);

    if (success) {
      router.push("/index" as any);
    } else {
      setError("Failed to save. Please try again.");
    }
  };

  const handleClear = () => {
    setName("");
    setCalories("");
    setQuantity("1");
    setError(null);
  };

  const totalPreview =
    name && calories && quantity ? Number(calories) * Number(quantity) : null;

  return (
    <SafeAreaView style={styles.safe}>
      <StatusBar barStyle="light-content" backgroundColor={colors.background} />
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === "ios" ? "padding" : "height"}
      >
        <ScrollView
          contentContainerStyle={styles.scroll}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          {/* Header */}
          <View style={styles.header}>
            <TouchableOpacity
              onPress={() => router.back()}
              style={styles.backBtn}
              activeOpacity={0.7}
            >
              <Text style={styles.backText}>← Back</Text>
            </TouchableOpacity>
            <Text style={styles.title}>Add Food</Text>
            <Text style={styles.subtitle}>Log what you ate</Text>
          </View>

          {/* Form */}
          <View style={styles.form}>
            <InputField
              label="Food Name"
              value={name}
              onChangeText={(text) => {
                setName(text);
                setError(null);
              }}
              placeholder="e.g. Chicken Rice"
            />

            <InputField
              label="Calories (per serving)"
              value={calories}
              onChangeText={(text) => {
                setCalories(text);
                setError(null);
              }}
              placeholder="e.g. 350"
              keyboardType="numeric"
            />

            <InputField
              label="Quantity (servings)"
              value={quantity}
              onChangeText={(text) => {
                setQuantity(text);
                setError(null);
              }}
              placeholder="e.g. 1"
              keyboardType="numeric"
            />

            {/* Error */}
            {error && (
              <View style={styles.errorBox}>
                <Text style={styles.errorText}>⚠ {error}</Text>
              </View>
            )}

            {/* Preview */}
            {totalPreview !== null &&
              !isNaN(totalPreview) &&
              totalPreview > 0 && (
                <View style={styles.preview}>
                  <Text style={styles.previewLabel}>Total Calories</Text>
                  <Text style={styles.previewValue}>{totalPreview} kcal</Text>
                </View>
              )}
          </View>

          {/* Actions */}
          <View style={styles.actions}>
            <Button title="Save Food" onPress={handleSave} loading={loading} />
            <Button title="Clear" onPress={handleClear} variant="secondary" />
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: colors.background,
  },
  flex: {
    flex: 1,
  },
  scroll: {
    padding: spacing.lg,
    paddingBottom: spacing.xxl,
  },
  header: {
    marginBottom: spacing.xl,
  },
  backBtn: {
    marginBottom: spacing.md,
  },
  backText: {
    color: colors.primary,
    fontSize: fontSizes.md,
    fontWeight: "500",
  },
  title: {
    color: colors.textPrimary,
    fontSize: fontSizes.xxl,
    fontWeight: "800",
  },
  subtitle: {
    color: colors.textSecondary,
    fontSize: fontSizes.sm,
    marginTop: 2,
  },
  form: {
    marginBottom: spacing.lg,
  },
  errorBox: {
    backgroundColor: "#FF525220",
    borderRadius: borderRadius.md,
    padding: spacing.md,
    marginBottom: spacing.md,
    borderWidth: 1,
    borderColor: colors.error,
  },
  errorText: {
    color: colors.error,
    fontSize: fontSizes.sm,
    fontWeight: "500",
  },
  preview: {
    backgroundColor: colors.surfaceElevated,
    borderRadius: borderRadius.md,
    padding: spacing.md,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    borderWidth: 1,
    borderColor: colors.primary + "40",
    marginTop: spacing.xs,
  },
  previewLabel: {
    color: colors.textSecondary,
    fontSize: fontSizes.sm,
    fontWeight: "500",
  },
  previewValue: {
    color: colors.primary,
    fontSize: fontSizes.lg,
    fontWeight: "700",
  },
  actions: {
    gap: spacing.sm,
  },
});
