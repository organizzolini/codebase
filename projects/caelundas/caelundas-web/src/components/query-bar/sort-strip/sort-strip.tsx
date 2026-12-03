import { ArrowUpDown } from "lucide-react";
import { useMemo } from "react";

import {
  Button,
  ButtonGroup,
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@codebase/presentation";

import { useMetricCatalog } from "../../../hooks/use-metric-layout/hooks/use-metric-catalog/use-metric-catalog";
import { useStripLines } from "../../../hooks/use-strip-lines/use-strip-lines";
import { BUTTON_STRIP_CLASS_NAME } from "../../../hooks/use-strip-lines/use-strip-lines.constants";
import { QueryCascader } from "../../query-pickers/query-cascader/query-cascader";
import { FACET_POPOVER_CLASS_NAME } from "../../query-pickers/query-cascader/query-cascader.constants";
import { keepHiddenValues } from "../../query-pickers/query-cascader/query-cascader.utilities";
import { createEventGroupFields } from "../group-strip/components/event-group-model/event-group-fields.utilities";
import { QueryStripBase } from "../query-bar/components/query-strip-base/query-strip-base";
import { createFacetMenu } from "../query-bar/components/query-strip-facet/query-strip-facet.utilities";

import { SortChip } from "./components/sort-chip/sort-chip";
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

import type { EventFacet } from "../../calendar-display/events-calendar/components/calendar-loader/calendar-records.types";
import type { LayoutName } from "../../calendar-display/events-calendar/components/layout-names/layout-names.types";
import type { GroupSort } from "../group-strip/components/event-group-tree/event-group-tree.types";
import type { StripFold } from "../query-bar/components/query-strip-base/query-strip-base.types";
import type { ReactNode } from "react";

// 🔖 Type

/** Facets, shown sorts, layout, and the change handler. */
export interface SortStripProperties {
  className?: string;
  /**
   * The columns the table shows; in the table, only they can be newly sorted by.
   */
  columns?: readonly string[] | undefined;
  facets?: readonly EventFacet[] | undefined;
  /** How the strip folds; it does not when absent. */
  fold?: StripFold | undefined;
  layout: LayoutName;
  /**
   * The metrics the metric layouts measure; they can be sorted by any of these.
   */
  metrics?: readonly string[] | undefined;
  onSortChange: (sort: GroupSort[] | undefined) => void;
  sort: readonly GroupSort[] | undefined;
}

// 🧩 Component

/** Renders the Sort button, opening a searchable list to order groups by, with one chip per sort. */
export function SortStrip(
  properties: Readonly<SortStripProperties>,
): ReactNode {
  const {
    className,
    columns,
    facets = [],
    fold,
    layout,
    metrics,
    onSortChange,
    sort,
  } = properties;

  // 🪝 Hooks
  const { catalog } = useMetricCatalog();
  const { reference } = useStripLines(true);
  const fields = useMemo(() => createEventGroupFields(facets), [facets]);
  const items = useMemo(
    () => createLayoutSortItems(layout, { columns, fields, metrics }, catalog),
    [catalog, columns, fields, metrics, layout],
  );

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
                onSortChange(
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
            <SortChip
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
                  onSortChange(replaceSortAt(sorts, index, picked));
                },
                selectable: isSortChoice,
                value: toSortValue([current]),
              })}
              {...createSortChipActions(sorts, index, {
                isDefault,
                onSortChange,
              })}
              title={pathSort(current, fields)}
            />
          ))}
        </QueryStripBase>
      </ButtonGroup>
    </div>
  );
}
