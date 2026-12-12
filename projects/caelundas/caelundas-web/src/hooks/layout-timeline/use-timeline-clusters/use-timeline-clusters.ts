import {
  COLUMN_MINUTES,
  MARKER_REM,
  MINUTE_MILLISECONDS,
  PREVIEW_LENGTH,
  TIMELINE_UNIT_WIDTHS,
} from "../../../components/layouts/layout-timeline/components/timeline-clusters/calendar-timeline-clusters.constants";

import type { TimelineBar } from "../../../components/layouts/layout-timeline/layout-timeline.types";
import type { CalendarEventRecord } from "../../../components/querying/query-bar/components/query-data/components/data-loader/calendar-records.types";
import type { TimelineScale } from "../../layout/use-layout-parameters/layout-names.types";
import type { UseTimelineClustersResult } from "./use-timeline-clusters.types";
import type { GanttEvent } from "@codebase/presentation";

// 🧩 Hook

/**
 * Gives the timeline clusters functions.
 */
export function useTimelineClusters(): UseTimelineClustersResult {
  // 🪝 Hooks

  // 🏗 Setup

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🎁 Result
  return { clusterTimelineBars, getClusterSpan };
}

// 🔏 Private Functions

/**
 * Gathers one row's markers into runs, each starting within one marker's
 * width of its first, and draws each run as one bar.
 */
function clusterRow(
  markers: readonly GanttEvent<TimelineBar>[],
  span: number,
): GanttEvent<TimelineBar>[] {
  const runs: { end: number; markers: GanttEvent<TimelineBar>[] }[] = [];

  for (const marker of markers.toSorted(
    (left, right) => left.start.getTime() - right.start.getTime(),
  )) {
    let run = runs.at(-1);

    if (run === undefined || marker.start.getTime() >= run.end) {
      run = { end: marker.start.getTime() + span, markers: [] };
      runs.push(run);
    }

    run.markers.push(marker);
    run.end = Math.max(run.end, marker.end.getTime());
  }

  const drawn: GanttEvent<TimelineBar>[] = [];

  for (const run of runs) {
    const [first] = run.markers;

    if (first === undefined) {
      continue;
    }

    const data = collectRun(run.markers);

    drawn.push(
      toCluster(first, run.markers, {
        data,
        end: run.end,
        title: previewEvents(data.names),
      }),
    );
  }

  return drawn;
}

/**
 * Gathers markers that would overlap into bars counting them; a run starting within one marker's width of the first becomes a cluster.
 */
function clusterTimelineBars(
  bars: readonly GanttEvent<TimelineBar>[],
  span: number,
): GanttEvent<TimelineBar>[] {
  const drawn: GanttEvent<TimelineBar>[] = [];
  const markersByRow = new Map<string, GanttEvent<TimelineBar>[]>();

  for (const bar of bars) {
    if (bar.end.getTime() - bar.start.getTime() >= span) {
      drawn.push(bar);
    } else {
      const markers = markersByRow.get(bar.resourceId ?? "") ?? [];

      markers.push(bar);
      markersByRow.set(bar.resourceId ?? "", markers);
    }
  }

  for (const markers of markersByRow.values()) {
    drawn.push(...clusterRow(markers, span));
  }

  return drawn;
}

/**
 * Every name and record a run of markers holds, in order.
 */
function collectRun(run: readonly GanttEvent<TimelineBar>[]): TimelineBar {
  const names: string[] = [];
  const records: CalendarEventRecord[] = [];

  // A loop rather than a mapping callback keeps the call stacks shallow.
  for (const marker of run) {
    names.push(...(marker.data?.names ?? []));
    records.push(...(marker.data?.records ?? []));
  }

  return { names, records };
}

/**
 * How much time one marker's width covers at a scale and zoom, in milliseconds; closer markers would overlap, so they cluster.
 */
function getClusterSpan(scale: TimelineScale, zoom: number): number {
  return (
    ((MARKER_REM * COLUMN_MINUTES[scale]) /
      (TIMELINE_UNIT_WIDTHS[scale] * zoom)) *
    MINUTE_MILLISECONDS
  );
}

/**
 * A cluster's title: its names, comma separated and cut short, with how many more follow.
 */
function previewEvents(names: readonly string[]): string {
  let preview = "";
  let shown = 0;

  for (const name of names) {
    const next = shown === 0 ? name : `${preview}, ${name}`;

    if (shown > 0 && next.length > PREVIEW_LENGTH) {
      break;
    }

    preview = next;
    shown += 1;
  }

  const clipped =
    preview.length > PREVIEW_LENGTH
      ? `${preview.slice(0, PREVIEW_LENGTH - 1)}…`
      : preview;

  return shown < names.length
    ? `${clipped}, +${String(names.length - shown)}`
    : clipped;
}

/**
 * One bar for a run of markers: the marker itself when alone, or a count bar running until the run ends.
 */
function toCluster(
  first: GanttEvent<TimelineBar>,
  run: readonly GanttEvent<TimelineBar>[],
  bar: Readonly<{ data: TimelineBar; end: number; title: string }>,
): GanttEvent<TimelineBar> {
  const { data } = bar;

  if (run.length === 1) {
    return first;
  }

  return {
    data,
    end: new Date(bar.end),
    id: `${first.id}+${String(run.length)}`,
    readOnly: true,
    start: first.start,
    title: data.records.length === 0 ? "0 events" : bar.title,
    ...(first.color === undefined ? {} : { color: first.color }),
    ...(first.resourceId === undefined ? {} : { resourceId: first.resourceId }),
  };
}
