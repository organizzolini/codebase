import { useChip } from "../../../../../../../hooks/controls/use-chip/use-chip";
import { useOpenGroups } from "../../../../../../../hooks/events/use-open-groups/use-open-groups";
import { Chip } from "../../../../../../controls/chip/chip";

import type { CalendarEventGroup } from "../../calendar-groups.types";
import type { ReactNode } from "react";

// 🔖 Type

/**
 * One group: a pill when closed, a tinted card when open.
 */
export interface CalendarGroupCardProperties {
  children?: ReactNode;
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
 * Draws a group as its chip; open, the chip is the header of a card and its events or subgroups nest beneath.
 */
export function CalendarGroupCard(
  properties: Readonly<CalendarGroupCardProperties>,
): ReactNode {
  const { children, group, isOpen, nested, onToggle } = properties;

  // 🪝 Hooks
  const { getCardClassName, getCardStyle } = useOpenGroups();
  const { getGroupChipProperties } = useChip();

  // 🏗 Setup

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🏁 Early Returns

  // 🎨 Markup
  return (
    <div
      className={getCardClassName(isOpen, nested)}
      data-nested={nested}
      data-open={isOpen || undefined}
      data-testid="calendar-group-card"
      style={isOpen ? getCardStyle(group.color ?? null) : undefined}
    >
      <Chip
        {...getGroupChipProperties(group, {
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
