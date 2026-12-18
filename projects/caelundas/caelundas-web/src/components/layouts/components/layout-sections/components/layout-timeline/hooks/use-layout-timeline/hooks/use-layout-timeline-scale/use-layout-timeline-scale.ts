import { useCallback, useState } from "react";

import { DAY_ZOOM, ZOOM } from "../../../../layout-timeline.constants";

import type { TimelineScale } from "../../../../../../../../../query-bar/components/layout-strips/components/layout-strip/hooks/use-layout-parameters/layout-names.types";
import type { UseLayoutTimelineScaleResult } from "./use-layout-timeline-scale.types";

// 🧩 Hook

/**
 * Holds the timeline's zoom, which belongs to the scale it was set at, and the range the scale zooms over.
 */
export function useLayoutTimelineScale(
  scale: TimelineScale,
): UseLayoutTimelineScaleResult {
  // 🪝 Hooks
  const [zoomed, setZoomed] = useState({ scale, zoom: 1 });

  // 🏗 Setup

  // 💪 Handlers
  const handleZoomChange = useCallback(
    (next: number) => {
      setZoomed({ scale, zoom: next });
    },
    [scale],
  );

  // ♻️ Lifecycle

  // 🎁 Result
  return {
    handleZoomChange,
    // Another scale starts at rest.
    zoom: zoomed.scale === scale ? zoomed.zoom : 1,
    zoomRange: scale === "day" ? DAY_ZOOM : ZOOM,
  };
}
