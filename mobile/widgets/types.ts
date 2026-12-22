// Props of the home screen widget, sent by the app with updateSnapshot (utils/widget_bridge.ts)
export interface DarumaWidgetProps {
  // file URI of the rendered picture (512 x 512 PNG in widgetsDirectory); null before the app rendered it once
  image: string | null;
  // deep link opened on tap (iOS only, Android widgets of expo-widgets cannot open the app)
  url: string;
  // iOS: widget background (iOS widgets cannot be transparent), light and dark mode
  backgroundLight: string;
  backgroundDark: string;
}
