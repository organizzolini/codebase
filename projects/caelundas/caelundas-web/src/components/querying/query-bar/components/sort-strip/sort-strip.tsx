import { useMemo } from "react";

import { useMetricCatalog } from "../../../../../hooks/layout/use-metric-layout/hooks/use-metric-catalog/use-metric-catalog";
import { useSelecting } from "../../../../../hooks/params/use-query-parameters/hooks/use-selecting/use-selecting";
import { useSorting } from "../../../../../hooks/params/use-query-parameters/hooks/use-sorting/use-sorting";
import { useSortLabels } from "../../../../../hooks/query-strip/use-sort-strip/hooks/use-sort-labels/use-sort-labels";
import { useSortStrip } from "../../../../../hooks/query-strip/use-sort-strip/use-sort-strip";
import { createEventGroupFields } from "../group-strip/components/event-group-model/event-group-fields.utilities";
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
  const { handleSortChange, sort } = useSorting();
  const { columns, metrics } = useSelecting(facets);
  const { fields, items } = useMemo(() => {
    const all = createEventGroupFields(facets);

    return {
      fields: all,
      items: createLayoutSortItems(
        layout,
        { columns, fields: all, metrics },
        catalog,
      ),
    };
  }, [catalog, columns, createLayoutSortItems, facets, metrics, layout]);

  // 🏗 Setup
  const sorts = sort === undefined || sort.length === 0 ? DEFAULT_SORTS : sort;
  const isDefault = sort === undefined || sort.length === 0;

  // 💪 Handlers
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
          onSortChange={handleSortChange}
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
          onSortChange={handleSortChange}
          sorts={sorts}
        />
      ))}
    </QueryStripBase>
  );
}
