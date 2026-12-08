import { useMemo } from "react";

import { useMetricCatalog } from "../../../../../hooks/layout/use-metric-layout/hooks/use-metric-catalog/use-metric-catalog";
import { useSortLabels } from "../../../../../hooks/query-strip/use-sort-strip/hooks/use-sort-labels/use-sort-labels";
import { useSortStrip } from "../../../../../hooks/query-strip/use-sort-strip/use-sort-strip";
import { useFacetTree } from "../../../../../hooks/query/use-facet-tree/use-facet-tree";
import { useSelectQuery } from "../../../../../hooks/query/use-select-query/use-select-query";
import { useSortQuery } from "../../../../../hooks/query/use-sort-query/use-sort-query";
import { QueryStripBase } from "../query-strip-base/query-strip-base";

import { SortBaseButton } from "./components/sort-base-button/sort-base-button";
import { SortFacetButton } from "./components/sort-facet-button/sort-facet-button";
import { DEFAULT_SORTS, TITLE } from "./sort-strip.constants";

import type { FacetFieldsFragment } from "../../../../../graphql/generated/operations";
import type { LayoutName } from "../../../../../hooks/layout/use-layout-parameters/layout-names.types";
import type { StripFold } from "../query-strip-base/query-strip-base.types";
import type { ReactNode } from "react";

// 🔖 Type

/** Facets and layout; the sorts, columns and metrics are the link's. */
export interface SortStripProperties {
  className?: string;
  facets?: readonly FacetFieldsFragment[] | undefined;
  /** How the strip folds; it does not when absent. */
  fold?: StripFold | undefined;
  layout: LayoutName;
}

// 🧩 Component

/** Renders the Sort button, opening a searchable list to order groups by, with one chip per sort. */
export function SortStrip(
  properties: Readonly<SortStripProperties>,
): ReactNode {
  const { className, facets = [], fold, layout } = properties;

  // 🪝 Hooks
  const { catalog } = useMetricCatalog();
  const { createLayoutSortItems } = useSortStrip();
  const { listSortNames } = useSortLabels();
  const { isDefault, onChange, value: sort } = useSortQuery();
  const { value: selected } = useSelectQuery(layout, facets);
  const { fields, items: tags } = useFacetTree({
    capability: "sort",
    facets,
    isLimited: layout === "table",
    selected,
  });
  const items = useMemo(
    () =>
      createLayoutSortItems(
        layout,
        { columns: selected, metrics: selected, tags },
        catalog,
      ),
    [catalog, createLayoutSortItems, layout, selected, tags],
  );

  // 🏗 Setup
  const sorts = isDefault ? DEFAULT_SORTS : sort;

  // ♻️ Lifecycle

  // 🏁 Early Returns

  // 🎨 Markup
  return (
    <QueryStripBase
      className={className}
      fold={fold}
      names={listSortNames(sorts, isDefault, {
        bySlug: catalog.bySlug,
        fields,
      })}
      testId="sort-strip"
      title={TITLE}
      trigger={
        <SortBaseButton
          items={items}
          onSortChange={onChange}
          sorts={sorts}
        />
      }
    >
      {sorts.map((current, index) => (
        <SortFacetButton
          key={`${current.sortKey ?? ""}|${current.tag ?? ""}`}
          bySlug={catalog.bySlug}
          current={current}
          fields={fields}
          index={index}
          isDefault={isDefault}
          items={items}
          onSortChange={onChange}
          sorts={sorts}
        />
      ))}
    </QueryStripBase>
  );
}
