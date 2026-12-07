import { createElement } from "react";

import {
  CHIP_BARE_CLASS_NAME,
  CHIP_PILL_CLASS_NAME,
} from "../../../components/controls/chip/chip.constants";
import { NAME_TINT_PERCENT } from "../../../components/layouts/table/components/table-name-cell/table-name-cell.constants";
import { TagLead } from "../../../components/tags/tag-lead/tag-lead";
import { useNameTint } from "../../params/use-name-tint/use-name-tint";

import type { CalendarGroupReference } from "../../../components/calendar/events-calendar/components/calendar-groups/calendar-groups.types";
import type { ChipProperties } from "../../../components/controls/chip/chip";
import type { GroupChipOptions, UseChipResult } from "./use-chip.types";

// 🧩 Hook

/**
 * Gives the properties that set a chip to draw a group or a tag.
 */
export function useChip(): UseChipResult {
  // 🪝 Hooks
  const { getNameTint } = useNameTint();

  // 🏗 Setup

  // 💪 Handlers

  /**
   * Sets a chip to draw a group as its icon, name and count; a button when given a handler.
   */
  function getGroupChipProperties(
    group: CalendarGroupReference,
    options: Readonly<GroupChipOptions>,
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

  // ♻️ Lifecycle

  // 🎁 Result
  return { getGroupChipProperties, getTagChipProperties };
}

// 🔏 Private Functions

/**
 * Sets a chip to draw a tag: the symbol that leads its name, then the name.
 */
function getTagChipProperties(id: string, label: string): ChipProperties {
  return {
    className: "inline-flex items-center gap-1",
    icon: createElement(TagLead, { id, label }),
    label,
    labelClassName: "",
    testId: "tag-pill-label",
  };
}
