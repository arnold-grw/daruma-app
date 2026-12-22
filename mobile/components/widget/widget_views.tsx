// The two looks of the home screen widget. The app renders them in the background into a square PNG
// (WIDGET_IMAGE_SIZE px, components/widget/widget_renderer.tsx), the widget only shows that picture.
// Change them freely: everything a normal view can do works here, including the app font.
// After a change, raise WIDGET_LOOK_VERSION so the widgets get the new look.
import { DarumaDetails } from "@/components/daruma/daruma_details";
import { DarumaDisplay } from "@/components/daruma/daruma_display";
import { Text } from "@/components/typography";
import useTheme from "@/constants/theme";
import { localDateFormat } from "@/i18n/date_format";
import { Daruma } from "@/types/daruma";
import { formatDate } from "@/utils/date_formatter";
import { ReactNode } from "react";
import { useTranslation } from "react-i18next";
import { Platform, View } from "react-native";
import Svg, { Defs, LinearGradient, Rect, Stop } from "react-native-svg";

// size of the rendered picture in real pixels (square). Android allows up to 1024;
// iOS rejects pictures that are too large for the widget (it then stays empty), so it gets less
export const WIDGET_IMAGE_SIZE = Platform.select({ ios: 768, default: 1024 });
// raise by one after changing the look below, otherwise existing widgets keep the old picture
export const WIDGET_LOOK_VERSION = 6;
// width : height of the 2D daruma, as on the cards (components/card.tsx)
const DARUMA_ASPECT = 214 / 221;
// all following values are shares of the picture size
export const CORNER_RATIO = 0.2;
const FONT_RATIO = 0.075;
// space around the text in the box; the vertical one only matters once a long text makes the box grow
const BOX_PADDING_X_RATIO = 0.1;
const BOX_PADDING_Y_RATIO = 0.04;

// daruma: height and distance from the top edge; box with the deadline or the goal at the bottom and the fade above it
const DARUMA_HEIGHT_RATIO = 0.8;
const DARUMA_TOP_RATIO = 0.06;
const DUE_BOX_RATIO = 0.25;
const DUE_FADE_RATIO = 0.15;

// empty state: a black daruma with empty eyes looking over a box with the text
const EMPTY_DARUMA_HEIGHT_RATIO = 0.8;
const EMPTY_DARUMA_TOP_RATIO = 0.06;
const EMPTY_BOX_RATIO = 0.45;
const EMPTY_FADE_RATIO = 0.15;

interface WidgetViewProps {
  // edge length of the square in layout units (the renderer sets it so the picture gets WIDGET_IMAGE_SIZE px)
  size: number;
  // call once everything is drawn; the picture is taken right after
  onReady: () => void;
}

/** Rounded square with the background color, the daruma at the top. */
function WidgetFrame({ size, onReady, children }: WidgetViewProps & { children: ReactNode }) {
  const { colors } = useTheme();
  return (
    <View
      onLayout={onReady}
      style={{
        width: size,
        height: size,
        borderRadius: size * CORNER_RATIO,
        backgroundColor: colors.background,
        alignItems: "center",
        overflow: "hidden",
      }}
    >
      {children}
    </View>
  );
}

/**
 * Box at the bottom with a text, covering the lower part of the daruma; a fade above it hides the edge.
 * The box keeps its height for short texts and grows upwards (fade included) when the text needs more lines.
 */
function TextBox({ size, boxRatio, fadeRatio, text }: { size: number; boxRatio: number; fadeRatio: number; text: string }) {
  const { colors } = useTheme();
  const boxHeight = size * boxRatio;
  const fadeHeight = size * fadeRatio;
  return (
    <View style={{ position: "absolute", left: 0, right: 0, bottom: 0 }}>
      {/* fade from transparent (top) to the box color (bottom), right above the box */}
      <Svg width={size} height={fadeHeight}>
        <Defs>
          <LinearGradient id="widgetFade" x1="0" y1="0" x2="0" y2="1">
            <Stop offset="0" stopColor={colors.background} stopOpacity={0} />
            <Stop offset="1" stopColor={colors.background} stopOpacity={1} />
          </LinearGradient>
        </Defs>
        <Rect x="0" y="0" width={size} height={fadeHeight} fill="url(#widgetFade)" />
      </Svg>
      <View
        style={{
          minHeight: boxHeight, backgroundColor: colors.background, justifyContent: "center", alignItems: "center",
          paddingHorizontal: size * BOX_PADDING_X_RATIO, paddingVertical: size * BOX_PADDING_Y_RATIO,
        }}
      >
        <Text style={{ color: colors.text, fontSize: size * FONT_RATIO, textAlign: "center" }}>{text}</Text>
      </View>
    </View>
  );
}

/**
 * A daruma on the home screen: the 2D daruma with its painted eyes, as on the cards.
 * A low box at the bottom shows until when (open with a deadline), otherwise the goal (no deadline or completed).
 */
export function WidgetDarumaView({ size, daruma, onReady }: WidgetViewProps & { daruma: Daruma }) {
  const { t } = useTranslation();
  const height = size * DARUMA_HEIGHT_RATIO;
  const showDue = daruma.deadline != null && !daruma.isCompleted;
  return (
    <WidgetFrame size={size} onReady={onReady}>
      <View style={{ marginTop: size * DARUMA_TOP_RATIO }}>
        <DarumaDisplay daruma={daruma} width={height * DARUMA_ASPECT} height={height} />
      </View>
      <TextBox
        size={size}
        boxRatio={DUE_BOX_RATIO}
        fadeRatio={DUE_FADE_RATIO}
        text={showDue ? t("widget.due", { date: formatDate(daruma.deadline!, localDateFormat(t)) }) : daruma.goal}
      />
    </WidgetFrame>
  );
}

/** No daruma yet: a black daruma with empty eyes looks over a box with a short hint to set a goal. */
export function WidgetEmptyView({ size, onReady }: WidgetViewProps) {
  const { t } = useTranslation();
  const height = size * EMPTY_DARUMA_HEIGHT_RATIO;
  return (
    <WidgetFrame size={size} onReady={onReady}>
      <View style={{ marginTop: size * EMPTY_DARUMA_TOP_RATIO }}>
        <DarumaDetails color="black" width={height * DARUMA_ASPECT} height={height} />
      </View>
      <TextBox size={size} boxRatio={EMPTY_BOX_RATIO} fadeRatio={EMPTY_FADE_RATIO} text={t("widget.empty")} />
    </WidgetFrame>
  );
}
