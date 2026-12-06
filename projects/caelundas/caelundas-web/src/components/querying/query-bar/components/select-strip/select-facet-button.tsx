import {
  isColumnChoice,
  toColumnIds,
} from "../../../../../hooks/use-query-params/hooks/use-select-strip/use-select-strip.utilities";
import { StripChip } from "../../../../controls/chip/components/strip-chip/strip-chip";
import { TagLead } from "../../../../tags/tag-lead/tag-lead";
import { ALL_TAGS_FIELD } from "../group-strip/components/event-group-model/event-group-fields.constants";
import { createFacetMenu } from "../query-strip-facet/query-strip-facet.utilities";

import type { UseSelectStripResult } from "../../../../../hooks/use-query-params/hooks/use-select-strip/use-select-strip.types";
import type { TableColumn } from "../../../../layouts/table/table.types";
import type { ReactNode } from "react";

// 🔖 Type

/**
 * A selected value, its position, and the strip's selection state.
 */
export interface SelectFacetButtonProperties {
  className?: string;
  column: TableColumn;
  index: number;
  select: UseSelectStripResult;
}

// 🧩 Component

/**
 * Renders one Select facet and its menu.
 */
export function SelectFacetButton(
  properties: Readonly<SelectFacetButtonProperties>,
): ReactNode {
  const { className, column, index, select } = properties;

  // 🪝 Hooks

  // 🏗 Setup
  const {
    handleColumnsChange,
    handleMove,
    handleOnly,
    handleRemove,
    ids,
    items,
    shown,
  } = select;

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🏁 Early Returns

  // 🎨 Markup
  return (
    <StripChip
      className={className ?? ""}
      icon={
        <TagLead
          icon={column.icon}
          id={column.id}
          label={column.label}
        />
      }
      label={column.name ?? column.label}
      menu={createFacetMenu(items, {
        defaultExpanded: [ALL_TAGS_FIELD],
        onPick: (picked) => {
          handleColumnsChange([
            ...new Set(ids.map((id) => (id === column.id ? picked : id))),
          ]);
        },
        relationSelection: {
          onValueChange: (next) => {
            handleColumnsChange(toColumnIds(next, ids));
          },
          value: ids,
        },
        selectable: isColumnChoice,
        value: [column.id],
        verb: "Select",
      })}
      onMoveLeft={
        index === 0
          ? undefined
          : () => {
              handleMove(index, -1);
            }
      }
      onMoveRight={
        index === shown.length - 1
          ? undefined
          : () => {
              handleMove(index, 1);
            }
      }
      onOnly={
        shown.length === 1
          ? undefined
          : () => {
              handleOnly(column.id);
            }
      }
      onRemove={() => {
        handleRemove(index);
      }}
      placeholder="Select..."
      title={column.label}
    />
  );
}
