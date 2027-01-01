import { useRouter } from "@tanstack/react-router";
import { Orbit } from "lucide-react";

import {
  QueryBar as SharedQueryBar,
  useLoadingCatalog,
} from "@codebase/presentation";

import { NotificationsDialog } from "./components/notifications-dialog/notifications-dialog";
import { SkyfieldPanel } from "./components/skyfield-panel/skyfield-panel";
import { SkyfieldStrips } from "./components/skyfield-strips/skyfield-strips";
import { useCalendarCatalog } from "./hooks/use-calendar-query/hooks/use-calendar-catalog/use-calendar-catalog";
import { useCalendarQuery } from "./hooks/use-calendar-query/use-calendar-query";
import { useExportRows } from "./hooks/use-export-rows/use-export-rows";
import { useGroupCapabilities } from "./hooks/use-group-capabilities/use-group-capabilities";
import { useHiddenStrips } from "./hooks/use-hidden-strips/use-hidden-strips";
import { useLayoutQuery } from "./hooks/use-layout-parameters/hooks/use-layout-query/use-layout-query";
import { useSettingsRows } from "./hooks/use-settings-rows/use-settings-rows";

import type { AttributeFieldsFragment } from "../../graphql/generated/operations";
import type {
  PageData,
  ValuedAttribute,
} from "../calendar-frame/events-api.types";
import type { LayoutName } from "./hooks/use-layout-parameters/layout-names.types";
import type {
  FilterDateRange,
  QueryState,
  QueryBarProperties as SharedQueryBarProperties,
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
  /** Whether the page loads, with its attributes when there are none. */
  isLoading?: boolean | undefined;
  layout: LayoutName;
  /** Where the table's page sits; no Page strip without it. */
  page?: null | PageData | undefined;
  /** How many results the layout draws, which the sheet's closing button says. */
  total?: number | undefined;
  valuedAttributes: readonly ValuedAttribute[];
}

// 🧩 Component

/** Renders the shared query bar over the calendar's link, with the sky's own rows and strips. */
export function QueryBar(properties: Readonly<QueryBarProperties>): ReactNode {
  const {
    attributes,
    className,
    date,
    isLoading = false,
    layout,
    page,
    total,
    valuedAttributes,
  } = properties;
  const isUnread = isLoading && attributes.length === 0;

  // 🪝 Hooks
  const query = useCalendarQuery({
    attributes,
    isUnread,
    layout,
    valuedAttributes,
  });
  const { catalog } = useCalendarCatalog({
    attributes,
    grouping: query.value.grouping,
    isUnread,
    layout,
    selecting: query.value.selecting,
    sorting: query.value.sorting?.facets,
    valuedAttributes,
  });
  const { toLoadingCatalog } = useLoadingCatalog();
  const { hidden } = useHiddenStrips(layout, page, isLoading);
  const { isOpen, onClose, ...rows } = useSettingsRows({ layout });
  const exporting = useExportRows({
    attributes,
    isUnread,
    layout,
    value: query.value,
    valuedAttributes,
  });
  const grouping = useGroupCapabilities(layout, valuedAttributes);
  const { onChange: onLayoutChange } = useLayoutQuery();
  const { buildLocation } = useRouter();

  // 🏗 Setup
  const isSkyfield = layout === "skyfield";

  // 💪 Handlers
  // The link's layout and page have writers of their own.
  const handleChange: SharedQueryBarProperties["onChange"] = (
    next,
    options,
  ) => {
    const { pagination = query.pagination, ...rest } = next;

    if (next.layout !== query.value.layout) {
      onLayoutChange(query.readLayoutOption(next.layout), options?.replace);
    } else if (
      JSON.stringify(rest) === JSON.stringify(query.value) &&
      JSON.stringify(pagination) !== JSON.stringify(query.pagination)
    ) {
      query.onPageChange(pagination);
    } else {
      query.onChange(next);
    }
  };

  // Asked as the View menu opens, so a sky change need not draw the bar again.
  const toHref = (next: QueryState): string =>
    buildLocation({
      from: "/",
      search: (previous) => query.toSearch(next, previous),
      to: "/",
    }).href;

  // ♻️ Lifecycle

  // 🏁 Early Returns

  // 🎨 Markup
  return (
    <div
      className={className}
      data-testid="query-bar"
    >
      <SharedQueryBar
        {...grouping}
        catalog={isUnread ? toLoadingCatalog(catalog, query.value) : catalog}
        className="contents"
        data-testid="shared-query-bar"
        date={date}
        entries={
          isSkyfield
            ? [
                {
                  icon: Orbit,
                  keepsPage: true,
                  label: "Skyfield",
                  render: () => (
                    <SkyfieldPanel className="flex flex-col gap-2" />
                  ),
                  value: "View, focus and play",
                },
              ]
            : []
        }
        hidden={hidden}
        onChange={handleChange}
        ownStrips={isSkyfield ? <SkyfieldStrips className="contents" /> : null}
        settingsRows={{
          ...rows,
          facets: { after: [query.symbolsFacet] },
          items: [...exporting.items, ...rows.items],
        }}
        toHref={toHref}
        // No count is known before the events are.
        total={isLoading ? undefined : total}
        value={{ ...query.value, pagination: query.pagination }}
      />
      <NotificationsDialog
        className="contents"
        isOpen={isOpen}
        onClose={onClose}
      />
    </div>
  );
}
