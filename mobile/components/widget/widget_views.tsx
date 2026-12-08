// The two looks of the home screen widget. The app renders them in the background into a square PNG
// (WIDGET_IMAGE_SIZE px, components/widget/widget_renderer.tsx), the widget only shows that picture.
// Change them freely: everything a normal view can do works here, including the app font.
// After a change, raise WIDGET_LOOK_VERSION so the widgets get the new look.
import { DarumaDisplay } from "@/components/daruma/daruma_display";
import { Text } from "@/components/typography";
import useTheme from "@/constants/theme";
import { Daruma } from "@/types/daruma";
import { useTranslation } from "react-i18next";
import { View } from "react-native";

// size of the rendered picture in real pixels (square)
export const WIDGET_IMAGE_SIZE = 512;
// raise by one after changing the look below, otherwise existing widgets keep the old picture
export const WIDGET_LOOK_VERSION = 2;
// height of the daruma compared to the picture height
const DARUMA_HEIGHT_RATIO = 0.85;
// width : height of the 2D daruma, as on the cards (components/card.tsx)
const DARUMA_ASPECT = 214 / 221;
// daruma picture: transparent background (Android shows the wallpaper behind it; iOS always puts the card color behind it).
// false = card color like on iOS
const TRANSPARENT_BACKGROUND = true;
// empty state: corner radius and text size compared to the picture size
const EMPTY_CORNER_RATIO = 0.2;
const EMPTY_FONT_RATIO = 0.11;

interface WidgetViewProps {
  // edge length of the square in layout units (the renderer sets it so the picture gets WIDGET_IMAGE_SIZE px)
  size: number;
  // call once everything is drawn; the picture is taken right after
  onReady: () => void;
}

/** A daruma on the home screen: only the 2D daruma with its painted eyes, as on the cards, no text. */
export function WidgetDarumaView({ size, daruma, onReady }: WidgetViewProps & { daruma: Daruma }) {
  const { colors } = useTheme();
  const height = size * DARUMA_HEIGHT_RATIO;
  return (
    <View
      onLayout={onReady}
      style={{
        width: size,
        height: size,
        justifyContent: "center",
        alignItems: "center",
        backgroundColor: TRANSPARENT_BACKGROUND ? "transparent" : colors.card,
      }}
    >
      <DarumaDisplay daruma={daruma} width={height * DARUMA_ASPECT} height={height} />
    </View>
  );
}

/** No daruma yet: a short hint to set a goal in the app. */
export function WidgetEmptyView({ size, onReady }: WidgetViewProps) {
  const { colors } = useTheme();
  const { t } = useTranslation();
  // a background behind the text, so it stays readable on any wallpaper
  return (
    <View
      onLayout={onReady}
      style={{
        width: size,
        height: size,
        borderRadius: size * EMPTY_CORNER_RATIO,
        backgroundColor: colors.card,
        justifyContent: "center",
        alignItems: "center",
        padding: size * 0.12,
      }}
    >
      <Text style={{ color: colors.text, fontSize: size * EMPTY_FONT_RATIO, textAlign: "center" }}>{t("widget.empty")}</Text>
    </View>
  );
}
