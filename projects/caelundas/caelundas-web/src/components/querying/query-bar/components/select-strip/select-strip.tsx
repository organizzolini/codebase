import { useSelectStrip } from "../../../../../hooks/params/use-query-parameters/hooks/use-select-strip/use-select-strip";
import { QueryStripBase } from "../query-strip-base/query-strip-base";

import { SelectBaseButton } from "./components/select-base-button/select-base-button";
import { SelectFacetButton } from "./select-facet-button";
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
  const select = useSelectStrip(facets);
  const { handleColumnsPick, ids, isColumnChoice, items, shown } = select;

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
        <SelectBaseButton
          ids={ids}
          isColumnChoice={isColumnChoice}
          items={items}
          onColumnsPick={handleColumnsPick}
        />
      }
    >
      {shown.map((column, index) => (
        <SelectFacetButton
          key={column.id}
          column={column}
          index={index}
          select={select}
        />
      ))}
    </QueryStripBase>
  );
}
