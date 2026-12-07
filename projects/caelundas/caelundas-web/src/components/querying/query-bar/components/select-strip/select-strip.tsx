import { useSelectStrip } from "../../../../../hooks/params/use-query-parameters/hooks/use-select-strip/use-select-strip";
import { StripChip } from "../../../../controls/chip/components/strip-chip/strip-chip";
import { TagLead } from "../../../../tags/tag-lead/tag-lead";
import { QueryStripBase } from "../query-strip-base/query-strip-base";

import { ColumnPicker } from "./components/column-picker/column-picker";
import { TITLE } from "./select-strip.constants";

import type { FacetFieldsFragment } from "../../../../../graphql/generated/operations";
import type { LayoutName } from "../../../../../hooks/layout/use-layout-parameters/layout-names.types";
import type { StripFold } from "../query-strip-base/query-strip-base.types";
import type { ReactNode } from "react";

// 🔖 Type

/** Facets and layout; the columns shown are the link's. */
export interface SelectStripProperties {
  className?: string;
  facets?: readonly FacetFieldsFragment[] | undefined;
  /** How the strip folds; it does not when absent. */
  fold?: StripFold | undefined;
  layout: LayoutName;
}

// 🧩 Component

/** Renders the Select button, opening a searchable list of columns to show in the table, with one chip per column and its ellipsis menu. */
export function SelectStrip(
  properties: Readonly<SelectStripProperties>,
): ReactNode {
  const { className, facets = [], fold, layout } = properties;

  // 🪝 Hooks
  const {
    handleColumnsPick,
    handleMove,
    handleOnly,
    handleRemove,
    ids,
    isColumnChoice,
    items,
    shown,
  } = useSelectStrip(facets);

  // 🏗 Setup

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🏁 Early Returns
  if (layout !== "table") {
    return null;
  }

  // 🎨 Markup
  return (
    <QueryStripBase
      className={className}
      fold={fold}
      names={shown.map((column) => column.name ?? column.label)}
      testId="select-strip"
      title={TITLE}
      trigger={
        <ColumnPicker
          ids={ids}
          isColumnChoice={isColumnChoice}
          items={items}
          onColumnsPick={handleColumnsPick}
        />
      }
    >
      {shown.map((column, index) => (
        <StripChip
          key={column.id}
          icon={
            <TagLead
              icon={column.icon}
              id={column.id}
              label={column.label}
            />
          }
          label={column.name ?? column.label}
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
          placeholder="Select columns"
          title={column.label}
        />
      ))}
    </QueryStripBase>
  );
}
