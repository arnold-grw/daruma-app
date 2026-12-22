// iOS home screen widget (SwiftUI components of @expo/ui).
// The 'widget' function runs isolated in the widget: no hooks, no imports, nothing from outside the function, only its props.
// The picture itself is rendered by the app (components/widget/widget_views.tsx), the widget only shows it.
import { Image, Text } from "@expo/ui/swift-ui";
import { aspectRatio, containerBackground, resizable, widgetURL } from "@expo/ui/swift-ui/modifiers";
import { createWidget, type WidgetEnvironment } from "expo-widgets";
import type { DarumaWidgetProps } from "./types";

function DarumaWidget(props: DarumaWidgetProps, environment: WidgetEnvironment) {
  "widget";
  // iOS widgets always have a background (it cannot be transparent): the card color of the app
  const background = environment.colorScheme === "dark" ? props.backgroundDark : props.backgroundLight;
  // before the app rendered the picture once (e.g. widget added right after installing)
  if (!props.image) {
    return <Text modifiers={[containerBackground(background, "widget"), widgetURL(props.url)]}>Daruma</Text>;
  }
  return (
    <Image
      uiImage={props.image}
      modifiers={[resizable(), aspectRatio({ contentMode: "fit" }), containerBackground(background, "widget"), widgetURL(props.url)]}
    />
  );
}

// the name must match "name" of the widget in app.json
export const darumaWidget = createWidget<DarumaWidgetProps>("DarumaWidget", DarumaWidget, {
  image: null,
  url: "darumaapp://",
  backgroundLight: "#dccdbf",
  backgroundDark: "#5a5651",
});
