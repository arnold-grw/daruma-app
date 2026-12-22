// Which daruma the home screen widget shows: a preview of the widget in the middle, the choices below it.
// A tap in the list selects right away, the preview follows; back leads to the profile.
import BottomActionBar from "@/components/action_bar";
import { BACK_ICON_SIZE, ChevronLeftIcon } from "@/components/icons/button_icons";
import { Text } from "@/components/typography";
import { WidgetPickerList } from "@/components/widget/widget_picker";
import { CORNER_RATIO, WidgetDarumaView, WidgetEmptyView } from "@/components/widget/widget_views";
import { NAVIGATION } from "@/constants/navigation";
import useTheme, { shadowStyle } from "@/constants/theme";
import { getWidgetDaruma } from "@/domain/widget_domain";
import { useDarumaStore } from "@/store/daruma_store";
import { useWidgetStore } from "@/store/widget_store";
import { safeBack } from "@/utils/navigation";
import { router } from "expo-router";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Pressable, ScrollView, useWindowDimensions, View } from "react-native";

// back arrow at the top left: distance from the top and the side (same as in the tutorial)
const TOP_ROW_TOP = 42;
const TOP_ROW_SIDE = 30;
// space above the title, so it starts below the back arrow
const TITLE_TOP = 90;
// preview: share of the screen width, largest size (tablets) and largest share of the free height (small phones)
const PREVIEW_WIDTH_RATIO = 0.5;
const PREVIEW_MAX_SIZE = 260;
const PREVIEW_HEIGHT_RATIO = 0.4;
// space above and below the preview
const PREVIEW_GAP = 24;
const SIDE_PADDING = 30;

export default function WidgetPicker() {
  const { colors, shadows } = useTheme();
  const { t } = useTranslation();
  const { width: windowWidth } = useWindowDimensions();
  const [areaHeight, setAreaHeight] = useState(0);
  const darumas = useDarumaStore((s) => s.darumas);
  const selectedId = useWidgetStore((s) => s.selectedId);
  // the same daruma the widget shows (with "automatic" the one the fallback picks)
  const daruma = getWidgetDaruma(darumas, selectedId);

  // as large as the width allows, but smaller on short screens so the list keeps room
  const fitsWidth = Math.min(windowWidth * PREVIEW_WIDTH_RATIO, PREVIEW_MAX_SIZE);
  const previewSize = areaHeight > 0 ? Math.min(fitsWidth, areaHeight * PREVIEW_HEIGHT_RATIO) : fitsWidth;

  // like a tap on the widget itself: the shown daruma, or a new one when there is none
  const openPreview = () => {
    if (daruma) router.push({ pathname: "/daruma/view", params: { darumaId: daruma.id } });
    else router.push("/daruma/new");
  };

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <View style={{ flex: 1 }} onLayout={(e) => setAreaHeight(e.nativeEvent.layout.height)}>
        <View style={{ paddingTop: TITLE_TOP, paddingHorizontal: SIDE_PADDING, gap: 4 }}>
          <Text style={{ color: colors.text, fontSize: 26, textAlign: "center" }}>{t("widget.choose_title")}</Text>
          <Text style={{ color: colors.textSecondary, fontSize: 16, textAlign: "center" }}>{t("widget.choose_text")}</Text>
        </View>

        {/* the widget has the page color, so the shadow shows its edge.
            A tap opens the shown daruma, or the new daruma flow in the empty state */}
        <Pressable
          onPress={openPreview}
          style={{
            alignSelf: "center", marginVertical: PREVIEW_GAP, width: previewSize, height: previewSize,
            borderRadius: previewSize * CORNER_RATIO, backgroundColor: colors.background, ...shadowStyle(shadows),
          }}
        >
          {/* pointerEvents: the tap goes to the Pressable (web) */}
          <View style={{ pointerEvents: "none" }}>
            {daruma
              ? <WidgetDarumaView size={previewSize} daruma={daruma} onReady={() => {}} />
              : <WidgetEmptyView size={previewSize} onReady={() => {}} />}
          </View>
        </Pressable>

        <ScrollView style={{ flex: 1 }} contentContainerStyle={{ paddingHorizontal: SIDE_PADDING, paddingBottom: 20 }}>
          <WidgetPickerList />
        </ScrollView>
      </View>

      {NAVIGATION.backButtonTop && (
        <Pressable onPress={() => safeBack()} hitSlop={12} style={{ position: "absolute", top: TOP_ROW_TOP, left: TOP_ROW_SIDE }}>
          <ChevronLeftIcon color={colors.text} size={BACK_ICON_SIZE} />
        </Pressable>
      )}

      <BottomActionBar showConfirm={false} cancelLabel={t("common.return")} onConfirm={() => {}} />
    </View>
  );
}
