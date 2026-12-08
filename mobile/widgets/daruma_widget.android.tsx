// Android home screen widget (Jetpack Compose components of @expo/ui).
// The 'widget' function runs isolated in the widget: no hooks, no imports, nothing from outside the function, only its props.
// The picture itself is rendered by the app (components/widget/widget_views.tsx), the widget only shows it.
import { Box, Image, Text } from "@expo/ui/jetpack-compose";
import { fillMaxSize } from "@expo/ui/jetpack-compose/modifiers";
import { createWidget } from "expo-widgets";
import type { DarumaWidgetProps } from "./types";

function DarumaWidget(props: DarumaWidgetProps) {
  "widget";
  // before the app rendered the picture once (e.g. widget added right after installing)
  if (!props.image) {
    return (
      <Box contentAlignment="center" modifiers={[fillMaxSize()]}>
        <Text>Daruma</Text>
      </Box>
    );
  }
  // no background: the widget is transparent, only the picture shows
  return <Image source={{ uri: props.image }} contentScale="fit" contentDescription={null} modifiers={[fillMaxSize()]} />;
}

// the name must match "name" of the widget in app.json
export const darumaWidget = createWidget<DarumaWidgetProps>("DarumaWidget", DarumaWidget, {
  image: null,
  url: "darumaapp://",
  backgroundLight: "#dccdbf",
  backgroundDark: "#5a5651",
});
