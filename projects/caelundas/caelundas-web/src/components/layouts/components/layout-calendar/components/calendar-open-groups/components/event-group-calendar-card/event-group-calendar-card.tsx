import { use } from "react";

import { useOpenGroups } from "../../../../../../hooks/use-open-groups/use-open-groups";
import { usePill } from "../../../../../../hooks/use-pill/use-pill";
import { Pill } from "../../../../../pill/pill";
import { CalendarGroupsContext } from "../../../../layout-calendar.constants";

import type { CalendarGroupReference } from "../../../../../../hooks/use-pill/calendar-groups.types";
import type { ReactNode } from "react";

// 🔖 Type

/**
 * One group: a pill when closed, a tinted card when open.
 */
export interface EventGroupCalendarCardProperties {
  children?: ReactNode;
  className?: string;
  group: CalendarGroupReference & {
    color?: string | undefined;
    count: number;
  };
  isOpen: boolean;
  /**
   * Whether the card sits inside another group's, which outlines it in its color.
   */
  nested: boolean;
  onToggle: () => void;
}

// 🧩 Component

/**
 * Draws a group as its pill; open, the pill heads a card of what it holds.
 */
export function EventGroupCalendarCard(
  properties: Readonly<EventGroupCalendarCardProperties>,
): ReactNode {
  const { children, className, group, isOpen, nested, onToggle } = properties;

  // 🪝 Hooks
  const { icons } = use(CalendarGroupsContext);
  const { getCardClassName, getCardStyle } = useOpenGroups();
  const { getGroupPillProperties } = usePill();

  // 🏗 Setup
  // A bordered card's title reaches over its padding: opening never moves it, and its boxes sit 2px in.
  const pill = (
    <Pill
      {...getGroupPillProperties(group, {
        bare: isOpen,
        className: isOpen ? "-mx-1 -mt-1 h-5.5! w-auto! shrink-0" : "",
        color: group.color,
        count: group.count,
        dense: icons && !isOpen,
        expanded: isOpen,
        onToggle,
      })}
    />
  );

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🏁 Early Returns

  // 🎨 Markup
  return (
    <div
      className={className}
      data-testid="event-group-calendar-card"
      style={{ backgroundColor: "inherit", display: "contents" }}
    >
      <div
        className={getCardClassName(isOpen, nested)}
        data-nested={nested}
        data-open={isOpen || undefined}
        data-testid="calendar-group-card"
        style={isOpen ? getCardStyle(group.color ?? null) : {}}
      >
        {pill}
        {isOpen ? children : null}
      </div>
    </div>
  );
}
