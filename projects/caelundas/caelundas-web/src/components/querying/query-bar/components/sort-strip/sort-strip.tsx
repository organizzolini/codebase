import { ArrowUpDown } from "lucide-react";
import { useMemo } from "react";

import {
  Button,
  ButtonGroup,
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@codebase/presentation";

import { useMetricCatalog } from "../../../../../hooks/use-metric-layout/hooks/use-metric-catalog/use-metric-catalog";
import { useStripLines } from "../../../../../hooks/use-query-params/hooks/use-folding/hooks/use-strip-lines/use-strip-lines";
import { BUTTON_STRIP_CLASS_NAME } from "../../../../../hooks/use-query-params/hooks/use-folding/hooks/use-strip-lines/use-strip-lines.constants";
import { useSelecting } from "../../../../../hooks/use-query-params/hooks/use-selecting/use-selecting";
import { useSorting } from "../../../../../hooks/use-query-params/hooks/use-sorting/use-sorting";
import { StripChip } from "../../../../controls/chip/components/strip-chip/strip-chip";
import { QueryCascader } from "../../../../controls/query-cascader/query-cascader";
import { FACET_POPOVER_CLASS_NAME } from "../../../../controls/query-cascader/query-cascader.constants";
import { keepHiddenValues } from "../../../../controls/query-cascader/query-cascader.utilities";
import { createEventGroupFields } from "../group-strip/components/event-group-model/event-group-fields.utilities";
import { QueryStripBase } from "../query-strip-base/query-strip-base";
import { createFacetMenu } from "../query-strip-facet/query-strip-facet.utilities";

import {
  DEFAULT_SORT_LABEL,
  DEFAULT_SORTS,
  SORT_EXPANDED,
  TITLE,
} from "./sort-strip.constants";
import {
  createLayoutSortItems,
  createSortChipActions,
  getSortChipIcon,
  isSortChoice,
  labelSortChip,
  listSortNames,
  pathSort,
  replaceSortAt,
  toSorts,
  toSortValue,
} from "./sort-strip.utilities";

import type { FacetFieldsFragment } from "../../../../../graphql/generated/operations";
import type { LayoutName } from "../../../../../hooks/use-layout-params/layout-names.types";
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
  const { handleSortChange, sort } = useSorting();
  const { columns, metrics } = useSelecting(facets);
  const { reference } = useStripLines(true);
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
  }, [catalog, columns, facets, metrics, layout]);

  // 🏗 Setup
  const sorts = sort === undefined || sort.length === 0 ? DEFAULT_SORTS : sort;
  const isDefault = sort === undefined || sort.length === 0;

  // 💪 Handlers
  // ♻️ Lifecycle

  // 🏁 Early Returns

  // 🎨 Markup
  return (
    <div
      className={className}
      data-testid="sort-strip"
    >
      <ButtonGroup
        ref={reference}
        aria-label={TITLE}
        className={BUTTON_STRIP_CLASS_NAME}
        data-strip-buttons=""
      >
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
              multiple
              parentBoxes
            />
          </PopoverContent>
        </Popover>
        <QueryStripBase
          fold={fold}
          names={listSortNames(sorts, isDefault, {
            bySlug: catalog.bySlug,
            fields,
          })}
          title={TITLE}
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
      </ButtonGroup>
    </div>
  );
}
