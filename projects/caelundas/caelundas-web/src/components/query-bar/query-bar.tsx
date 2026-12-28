import { defaultStringifySearch, useRouter } from "@tanstack/react-router";

import { QueryBar as SharedQueryBar } from "@codebase/presentation";

import { useLayoutNames } from "../layouts-skeleton/hooks/use-index-parts/hooks/use-layout-names/use-layout-names";

import { useCalendarCatalog } from "./hooks/use-calendar-query/hooks/use-calendar-catalog/use-calendar-catalog";
import { useCalendarQuery } from "./hooks/use-calendar-query/use-calendar-query";
import { useGroupCapabilities } from "./hooks/use-group-capabilities/use-group-capabilities";
import { useLayoutQuery } from "./hooks/use-layout-parameters/hooks/use-layout-query/use-layout-query";
import { useQueryStrips } from "./hooks/use-query-strips/use-query-strips";
import { useSkyRows } from "./hooks/use-sky-rows/use-sky-rows";
import { BAR_ICONS, DISPLAY_MENUS } from "./query-string.constants";

import type { AttributeFieldsFragment } from "../../graphql/generated/operations";
import type {
  FacetFieldsFragment,
  PageData,
} from "../calendar-frame/events-api.types";
import type { LayoutName } from "./hooks/use-layout-parameters/layout-names.types";
import type { FilterDateRange, QueryState } from "@codebase/presentation";
import type { ReactNode } from "react";

// 🔖 Type

/** The data and layout the strips ask about. */
export interface QueryBarProperties {
  /** The attributes query's rows. */
  attributes: readonly AttributeFieldsFragment[];
  className?: string;
  /** The days the layout shows, drawn as the Filter strip's date range. */
  date?: FilterDateRange | undefined;
  facets: readonly FacetFieldsFragment[];
  layout: LayoutName;
  /** Where the table's page sits; no Page strip without it. */
  page?: null | PageData | undefined;
}

// 🧩 Component

/** Renders the shared query bar over the calendar's link. */
export function QueryBar(properties: Readonly<QueryBarProperties>): ReactNode {
  const { attributes, className, date, facets, layout, page } = properties;

  // 🪝 Hooks
  const query = useCalendarQuery({ attributes, facets, layout });
  const { catalog } = useCalendarCatalog({
    attributes,
    facets,
    grouping: query.value.grouping,
    layout,
    selecting: query.value.selecting,
    sorting: query.value.sorting?.levels,
  });
  const sky = useSkyRows({ layout });
  const { facets: locked, ...grouping } = useGroupCapabilities(layout, facets);
  const { onChange: onLayoutChange } = useLayoutQuery();
  const { parseLayoutName } = useLayoutNames();
  const strips = useQueryStrips({ isPaged: Boolean(page), layout });
  const router = useRouter();

  // 🏗 Setup
  const value = { ...query.value, pagination: query.pagination };

  // 💪 Handlers
  // One writer for the strips, the layout and the page each by its own.
  const handleChange = (next: QueryState): void => {
    const { pagination = query.pagination, ...rest } = next;

    if (next.layout !== value.layout) {
      onLayoutChange({ layout: parseLayoutName(next.layout) });
    } else if (
      JSON.stringify(rest) === JSON.stringify(query.value) &&
      JSON.stringify(pagination) !== JSON.stringify(query.pagination)
    ) {
      query.onPageChange(pagination);
    } else {
      query.onChange(next);
    }
  };

  // Read as a menu asks, so a moving sky never draws the bar again.
  const toHref = (next: QueryState): string => {
    const previous = router.state.matches.at(-1)?.search ?? {};

    return `/${defaultStringifySearch(query.toSearch(next, previous))}`;
  };

  // ♻️ Lifecycle

  // 🏁 Early Returns

  // 🎨 Markup
  return (
    <div className="contents">
      <SharedQueryBar
        {...grouping}
        {...strips}
        catalog={catalog}
        className={className}
        date={date}
        displayRows={sky}
        facets={{ display: { after: [query.symbolsFacet] } }}
        icons={BAR_ICONS}
        locked={locked}
        menus={DISPLAY_MENUS}
        onChange={handleChange}
        toHref={toHref}
        total={layout === "table" ? page?.total : undefined}
        value={value}
      />
    </div>
  );
}
