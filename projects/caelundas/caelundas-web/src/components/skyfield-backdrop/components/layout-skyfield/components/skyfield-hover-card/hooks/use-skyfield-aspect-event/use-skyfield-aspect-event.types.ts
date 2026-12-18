import type { CalendarEventRecord } from "../../../../../../../layout-groups-provider/hooks/use-group-levels/events-api.types";
import type { SkyfieldHoveredAspect } from "../../../../hooks/use-skyfield-explorer/use-skyfield-explorer.types";

// 🏷️ Types

/** Inputs for resolving a hovered skyfield aspect to its calendar event. */
export interface UseSkyfieldAspectEventParameters {
  aspect: SkyfieldHoveredAspect | undefined;
  timeMs?: number | undefined;
  timeZone?: string | undefined;
  x?: number | undefined;
  y?: number | undefined;
}

/** Resolved calendar event and clamped screen position for the hovered aspect. */
export interface UseSkyfieldAspectEventResult {
  event: CalendarEventRecord | undefined;
  position: { left: number; top: number };
}
