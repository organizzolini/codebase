import { useMemo } from "react";

import { ButtonGroup, Filters, FiltersBuilder } from "@codebase/presentation";

import { useFilterChecks } from "../../../hooks/filters/use-filter-checks/use-filter-checks";
import { useFilterQueryFields } from "../../../hooks/filters/use-filter-query-fields/use-filter-query-fields";
import { useFilterReading } from "../../../hooks/filters/use-filter-reading/use-filter-reading";
import { useFiltersButton } from "../../../hooks/filters/use-filters-button/use-filters-button";
import { useFilterQuery } from "../../../hooks/use-filter-query/use-filter-query";
import { STRIP_CLASS } from "../gallery-cascader/components/gallery-segment/gallery-segment.constants";
import { PICKER_CLASS } from "../gallery-cascader/gallery-cascader.constants";

import { FilterChipRow } from "./components/filter-chip-row/filter-chip-row";
import { FILTERS_TITLE } from "./gallery-filters.constants";

import type { FilterField } from "./components/filter-model/filter-model.types";
import type {
  FilterLink,
  GalleryFilterQuery,
  GalleryFilterValue,
} from "./components/filter-query/filter-query.types";
import type { ReactNode } from "react";

// 🔖 Type

/**
 * The fields, the link, and its change handler.
 */
export interface GalleryFiltersProperties {
  className?: string;
  fields: readonly FilterField[];
  link: FilterLink;
  /** Called with what the link holds, whenever an edit changes it. */
  onLinkChange: (link: FilterLink) => void;
}

// 🧩 Component

/**
 * Renders one button group: the Filter button, whose popover picks an attribute, and a chip for each rule, edited in its own popover.
 */
export function GalleryFilters(
  properties: Readonly<GalleryFiltersProperties>,
): ReactNode {
  const { className, fields, link, onLinkChange } = properties;

  // 🪝 Hooks
  const { isQueryAllowed } = useFilterChecks();
  const { countActiveRules } = useFilterReading();

  const { createFilterQueryFields } = useFilterQueryFields();

  const { renderFiltersButton } = useFiltersButton();

  const { handleQueryChange, query } = useFilterQuery(
    link,
    fields,
    onLinkChange,
  );
  const queryFields = useMemo(
    () => createFilterQueryFields(fields),
    [createFilterQueryFields, fields],
  );

  // 🏗 Setup
  const activeCount = countActiveRules(query, fields);

  // 💪 Handlers
  const handleBeforeChange = (next: GalleryFilterQuery): boolean =>
    isQueryAllowed(next, fields);

  // ♻️ Lifecycle

  // 🏁 Early Returns

  // 🎨 Markup
  return (
    <div
      className={className}
      data-testid="gallery-filters"
    >
      <Filters<GalleryFilterValue>
        fieldPickerClassName={PICKER_CLASS}
        fields={queryFields}
        onBeforeQueryChange={handleBeforeChange}
        onQueryChange={handleQueryChange}
        query={query}
        size="sm"
      >
        <ButtonGroup
          aria-label={FILTERS_TITLE}
          className={STRIP_CLASS}
        >
          <FiltersBuilder trigger={renderFiltersButton(activeCount)} />
          <FilterChipRow />
        </ButtonGroup>
      </Filters>
    </div>
  );
}
