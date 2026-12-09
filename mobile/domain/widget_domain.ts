import { Daruma } from "@/types/daruma";
import { DrawingData } from "@/types/drawing";

function newestBy(darumas: Daruma[], date: (daruma: Daruma) => string) {
  return [...darumas].sort((a, b) => new Date(date(b)).getTime() - new Date(date(a)).getTime())[0];
}

/**
 * The daruma the home screen widget shows:
 * the selected one (also when it is completed or overdue), otherwise the newest open one,
 * otherwise the last completed one. null = no daruma, the widget shows its empty state.
 */
export function getWidgetDaruma(darumas: Daruma[], selectedId: string | null): Daruma | null {
  const selected = selectedId ? darumas.find((d) => d.id === selectedId) : undefined;
  if (selected) return selected;

  const open = darumas.filter((d) => !d.isCompleted && !d.isFailed);
  if (open.length > 0) return newestBy(open, (d) => d.createdAt);

  const completed = darumas.filter((d) => d.isCompleted && !d.isFailed);
  if (completed.length > 0) return newestBy(completed, (d) => d.completedAt ?? d.updatedAt);

  return null;
}

/**
 * Everything the widget picture depends on, as one string. The picture is only rendered again when it changes,
 * so editing the notes does not render it again (changing the goal or the deadline does).
 * version: raise WIDGET_LOOK_VERSION (components/widget/widget_views.tsx) after changing the look.
 */
export function getWidgetLookKey(daruma: Daruma | null, scheme: string, language: string, version: number) {
  if (!daruma) return ["empty", language, scheme, version].join("|");
  // the drawings only change when an eye is painted; their length is enough to notice that
  const eye = (drawing?: DrawingData) => (drawing ? JSON.stringify(drawing).length : 0);
  // deadline and completion decide whether the box shows the date (format by language) or the goal
  return [
    "daruma", daruma.id, daruma.color, eye(daruma.leftEyeDrawing), eye(daruma.rightEyeDrawing),
    daruma.deadline ?? "", daruma.isCompleted, daruma.goal, language, scheme, version,
  ].join("|");
}
