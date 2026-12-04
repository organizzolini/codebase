import { useMemo } from "react";

import {
  DERIVED_FIELDS,
  DERIVED_LABELS,
  NUMBER_FIELD_OPERATORS,
  TAG_FIELD_OPERATORS,
} from "../../../../../components/calendar-query/calendar-filters/components/event-filter-model/event-filter-fields.constants";
import {
  createRootIcon,
  createTagOptions,
  describeRoot,
  listOfferedValues,
} from "../../../../../components/calendar-query/calendar-filters/components/event-filter-model/event-filter-fields.utilities";
import {
  NUMBER_OPERATORS,
  TAG_FIELD_PREFIX,
  TAG_OPERATORS,
  TAG_OPTIONS_EDITOR,
} from "../../../../../components/calendar-query/calendar-filters/components/event-filter-model/event-filters.constants";
import {
  getSelectedColumnIds,
  restrictFilterFields,
} from "../../../../../components/calendar-query/calendar-select-strip/calendar-select-strip-scope.utilities";

import { useTagRender } from "./hooks/use-tag-render/use-tag-render";

import type { EventFacet } from "../../../../../components/calendar-display/events-calendar/components/calendar-loader/calendar-records.types";
import type { CalendarViewName } from "../../../../../components/calendar-display/events-calendar/components/calendar-views/calendar-views.types";
import type { EventFilterField } from "../../../../../components/calendar-query/calendar-filters/components/event-filter-model/event-filters.types";
import type { UseFilterFieldsResult } from "./use-filter-fields.types";

// 🧩 Hook

/**
 * Creates the filter fields of an event and describes a tag option.
 */
export function useFilterFields(): UseFilterFieldsResult {
  // 🪝 Hooks

  const { describeTagOption, isNumericFacet, renderTagValue } = useTagRender();

  // 🏗 Setup

  // 💪 Handlers
  const result = useMemo(() => {
    /**
     * Builds the field for one tag root.
     */
    const toTagField = (facet: EventFacet): EventFilterField => {
      if (isNumericFacet(facet)) {
        return {
          defaultOperator: NUMBER_OPERATORS.eq,
          description: describeRoot(facet),
          icon: createRootIcon(facet),
          id: `${TAG_FIELD_PREFIX}${facet.id}`,
          label: facet.name,
          operators: NUMBER_FIELD_OPERATORS,
          type: "number",
        };
      }

      const options = createTagOptions(
        facet,
        listOfferedValues(facet.values, "isFilterable"),
      );

      return {
        defaultOperator: TAG_OPERATORS.isAnyOf,
        description: describeRoot(facet),
        editor: TAG_OPTIONS_EDITOR,
        icon: createRootIcon(facet),
        id: `${TAG_FIELD_PREFIX}${facet.id}`,
        label: facet.name,
        operators: TAG_FIELD_OPERATORS,
        options,
        renderValue: renderTagValue,
        type: "multiselect",
      };
    };
    /**
     * Builds the filter fields: one per tag root in the facets.
     */
    const createEventFilterFields = (
      facets: readonly EventFacet[],
    ): EventFilterField[] => {
      const fields: EventFilterField[] = [];

      // Loops rather than mapping callbacks keep the page's call stacks shallow.
      for (const facet of facets) {
        if (
          facet.values.length > 0 &&
          !DERIVED_LABELS.has(facet.name.toLowerCase())
        ) {
          fields.push(toTagField(facet));
        }
      }

      return [...fields, ...DERIVED_FIELDS];
    };

    /**
     * The filter fields of the facets and those a view offers.
     */
    const listFilterFields = (
      facets: readonly EventFacet[],
      view: CalendarViewName,
      columns: readonly string[] | undefined,
    ): { fields: EventFilterField[]; offered: readonly EventFilterField[] } => {
      const all = createEventFilterFields(facets);

      return {
        fields: all,
        offered:
          view === "table"
            ? restrictFilterFields(all, getSelectedColumnIds(columns))
            : all,
      };
    };

    return { createEventFilterFields, describeTagOption, listFilterFields };
  }, [describeTagOption, isNumericFacet, renderTagValue]);

  // ♻️ Lifecycle

  // 🎁 Result
  return { ...result };
}
