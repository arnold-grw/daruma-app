// How to add the home screen widget, one page per system (?os=android | ios).
// The profile opens the page of the own system; the button under the last step switches to the other one.
import BottomActionBar from "@/components/action_bar";
import { BACK_ICON_SIZE, ChevronLeftIcon } from "@/components/icons/button_icons";
import { Text } from "@/components/typography";
import { NAVIGATION } from "@/constants/navigation";
import useTheme from "@/constants/theme";
import { safeBack } from "@/utils/navigation";
import { router, useLocalSearchParams } from "expo-router";
import { useTranslation } from "react-i18next";
import { Pressable, ScrollView, View } from "react-native";

// back arrow at the top left: distance from the top and the side (same as in the daruma view)
const TOP_ROW_TOP = 42;
const TOP_ROW_SIDE = 30;
// space above the title, so it starts below the back arrow
const TITLE_TOP = 100;
// gap between the steps, and size of the round step numbers
const STEP_GAP = 18;
const NUMBER_SIZE = 32;

export default function WidgetTutorial() {
  const { colors } = useTheme();
  const { t } = useTranslation();
  const { os: osParam } = useLocalSearchParams<{ os?: string }>();
  const os = osParam === "ios" ? "ios" : "android";
  const other = os === "ios" ? "android" : "ios";
  const steps = t(`widget.tutorial.${os}.steps`, { returnObjects: true }) as string[];

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <ScrollView contentContainerStyle={{ paddingTop: TITLE_TOP, paddingHorizontal: 30, paddingBottom: 30, gap: STEP_GAP }}>
        <Text style={{ color: colors.text, fontSize: 26 }}>{t(`widget.tutorial.${os}.title`)}</Text>

        {steps.map((step, index) => (
          <View key={index} style={{ flexDirection: "row", gap: 14, alignItems: "flex-start" }}>
            <View style={{ width: NUMBER_SIZE, height: NUMBER_SIZE, borderRadius: NUMBER_SIZE / 2, backgroundColor: colors.primary, justifyContent: "center", alignItems: "center" }}>
              <Text style={{ color: colors.background, fontSize: 16 }}>{index + 1}</Text>
            </View>
            <Text style={{ flex: 1, color: colors.text, fontSize: 17, lineHeight: 24, paddingTop: 3 }}>{step}</Text>
          </View>
        ))}

        <Text style={{ color: colors.textSecondary, fontSize: 15, lineHeight: 21 }}>{t(`widget.tutorial.${os}.tip`)}</Text>

        {/* the same page for the other system (replaces the parameter, so back still leads to the profile) */}
        <Pressable
          onPress={() => router.setParams({ os: other })}
          style={{ marginTop: 8, padding: 14, borderRadius: 12, borderWidth: 2, borderColor: colors.text }}
        >
          <Text style={{ color: colors.text, fontSize: 16, textAlign: "center" }}>{t(`widget.tutorial.switch_to_${other}`)}</Text>
        </Pressable>
      </ScrollView>

      {NAVIGATION.backButtonTop && (
        <Pressable onPress={() => safeBack()} hitSlop={12} style={{ position: "absolute", top: TOP_ROW_TOP, left: TOP_ROW_SIDE }}>
          <ChevronLeftIcon color={colors.text} size={BACK_ICON_SIZE} />
        </Pressable>
      )}

      <BottomActionBar showConfirm={false} cancelLabel={t("common.return")} onConfirm={() => {}} />
    </View>
  );
}
