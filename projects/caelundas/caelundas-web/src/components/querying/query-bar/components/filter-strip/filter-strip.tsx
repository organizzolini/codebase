import { useContext, useMemo, useState } from "react";

import {
  Filters,
  Popover,
  PopoverContent,
  PopoverTrigger,
  useMediaQuery,
} from "@codebase/presentation";

import { useEventFilterFields } from "../../../../../hooks/filter-strip/use-event-filter-fields/use-event-filter-fields";
import { useFilterStrip } from "../../../../../hooks/filter-strip/use-filter-strip/use-filter-strip";
import { useFiltering } from "../../../../../hooks/params/use-query-parameters/hooks/use-filtering/use-filtering";
import { useSelecting } from "../../../../../hooks/params/use-query-parameters/hooks/use-selecting/use-selecting";
import { useSelectStripScope } from "../../../../../hooks/query-strip/use-select-strip-scope/use-select-strip-scope";
import { FilterChipRow } from "../../../../controls/chip/components/filter-field-chip/filter-chip-row";
import { FilterFieldChip } from "../../../../controls/chip/components/filter-field-chip/filter-field-chip";
import { FilterCascader } from "../../../../controls/query-cascader/components/filter-cascader/filter-cascader";
import { FACET_POPOVER_CLASS_NAME } from "../../../../controls/query-cascader/query-cascader.constants";
import { OpenDatePickerContext } from "../../../../page/calendar-date-picker/calendar-date-picker.constants";
import { CalendarNavigationSlot } from "../../../../page/calendar-navigation-group/calendar-navigation-slot.constants";
import { QueryStripBase } from "../query-strip-base/query-strip-base";

import { EDITORS, TABLET_QUERY, TITLE } from "./filter-strip.constants";

import type { FacetFieldsFragment } from "../../../../../graphql/generated/operations";
import type { LayoutName } from "../../../../../hooks/layout/use-layout-parameters/layout-names.types";
import type { StripFold } from "../query-strip-base/query-strip-base.types";
import type { ResolvedView } from "../view-strip/components/views/views.types";
import type {
  EventFilterQuery,
  EventFilterValue,
} from "./components/event-filter-model/event-filters.types";
import type { ReactNode } from "react";

// 🔖 Type

/** The facets, layout, opening filter and views. */
export interface FilterStripProperties {
  className?: string;
  /** What a link naming no filter stands for. */
  effectiveFilter?: EventFilterQuery | undefined;
  facets: readonly FacetFieldsFragment[];
  /** How the strip folds; it does not when absent. */
  fold?: StripFold | undefined;
  layout: LayoutName;
  /**
   * The named filters the menu applies in one step, which include the
   * default one the calendar opens on.
   */
  views?: readonly ResolvedView[];
}

// 🧩 Component

/**
 * Renders the active filters as chips and the Filters button; edits show at once and only query-changing ones are written to the link.
 */
export function FilterStrip(
  properties: Readonly<FilterStripProperties>,
): ReactNode {
  const {
    className,
    effectiveFilter,
    facets,
    fold,
    layout,
    views = [],
  } = properties;

  // 🪝 Hooks
  const isTablet = useMediaQuery(TABLET_QUERY);
  const navigation = useContext(CalendarNavigationSlot);
  const openDatePicker = useContext(OpenDatePickerContext);
  const [isOpen, setIsOpen] = useState(false);

  const { handleQueryChange, query } = useFiltering(effectiveFilter, views);
  const { columns } = useSelecting(facets);
  const { createEventFilterFields } = useEventFilterFields();
  const { createDateOpener, deriveFilterStrip, renderFiltersButton } =
    useFilterStrip();
  const { getSelectedColumnIds, restrictFilterFields } = useSelectStripScope();
  const { fields, offeredFields } = useMemo(() => {
    const all = createEventFilterFields(facets);

    return {
      fields: all,
      offeredFields:
        layout === "table"
          ? restrictFilterFields(all, getSelectedColumnIds(columns))
          : all,
    };
  }, [
    columns,
    createEventFilterFields,
    facets,
    getSelectedColumnIds,
    layout,
    restrictFilterFields,
  ]);

  // 🏗 Setup
  // The chips are left out below a tablet, so nothing is folded there.
  const { activeCount, folded, hasChipsAfter, names } = deriveFilterStrip(
    query,
    {
      fields,
      fold,
      isTablet,
    },
  );
  const isAttached =
    navigation !== null || folded !== undefined || hasChipsAfter;

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🏁 Early Returns

  // 🎨 Markup
  return (
    <QueryStripBase
      className={className}
      extras={navigation}
      fold={fold}
      hasChips={hasChipsAfter}
      names={names}
      testId="filter-strip"
      title={TITLE}
      trigger={
        <Popover
          onOpenChange={setIsOpen}
          open={isOpen}
        >
          <PopoverTrigger
            render={renderFiltersButton(activeCount, isAttached)}
          />
          <PopoverContent
            align="start"
            aria-label={TITLE}
            className={FACET_POPOVER_CLASS_NAME}
            sideOffset={8}
          >
            <FilterCascader
              fields={fields}
              offered={offeredFields}
              onDateOpen={createDateOpener(openDatePicker, setIsOpen)}
              onQueryChange={handleQueryChange}
              query={query}
            />
          </PopoverContent>
        </Popover>
      }
    >
      {isTablet ? (
        <Filters<EventFilterValue>
          editors={EDITORS}
          fields={[...fields]}
          onFold={fold?.onFold}
          onQueryChange={handleQueryChange}
          query={query}
          renderChip={(rule) => (
            <FilterFieldChip
              fields={fields}
              offered={offeredFields}
              onQueryChange={handleQueryChange}
              rule={rule}
            />
          )}
          size="sm"
        >
          <FilterChipRow isFolded={folded !== undefined} />
        </Filters>
      ) : null}
    </QueryStripBase>
  );
}
