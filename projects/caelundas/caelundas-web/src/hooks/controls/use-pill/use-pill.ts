import { createElement } from "react";

import {
  BARE_PILL_CLASS_NAME,
  DEFAULT_PILL_CLASS_NAME,
} from "../../../components/controls/pill/pill.constants";
import { TagLead } from "../../../components/events/tag-lead/tag-lead";
import { NAME_TINT_PERCENT } from "../../../components/layouts/layout-database-table/components/table-name-cell/table-name-cell.constants";
import { useNameTint } from "../../layout-database/use-name-tint/use-name-tint";

import type { PillProperties } from "../../../components/controls/pill/pill";
import type { CalendarGroupReference } from "../../../components/querying/query-bar/components/query-data/components/data-groups/calendar-groups.types";
import type { GroupPillOptions, UsePillResult } from "./use-pill.types";

// 🧩 Hook

/**
 * Gives the properties that set a pill to draw a group or a tag.
 */
export function usePill(): UsePillResult {
  // 🪝 Hooks
  const { getNameTint } = useNameTint();

  // 🏗 Setup

  // 💪 Handlers

  /**
   * Sets a pill to draw a group as its icon, name and count; a button when given a handler.
   */
  function getGroupPillProperties(
    group: CalendarGroupReference,
    options: Readonly<GroupPillOptions>,
  ): PillProperties {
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
      className: `${bare ? BARE_PILL_CLASS_NAME : DEFAULT_PILL_CLASS_NAME} ${className}`,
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
      testId: "calendar-group-pill",
      title: `${group.label}: ${String(count)}`,
    };
  }

  // ♻️ Lifecycle

  // 🎁 Result
  return { getGroupPillProperties, getTagPillProperties };
}

// 🔏 Private Functions

/**
 * Sets a pill to draw a tag: the symbol that leads its name, then the name.
 */
function getTagPillProperties(id: string, label: string): PillProperties {
  return {
    className: "inline-flex items-center gap-1",
    icon: createElement(TagLead, { id, label }),
    label,
    labelClassName: "",
    testId: "tag-pill-label",
  };
}
