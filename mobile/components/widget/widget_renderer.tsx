// Keeps the home screen widget up to date. Mounted once in app/_layout.tsx, hidden behind the screens.
// When the look of the widget changes (other daruma, eye painted, theme, language), it renders the picture again:
// the widget view (widget_views.tsx) into a 512 px PNG, moved into the widget directory and sent to the widget
// (utils/widget_bridge.ts). Also runs in Expo Go: there only the preview in the profile gets the picture.
import { WIDGET_IMAGE_SIZE, WIDGET_LOOK_VERSION, WidgetDarumaView, WidgetEmptyView } from "@/components/widget/widget_views";
import useTheme from "@/constants/theme";
import { getWidgetDaruma, getWidgetLookKey } from "@/domain/widget_domain";
import { useDarumaStore } from "@/store/daruma_store";
import { useWidgetStore } from "@/store/widget_store";
import { Daruma } from "@/types/daruma";
import { deleteOldWidgetImages, saveWidgetImage, updateDarumaWidget, widgetImageExists } from "@/utils/widget_bridge";
import { ComponentRef, useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { PixelRatio, View } from "react-native";
import { captureRef } from "react-native-view-shot";

// wait (ms) after the view is laid out before the picture is taken, so the SVGs (daruma, eyes) are drawn
const CAPTURE_DELAY = 150;

interface Job {
  key: string;
  daruma: Daruma | null;
}

export default function WidgetRenderer() {
  const darumasLoaded = useDarumaStore((s) => s.loaded);
  const darumas = useDarumaStore((s) => s.darumas);
  const widgetLoaded = useWidgetStore((s) => s.loaded);
  const selectedId = useWidgetStore((s) => s.selectedId);
  const renderedKey = useWidgetStore((s) => s.renderedKey);
  const imageUri = useWidgetStore((s) => s.imageUri);
  const { scheme } = useTheme();
  const { i18n } = useTranslation();

  const daruma = getWidgetDaruma(darumas, selectedId);
  const key = getWidgetLookKey(daruma, scheme, i18n.language, WIDGET_LOOK_VERSION);

  // the picture being rendered right now
  const [job, setJob] = useState<Job | null>(null);
  const viewRef = useRef<ComponentRef<typeof View>>(null);
  const capturing = useRef(false);
  // a look that failed to render is not tried again until the app restarts (no endless loop)
  const failedKey = useRef<string | null>(null);
  // what was last sent to the widget, so it is not sent again on every store change
  const sent = useRef<string | null>(null);
  const url = daruma?.id ?? "new";

  // the selected daruma was burned: back to automatic
  useEffect(() => {
    if (darumasLoaded && selectedId && !darumas.some((d) => d.id === selectedId)) {
      void useWidgetStore.getState().select(null);
    }
  }, [darumasLoaded, darumas, selectedId]);

  useEffect(() => {
    if (!darumasLoaded || !widgetLoaded || job) return;
    if (key === renderedKey && widgetImageExists(imageUri)) {
      // picture is up to date; make sure the widget has it (e.g. after a new install of the widget)
      if (sent.current !== `${imageUri}|${url}`) {
        sent.current = `${imageUri}|${url}`;
        updateDarumaWidget(imageUri!, daruma);
      }
      return;
    }
    if (key === failedKey.current) return;
    capturing.current = false;
    setJob({ key, daruma });
  }, [darumasLoaded, widgetLoaded, job, key, renderedKey, imageUri, daruma, url]);

  // the view is laid out: take the picture a moment later, when it is really drawn
  const capture = () => {
    if (!job || capturing.current) return;
    capturing.current = true;
    setTimeout(async () => {
      try {
        const tempUri = await captureRef(viewRef, { format: "png", result: "tmpfile" });
        const uri = await saveWidgetImage(tempUri);
        await useWidgetStore.getState().setRendered(job.key, uri);
        sent.current = `${uri}|${job.daruma?.id ?? "new"}`;
        updateDarumaWidget(uri, job.daruma);
        deleteOldWidgetImages(uri);
      } catch (error) {
        console.warn("Widget: picture could not be rendered", error);
        failedKey.current = job.key;
      }
      setJob(null);
    }, CAPTURE_DELAY);
  };

  if (!job) return null;

  // layout size at which the views come out as WIDGET_IMAGE_SIZE real pixels
  const size = WIDGET_IMAGE_SIZE / PixelRatio.get();
  return (
    // behind all screens (app/_layout.tsx puts it first); it must be on screen, otherwise nothing gets drawn
    <View ref={viewRef} collapsable={false} style={{ position: "absolute", top: 0, left: 0, width: size, height: size, pointerEvents: "none" }}>
      {job.daruma
        ? <WidgetDarumaView size={size} daruma={job.daruma} onReady={capture} />
        : <WidgetEmptyView size={size} onReady={capture} />}
    </View>
  );
}
