import { useMemo } from "react";

import { PREVIEW_LENGTH } from "../../../components/calendar-display/calendar-timeline/components/timeline-clusters/calendar-timeline-clusters.constants";

import type { TimelineBar } from "../../../components/calendar-display/calendar-timeline/calendar-timeline.types";
import type { CalendarEventRecord } from "../../../components/calendar-display/events-calendar/components/calendar-loader/calendar-records.types";
import type { UseClusterRunsResult } from "./use-cluster-runs.types";
import type { GanttEvent } from "@codebase/presentation";

// 🧩 Hook

/**
 * Reads a run of markers: the names and records it holds, its preview title, and the bar that stands for it.
 */
export function useClusterRuns(): UseClusterRunsResult {
  // 🪝 Hooks

  // 🏗 Setup

  // 💪 Handlers
  const result = useMemo(() => {
    /**
     * Every name and record a run of markers holds, in order.
     */
    const collectRun = (
      run: readonly GanttEvent<TimelineBar>[],
    ): TimelineBar => {
      const names: string[] = [];
      const records: CalendarEventRecord[] = [];

      // A loop rather than a mapping callback keeps the call stacks shallow.
      for (const marker of run) {
        names.push(...(marker.data?.names ?? []));
        records.push(...(marker.data?.records ?? []));
      }

      return { names, records };
    };
    /**
     * A cluster's title: its names, comma separated and cut short, with how many more follow.
     */
    const previewEvents = (names: readonly string[]): string => {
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
    };
    /**
     * One bar for a run of markers: the marker itself when alone, or a count bar running until the run ends.
     */
    const toCluster = (
      first: GanttEvent<TimelineBar>,
      run: readonly GanttEvent<TimelineBar>[],
      bar: Readonly<{ data: TimelineBar; end: number; title: string }>,
    ): GanttEvent<TimelineBar> => {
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
        ...(first.resourceId === undefined
          ? {}
          : { resourceId: first.resourceId }),
      };
    };

    return { collectRun, previewEvents, toCluster };
  }, []);

  // ♻️ Lifecycle

  // 🎁 Result
  return { ...result };
}
