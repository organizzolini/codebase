import { EventCard } from "../../../layouts/components/event-card/event-card";

import type { TimelineBar } from "../event-timeline/event-timeline.types";
import type { GanttRenderEventProps } from "@codebase/presentation";
import type { ReactNode } from "react";

// 🔖 Type

/**
 * The bar whose hover card to draw, from the Gantt's tooltip renderer.
 */
export interface EventTimelineCardProperties extends Pick<
  GanttRenderEventProps<TimelineBar>,
  "occurrence"
> {
  className?: string;
}

// 🧩 Component

/** Draws a bar's hover card: its symbols, name and tags, plus how many events a count marker stands for. */
export function EventTimelineCard(
  properties: Readonly<EventTimelineCardProperties>,
): ReactNode {
  const { className = "contents", occurrence } = properties;

  // 🪝 Hooks

  // 🏗 Setup
  const records = occurrence.event.data?.records ?? [];
  const [record] = records;

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🏁 Early Returns
  if (record === undefined) {
    return <span className="font-medium">{occurrence.event.title}</span>;
  }

  // 🎨 Markup
  return (
    <div
      className={className}
      data-testid="event-timeline-card"
    >
      <EventCard
        className="flex flex-col items-start gap-0.5"
        event={record}
        label={
          records.length > 1
            ? {
                details: "Click to list them.",
                name: `${String(records.length)} events`,
              }
            : undefined
        }
      />
    </div>
  );
}
