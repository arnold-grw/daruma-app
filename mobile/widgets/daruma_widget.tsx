// Web and type stub. The real widgets are daruma_widget.android.tsx and daruma_widget.ios.tsx, Metro picks them by platform.
// Keep the .tsx ending: Metro checks the platform only within one ending, a .ts file here would win over .android.tsx.
// Only loaded through utils/widget_bridge.ts, and only in a build that contains expo-widgets (not in Expo Go).
import type { Widget } from "expo-widgets";
import type { DarumaWidgetProps } from "./types";

export const darumaWidget: Widget<DarumaWidgetProps> | null = null;
