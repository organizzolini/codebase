import { useQueryStripFacet } from "../../../../../hooks/query-strip/use-query-strip-facet/use-query-strip-facet";
import { StripChip } from "../../../../controls/chip/components/strip-chip/strip-chip";
import { TagLead } from "../../../../tags/tag-lead/tag-lead";
import { ALL_TAGS_FIELD } from "../group-strip/components/event-group-model/event-group-fields.constants";

import type { UseSelectStripResult } from "../../../../../hooks/params/use-query-parameters/hooks/use-select-strip/use-select-strip.types";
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
  const { createFacetMenu } = useQueryStripFacet();

  // 🏗 Setup
  const {
    handleColumnReplace,
    handleColumnsPick,
    handleMove,
    handleOnly,
    handleRemove,
    ids,
    isColumnChoice,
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
          handleColumnReplace(column.id, picked);
        },
        relationSelection: {
          onValueChange: (next) => {
            handleColumnsPick(next);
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
