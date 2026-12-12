import { usePill } from "../../../../../hooks/controls/use-pill/use-pill";
import { useOpenGroups } from "../../../../../hooks/events/use-open-groups/use-open-groups";
import { Pill } from "../../../../controls/pill/pill";

import type { CalendarEventGroup } from "../../../../querying/query-bar/components/query-data/components/data-groups/calendar-groups.types";
import type { ReactNode } from "react";

// 🔖 Type

/**
 * One group: a pill when closed, a tinted card when open.
 */
export interface EventGroupCalendarCardProperties {
  children?: ReactNode;
  className?: string;
  group: CalendarEventGroup;
  isOpen: boolean;
  /**
   * Whether the card sits inside another group's, which outlines it in its color.
   */
  nested: boolean;
  onToggle: () => void;
}

// 🧩 Component

/**
 * Draws a group as its pill; open, the pill is the header of a card and its events or subgroups nest beneath.
 */
export function EventGroupCalendarCard(
  properties: Readonly<EventGroupCalendarCardProperties>,
): ReactNode {
  const { children, className, group, isOpen, nested, onToggle } = properties;

  // 🪝 Hooks
  const { getCardClassName, getCardStyle } = useOpenGroups();
  const { getGroupPillProperties } = usePill();

  // 🏗 Setup

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🏁 Early Returns

  // 🎨 Markup
  return (
    <div
      className={`${getCardClassName(isOpen, nested)} ${className ?? ""}`}
      data-nested={nested}
      data-open={isOpen || undefined}
      data-testid="calendar-group-card"
      style={isOpen ? getCardStyle(group.color ?? null) : undefined}
    >
      <Pill
        {...getGroupPillProperties(group, {
          bare: isOpen,
          className: isOpen ? "h-6" : "",
          color: group.color,
          count: group.events.length,
          expanded: isOpen,
          onToggle,
        })}
      />
      {isOpen ? children : null}
    </div>
  );
}
