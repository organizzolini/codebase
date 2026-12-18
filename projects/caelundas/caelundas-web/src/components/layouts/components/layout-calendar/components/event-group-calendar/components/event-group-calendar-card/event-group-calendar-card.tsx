import { useOpenGroups } from "../../../../../../hooks/use-open-groups/use-open-groups";
import { Pill } from "../../../../../event-row/components/tag-pills/components/pill/pill";
import { usePill } from "../../../../../event-row/components/tag-pills/hooks/use-pill/use-pill";

import type { CalendarGroupReference } from "../../../../../event-row/components/tag-pills/hooks/use-pill/calendar-groups.types";
import type { CalendarCardBox } from "../../event-group-calendar.types";
import type { CSSProperties, ReactNode } from "react";

// 🔖 Type

/**
 * One group: a pill when closed, a tinted card when open.
 */
export interface EventGroupCalendarCardProperties {
  /**
   * The time the card fills, open or closed; as small as its content when absent.
   */
  box?: CalendarCardBox;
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
  /**
   * Places a card that fills its time.
   */
  style?: CSSProperties;
}

// 🧩 Component

/**
 * Draws a group as its pill; open, or filling its time, the pill heads a card of what it holds.
 */
export function EventGroupCalendarCard(
  properties: Readonly<EventGroupCalendarCardProperties>,
): ReactNode {
  const { box, children, className, group, isOpen, nested, onToggle, style } =
    properties;

  // 🪝 Hooks
  const { getCalendarCardStyle, getCardClassName } = useOpenGroups();
  const { getGroupPillProperties } = usePill();

  // 🏗 Setup
  const isInline = box !== undefined;
  const isCard = isOpen || isInline;
  const pill = (
    <Pill
      {...getGroupPillProperties(group, {
        bare: isCard,
        className: isCard ? "h-6! shrink-0" : "",
        color: group.color,
        count: group.count,
        expanded: isOpen,
        isInline,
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
        className={getCardClassName(isOpen, nested, box)}
        data-nested={nested}
        data-open={isOpen || undefined}
        data-testid="calendar-group-card"
        style={{ ...style, ...getCalendarCardStyle(isOpen, group.color, box) }}
      >
        {box === "block" ? (
          <div
            className="sticky top-0 z-10 shrink-0 bg-inherit"
            data-testid="calendar-group-block-label"
          >
            {pill}
          </div>
        ) : (
          pill
        )}
        {isOpen ? children : null}
      </div>
    </div>
  );
}
