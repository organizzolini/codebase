import { usePill } from "../../../../../../../../hooks/use-pill/use-pill";
import { Pill } from "../../../../../../../pill/pill";

import type { EventGroupNode } from "../../../../../../../../../query-bar/hooks/use-group-query/event-groups.types";
import type { ReactNode } from "react";

// 🔖 Type

/**
 * The group heading part of a day, if the day has any.
 */
export interface CalendarGroupHeadingProperties {
  className?: string;
  group: EventGroupNode | undefined;
}

// 🧩 Component

/**
 * Heads a group's columns with its name and count, which stay on screen as the columns scroll beneath.
 */
export function CalendarGroupHeading(
  properties: Readonly<CalendarGroupHeadingProperties>,
): ReactNode {
  const { className, group } = properties;

  // 🪝 Hooks
  const { getGroupPillProperties } = usePill();

  // 🏗 Setup

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🏁 Early Returns

  // 🎨 Markup
  return (
    <div
      className={className}
      data-testid="calendar-group-heading"
    >
      {group === undefined ? null : (
        <div className="sticky start-0 w-fit max-w-full p-1">
          <Pill
            {...getGroupPillProperties(group, {
              className: "max-w-full",
              color: group.color,
              count: group.count,
            })}
          />
        </div>
      )}
    </div>
  );
}
