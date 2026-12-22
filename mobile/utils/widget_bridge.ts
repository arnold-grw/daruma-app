import { darkColors, lightColors } from "@/constants/theme";
import { Daruma } from "@/types/daruma";
import type { DarumaWidgetProps } from "@/widgets/types";
import { requireOptionalNativeModule } from "expo";
import { Directory, File, Paths } from "expo-file-system";
import * as Linking from "expo-linking";
import { Platform } from "react-native";

// the widget picture can be rendered (and previewed in the profile) on the phone, also in Expo Go; not on the web
export const WIDGET_RENDERING_AVAILABLE = Platform.OS === "ios" || Platform.OS === "android";
// real home screen widgets need the native part of expo-widgets: only in a development or release build, not in Expo Go
export const WIDGETS_AVAILABLE = WIDGET_RENDERING_AVAILABLE && requireOptionalNativeModule("ExpoWidgets") != null;

// file names of the rendered pictures: prefix + time, so the widget never shows an old cached picture
const IMAGE_PREFIX = "daruma_widget_";

type WidgetModule = typeof import("@/widgets/daruma_widget");
let widgetModule: WidgetModule | null = null;

// expo-widgets throws on import without its native part, so it is only loaded when it exists
function getWidget() {
  if (!WIDGETS_AVAILABLE) return null;
  widgetModule ??= require("@/widgets/daruma_widget") as WidgetModule;
  // null here means the web stub was loaded instead of the .android/.ios file (see widgets/daruma_widget.tsx)
  if (!widgetModule.darumaWidget) console.warn("Widget: the platform widget file was not loaded, the widget gets no picture");
  return widgetModule.darumaWidget;
}

// "file:/data/..." (Android) -> "file:///data/..."
function toFileUri(uri: string) {
  return uri.replace(/^file:\/(?!\/)/, "file:///");
}

// widgetsDirectory is shared between the app and the widget; without widgets (Expo Go) the pictures stay in the app
function getImageDirectory() {
  if (WIDGETS_AVAILABLE) {
    const { widgetsDirectory } = require("expo-widgets") as typeof import("expo-widgets");
    if (widgetsDirectory) return new Directory(toFileUri(widgetsDirectory));
  }
  return new Directory(Paths.document, "widget");
}

/** Moves a freshly rendered picture (temporary file) to the widget directory and returns its new URI. */
export async function saveWidgetImage(tempUri: string) {
  const directory = getImageDirectory();
  if (!directory.exists) directory.create({ intermediates: true });
  const target = new File(directory, `${IMAGE_PREFIX}${Date.now()}.png`);
  await new File(toFileUri(tempUri)).move(target);
  return target.uri;
}

/** Deletes all rendered pictures except the one the widget shows now. */
export function deleteOldWidgetImages(keepUri: string) {
  try {
    for (const entry of getImageDirectory().list()) {
      if (entry instanceof File && entry.name.startsWith(IMAGE_PREFIX) && entry.uri !== keepUri) entry.delete();
    }
  } catch (error) {
    console.warn("Widget: old pictures could not be deleted", error);
  }
}

export function widgetImageExists(uri: string | null) {
  if (!uri) return false;
  try {
    return new File(uri).exists;
  } catch {
    return false;
  }
}

/** Sends the picture to the home screen widget. Does nothing without widgets (Expo Go, web). */
export function updateDarumaWidget(imageUri: string, daruma: Daruma | null) {
  const widget = getWidget();
  if (!widget) return;
  const props: DarumaWidgetProps = {
    image: imageUri,
    // tap (iOS): the shown daruma, or a new one in the empty state
    url: daruma
      ? Linking.createURL("daruma/view", { queryParams: { darumaId: daruma.id } })
      : Linking.createURL("daruma/new"),
    backgroundLight: lightColors.card,
    backgroundDark: darkColors.card,
  };
  try {
    widget.updateSnapshot(props);
  } catch (error) {
    console.warn("Widget: update failed", error);
  }
}
