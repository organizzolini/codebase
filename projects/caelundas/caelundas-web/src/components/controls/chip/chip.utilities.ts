import { createElement } from "react";

import { NAME_TINT_PERCENT } from "../../layouts/table/components/table-name-cell/table-name-cell.constants";
import { getNameTint } from "../../layouts/table/components/table-name-cell/table-name-cell.utilities";
import { TagLead } from "../../tags/tag-lead/tag-lead";

import { CHIP_BARE_CLASS_NAME, CHIP_PILL_CLASS_NAME } from "./chip.constants";

import type { CalendarGroupReference } from "../../calendar/events-calendar/components/calendar-groups/calendar-groups.types";
import type { ChipProperties } from "./chip";

// 🔏 Private Functions

// 🌎 Public Functions

/**
 * Sets a chip to draw a group as its icon, name and count; a button when given a handler.
 */
export function getGroupChipProperties(
  group: CalendarGroupReference,
  options: Readonly<{
    /** Draws it bare, for the box of an event that carries its color and border. */
    bare?: boolean;
    className?: string;
    color?: string | undefined;
    count: number;
    dense?: boolean;
    expanded?: boolean | undefined;
    onToggle?: (() => void) | undefined;
  }>,
): ChipProperties {
  const {
    bare = false,
    className = "",
    color,
    count,
    dense,
    expanded,
    onToggle,
  } = options;

  return {
    ariaLabel: `${group.label}, ${String(count)} events`,
    className: `${bare ? CHIP_BARE_CLASS_NAME : CHIP_PILL_CLASS_NAME} ${className}`,
    count,
    dense,
    expanded,
    icon:
      group.key === null
        ? undefined
        : createElement(
            "span",
            { className: "contents @max-[3.5rem]:hidden" },
            createElement(TagLead, { id: group.key, label: group.label }),
          ),
    label: group.label,
    labelClassName: "truncate @max-[8rem]:hidden",
    onPress: onToggle,
    style: bare ? undefined : getNameTint(color ?? null, NAME_TINT_PERCENT),
    testId: "calendar-group-chip",
    title: `${group.label}: ${String(count)}`,
  };
}

/**
 * Sets a chip to draw a tag: the symbol that leads its name, then the name.
 */
export function getTagChipProperties(
  id: string,
  label: string,
): ChipProperties {
  return {
    className: "inline-flex items-center gap-1",
    icon: createElement(TagLead, { id, label }),
    label,
    labelClassName: "",
    testId: "tag-pill-label",
  };
}
