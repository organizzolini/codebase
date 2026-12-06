import { ArrowUpDown } from "lucide-react";
import { useMemo } from "react";

import {
  Button,
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@codebase/presentation";

import { useMetricCatalog } from "../../../../../hooks/layout/use-metric-layout/hooks/use-metric-catalog/use-metric-catalog";
import { useSelecting } from "../../../../../hooks/params/use-query-parameters/hooks/use-selecting/use-selecting";
import { useSorting } from "../../../../../hooks/params/use-query-parameters/hooks/use-sorting/use-sorting";
import { useQueryStripFacet } from "../../../../../hooks/query-strip/use-query-strip-facet/use-query-strip-facet";
import { useSortLabels } from "../../../../../hooks/query-strip/use-sort-strip/hooks/use-sort-labels/use-sort-labels";
import { useSortStrip } from "../../../../../hooks/query-strip/use-sort-strip/use-sort-strip";
import { StripChip } from "../../../../controls/chip/components/strip-chip/strip-chip";
import { QueryCascader } from "../../../../controls/query-cascader/query-cascader";
import { FACET_POPOVER_CLASS_NAME } from "../../../../controls/query-cascader/query-cascader.constants";
import { createEventGroupFields } from "../group-strip/components/event-group-model/event-group-fields.utilities";
import { QueryStripBase } from "../query-strip-base/query-strip-base";

import {
  DEFAULT_SORT_LABEL,
  DEFAULT_SORTS,
  SORT_EXPANDED,
  TITLE,
} from "./sort-strip.constants";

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
  const { createFacetMenu, keepHiddenValues } = useQueryStripFacet();
  const {
    createLayoutSortItems,
    createSortChipActions,
    isSortChoice,
    replaceSortAt,
    toSorts,
    toSortValue,
  } = useSortStrip();
  const { getSortChipIcon, labelSortChip, listSortNames, pathSort } =
    useSortLabels();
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
        <Popover>
          <PopoverTrigger
            render={
              <Button
                size="sm"
                variant="outline"
              >
                <ArrowUpDown aria-hidden="true" />
                {TITLE}
              </Button>
            }
          />
          <PopoverContent
            align="start"
            aria-label="Sort by"
            className={FACET_POPOVER_CLASS_NAME}
          >
            <QueryCascader
              cascade={false}
              defaultExpanded={SORT_EXPANDED}
              items={items}
              mode="tree"
              onValueChange={(next) => {
                handleSortChange(
                  toSorts(
                    keepHiddenValues(next, toSortValue(sorts), items),
                    sorts,
                  ),
                );
              }}
              placeholder="Sort by..."
              selectable={isSortChoice}
              value={toSortValue(sorts)}
              verb="Sort"
              multiple
              parentBoxes
            />
          </PopoverContent>
        </Popover>
      }
    >
      {sorts.map((current, index) => (
        <StripChip
          key={`${current.key}|${current.tag ?? ""}`}
          direction={current.direction}
          icon={getSortChipIcon(current, fields, catalog.bySlug)}
          label={
            isDefault
              ? DEFAULT_SORT_LABEL
              : labelSortChip(current, fields, catalog.bySlug)
          }
          menu={createFacetMenu(items, {
            defaultExpanded: SORT_EXPANDED,
            onPick: (picked) => {
              handleSortChange(replaceSortAt(sorts, index, picked));
            },
            selectable: isSortChoice,
            value: toSortValue([current]),
          })}
          {...createSortChipActions(sorts, index, {
            isDefault,
            onSortChange: handleSortChange,
          })}
          placeholder="Sort by..."
          title={pathSort(current, fields)}
        />
      ))}
    </QueryStripBase>
  );
}
