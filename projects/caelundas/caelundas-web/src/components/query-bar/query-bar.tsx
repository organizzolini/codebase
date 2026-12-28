import { defaultStringifySearch, useSearch } from "@tanstack/react-router";
import { Layers, ListTree, MousePointer2 } from "lucide-react";

import { QueryBar as SharedQueryBar } from "@codebase/presentation";

import { useLayoutNames } from "../layouts-skeleton/hooks/use-index-parts/hooks/use-layout-names/use-layout-names";

import { SkyfieldStrips } from "./components/skyfield-strips/skyfield-strips";
import { VIEW_PLACEHOLDER } from "./hooks/use-calendar-query/hooks/use-calendar-catalog/calendar-views.constants";
import { useCalendarCatalog } from "./hooks/use-calendar-query/hooks/use-calendar-catalog/use-calendar-catalog";
import { useCalendarQuery } from "./hooks/use-calendar-query/use-calendar-query";
import { useGroupCapabilities } from "./hooks/use-group-capabilities/use-group-capabilities";
import { useLayoutQuery } from "./hooks/use-layout-parameters/hooks/use-layout-query/use-layout-query";
import { LAYOUT_PLACEHOLDER } from "./hooks/use-layout-parameters/layout-names.constants";
import { isMetricLayout } from "./hooks/use-layout-parameters/layout-names.utilities";
import { useSkyRows } from "./hooks/use-sky-rows/use-sky-rows";
import { DISPLAY_MENUS, PICKER_MENUS } from "./query-string.constants";

import type { AttributeFieldsFragment } from "../../graphql/generated/operations";
import type {
  FacetFieldsFragment,
  PageData,
} from "../calendar-frame/events-api.types";
import type { LayoutName } from "./hooks/use-layout-parameters/layout-names.types";
import type {
  FilterDateRange,
  QueryBarStripName,
  QueryState,
} from "@codebase/presentation";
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

// 🔐 Private Constants

const ICONS = { group: ListTree, page: Layers, select: MousePointer2 };

const SKYFIELD_ENTRIES = [
  {
    label: "Skyfield",
    render: (): ReactNode => (
      <SkyfieldStrips className="flex flex-col items-start gap-2 [&_button]:min-h-11 [&_button]:min-w-11" />
    ),
    value: "View, focus and play",
  },
];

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
  // Each view links to what picking it writes over the link as it is now.
  const previous = useSearch({ from: "/" });

  // 🏗 Setup
  const isSkyfield = layout === "skyfield";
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

  // ♻️ Lifecycle

  // 🏁 Early Returns

  // 🎨 Markup
  return (
    <SharedQueryBar
      {...grouping}
      catalog={catalog}
      className={className}
      date={date}
      displayRows={sky}
      entries={isSkyfield ? SKYFIELD_ENTRIES : undefined}
      facets={{ display: { after: [query.symbolsFacet] } }}
      icons={ICONS}
      locked={locked}
      menus={DISPLAY_MENUS}
      onChange={handleChange}
      ownStrips={isSkyfield && <SkyfieldStrips className="contents" />}
      stripMenus={{
        layout: { placeholder: LAYOUT_PLACEHOLDER },
        select: {
          ...PICKER_MENUS,
          placeholder: layout === "table" ? "Select..." : "Select metrics",
        },
        view: { placeholder: VIEW_PLACEHOLDER },
      }}
      strips={toStrips(layout, Boolean(page))}
      toHref={(next) =>
        `/${defaultStringifySearch(query.toSearch(next, previous))}`
      }
      total={layout === "table" ? page?.total : undefined}
      value={value}
    />
  );
}

// 🔏 Private Functions

/** The strips a layout draws, in order: the page over the table's rows, the columns or metrics where any are selected. */
function toStrips(layout: LayoutName, isPaged: boolean): QueryBarStripName[] {
  if (layout === "skyfield") return ["layout", "display", "view", "filter"];

  const isTable = layout === "table";

  return [
    "layout",
    "display",
    "view",
    ...(isTable && isPaged ? (["page"] as const) : []),
    ...(isTable || isMetricLayout(layout) ? (["select"] as const) : []),
    "group",
    "sort",
    "filter",
  ];
}
