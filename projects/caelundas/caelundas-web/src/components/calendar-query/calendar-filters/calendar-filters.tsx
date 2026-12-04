import { useContext, useState } from "react";

import {
  ButtonGroup,
  Filters,
  Popover,
  PopoverContent,
  PopoverTrigger,
  useMediaQuery,
} from "@codebase/presentation";

import { useFilterQuery } from "../../../hooks/query/use-filter-query/use-filter-query";
import { useFilterTree } from "../../../hooks/query/use-filter-strip/hooks/use-filter-tree/use-filter-tree";
import { useFilterStrip } from "../../../hooks/query/use-filter-strip/use-filter-strip";
import { useStripLines } from "../../../hooks/query/use-strip-lines/use-strip-lines";
import { OpenDatePickerContext } from "../../calendar-controls/calendar-date-picker/calendar-date-picker.constants";
import { CalendarNavigationSlot } from "../../calendar-controls/calendar-navigation-group/calendar-navigation-slot.constants";

import {
  EDITORS,
  FILTER_HEAD_CLASS_NAME,
  STRIP_CLASS_NAME,
  TABLET_QUERY,
  TITLE,
} from "./calendar-filters.constants";
import { FilterCascader } from "./components/filter-cascader/filter-cascader";
import { FilterChipRow } from "./components/filter-chip-row/filter-chip-row";
import { FilterFieldChip } from "./components/filter-field-chip/filter-field-chip";

import type { StripFold } from "../calendar-group-strip/components/strip-fold-button/strip-fold-button.types";
import type {
  EventFilterField,
  EventFilterQuery,
  EventFilterValue,
} from "./components/event-filter-model/event-filters.types";
import type { ResolvedPreset } from "./components/presets/presets.types";
import type { ReactNode } from "react";

// 🔖 Type

/** The filterable attributes, the filter tree, and its edit handler. */
export interface CalendarFiltersProperties {
  className?: string;
  fields: readonly EventFilterField[];
  filter: EventFilterQuery | undefined;
  /** How the strip folds; it does not when absent. */
  fold?: StripFold | undefined;
  /**
   * The fields the Filters list offers, when fewer than `fields`; filters already on the others stay.
   */
  offeredFields?: readonly EventFilterField[];
  /**
   * Called with every edit to write back to the link: the whole tree, empty
   * once nothing is left.
   */
  onFilterChange: (filter: EventFilterQuery) => void;
  /**
   * The named filters the menu applies in one step, which include the
   * default one the calendar opens on.
   */
  presets?: readonly ResolvedPreset[];
}

// 🧩 Component

/**
 * Renders the active filters as chips and the Filters button; edits show at once and only query-changing ones are written to the link.
 */
export function CalendarFilters(
  properties: Readonly<CalendarFiltersProperties>,
): ReactNode {
  const {
    className,
    fields,
    filter,
    fold,
    offeredFields,
    onFilterChange,
    presets = [],
  } = properties;

  // 🪝 Hooks
  const {
    createDateOpener,
    deriveFilterStrip,
    renderFiltersButton,
    renderFoldButton,
  } = useFilterStrip();

  const { countActiveEventFilterRules } = useFilterTree();

  const isTablet = useMediaQuery(TABLET_QUERY);
  const navigation = useContext(CalendarNavigationSlot);
  const openDatePicker = useContext(OpenDatePickerContext);
  const [isOpen, setIsOpen] = useState(false);
  const { reference: stripReference } = useStripLines();

  const { handleQueryChange, query } = useFilterQuery(
    filter,
    presets,
    onFilterChange,
  );
  const activeCount = countActiveEventFilterRules(query);

  // 🏗 Setup
  // The chips are left out below a tablet, so nothing is folded there.
  const { folded, hasChipsAfter, names } = deriveFilterStrip(query, {
    activeCount,
    fields,
    fold,
    isTablet,
  });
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
      data-testid="calendar-filters"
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
                offered={offeredFields ?? fields}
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
