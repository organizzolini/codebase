import { useContext, useMemo, useState } from "react";

import {
  ButtonGroup,
  Filters,
  Popover,
  PopoverContent,
  PopoverTrigger,
  useMediaQuery,
} from "@codebase/presentation";

import { useFiltering } from "../../../../../hooks/use-query-params/hooks/use-filtering/use-filtering";
import { useStripLines } from "../../../../../hooks/use-query-params/hooks/use-folding/hooks/use-strip-lines/use-strip-lines";
import { useSelecting } from "../../../../../hooks/use-query-params/hooks/use-selecting/use-selecting";
import { FilterChipRow } from "../../../../controls/chip/components/filter-field-chip/filter-chip-row";
import { FilterFieldChip } from "../../../../controls/chip/components/filter-field-chip/filter-field-chip";
import { FilterCascader } from "../../../../controls/query-cascader/components/filter-cascader/filter-cascader";
import { OpenDatePickerContext } from "../../../../page/calendar-date-picker/calendar-date-picker.constants";
import { CalendarNavigationSlot } from "../../../../page/calendar-navigation-group/calendar-navigation-slot.constants";
import {
  getSelectedColumnIds,
  restrictFilterFields,
} from "../select-strip/select-strip-scope.utilities";

import { createEventFilterFields } from "./components/event-filter-model/event-filter-fields.utilities";
import {
  EDITORS,
  FILTER_HEAD_CLASS_NAME,
  STRIP_CLASS_NAME,
  TABLET_QUERY,
  TITLE,
} from "./filter-strip.constants";
import {
  createDateOpener,
  deriveFilterStrip,
  renderFiltersButton,
  renderFoldButton,
} from "./filter-strip.utilities";

import type { FacetFieldsFragment } from "../../../../../graphql/generated/operations";
import type { LayoutName } from "../../../../../hooks/use-layout-params/layout-names.types";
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
  const { reference: stripReference } = useStripLines();

  const { handleQueryChange, query } = useFiltering(effectiveFilter, views);
  const { columns } = useSelecting(facets);
  const { fields, offeredFields } = useMemo(() => {
    const all = createEventFilterFields(facets);

    return {
      fields: all,
      offeredFields:
        layout === "table"
          ? restrictFilterFields(all, getSelectedColumnIds(columns))
          : all,
    };
  }, [columns, facets, layout]);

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
    <div
      ref={stripReference}
      className={className}
      data-testid="filter-strip"
    >
      <div
        className={STRIP_CLASS_NAME}
        data-attached={isAttached ? "" : undefined}
      >
        <div
          className={FILTER_HEAD_CLASS_NAME}
          data-strip-item=""
        >
          <ButtonGroup aria-label="Filter">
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
                className="w-80 max-w-[90vw] p-0"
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
          </ButtonGroup>
          {navigation}
          {renderFoldButton(folded, names, hasChipsAfter)}
        </div>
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
      </div>
    </div>
  );
}
