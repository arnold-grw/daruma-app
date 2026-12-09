// Content of the bottom sheet in the profile: which daruma the home screen widget shows.
import { Text } from "@/components/typography";
import { getDarumaColor } from "@/constants/daruma_colors";
import useTheme from "@/constants/theme";
import { useDarumaStore } from "@/store/daruma_store";
import { useWidgetStore } from "@/store/widget_store";
import { Daruma } from "@/types/daruma";
import { useTranslation } from "react-i18next";
import { Pressable, ScrollView, View } from "react-native";

// size of the color dot in front of each goal
const DOT_SIZE = 18;
// the list scrolls when it is higher than this
const MAX_LIST_HEIGHT = 380;

// open ones first (newest first), then completed, then overdue
function sortForPicker(darumas: Daruma[]) {
  const group = (d: Daruma) => (d.isFailed ? 2 : d.isCompleted ? 1 : 0);
  return [...darumas].sort((a, b) =>
    group(a) - group(b) || new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
}

export function WidgetPickerContent({ onClose }: { onClose: () => void }) {
  const { colors } = useTheme();
  const { t } = useTranslation();
  const darumas = useDarumaStore((s) => s.darumas);
  const selectedId = useWidgetStore((s) => s.selectedId);
  const select = useWidgetStore((s) => s.select);

  const choose = (id: string | null) => {
    void select(id);
    onClose();
  };

  const row = (key: string, selected: boolean, onPress: () => void, label: string, sub?: string, dot?: string) => (
    <Pressable
      key={key}
      onPress={onPress}
      style={{
        flexDirection: "row", alignItems: "center", gap: 12, padding: 14, borderRadius: 12,
        borderWidth: 2, borderColor: selected ? colors.primary : colors.textSecondary,
      }}
    >
      {dot && <View style={{ width: DOT_SIZE, height: DOT_SIZE, borderRadius: DOT_SIZE / 2, backgroundColor: dot }} />}
      <View style={{ flex: 1 }}>
        <Text numberOfLines={1} style={{ color: colors.text, fontSize: 16 }}>{label}</Text>
        {sub && <Text style={{ color: colors.textSecondary, fontSize: 13 }}>{sub}</Text>}
      </View>
      {selected && <Text style={{ color: colors.primary, fontSize: 18 }}>✓</Text>}
    </Pressable>
  );

  return (
    <View style={{ gap: 12, paddingBottom: 150 }}>
      {/* paddingRight: the title must not run under the ✕ of the sheet (like the reset warning in the profile) */}
      <View style={{ gap: 4 }}>
        <Text style={{ color: colors.text, fontSize: 18, paddingRight: 30 }}>{t("widget.choose_title")}</Text>
        <Text style={{ color: colors.textSecondary }}>{t("widget.choose_text")}</Text>
      </View>
      <ScrollView style={{ maxHeight: MAX_LIST_HEIGHT }} contentContainerStyle={{ gap: 8 }}>
        {row("auto", selectedId === null, () => choose(null), t("widget.automatic"), t("widget.automatic_text"))}
        {sortForPicker(darumas).map((d) =>
          row(
            d.id,
            selectedId === d.id,
            () => choose(d.id),
            d.goal,
            d.isFailed ? t("archive.overdue") : d.isCompleted ? t("archive.completed") : undefined,
            getDarumaColor(d.color).hex,
          ))}
      </ScrollView>
    </View>
  );
}
