import { useNavigate } from "@tanstack/react-router";
import { useEffect, useMemo } from "react";

import { useWidthReload } from "../layouts-skeleton/hooks/use-index-parts/hooks/use-wide-viewport/hooks/use-width-reload/use-width-reload";
import { useIndexParts } from "../layouts-skeleton/hooks/use-index-parts/use-index-parts";
import { createEventGroupFields } from "../query-bar/components/layout-strips/components/layout-strip/hooks/use-layout-parameters/hooks/use-layout-query/calendar-search.utilities";
import { useLayoutParameters } from "../query-bar/components/layout-strips/components/layout-strip/hooks/use-layout-parameters/use-layout-parameters";
import { findLoadedFor } from "../query-bar/components/layout-strips/components/page-strip/calendar-page-place.utilities";
import { useUnofferedTags } from "../query-bar/hooks/use-facet-tree/hooks/use-unoffered-tags/use-unoffered-tags";

import { IndexCalendar } from "./components/index-calendar/index-calendar";

import type { CalendarSearch } from "../query-bar/components/layout-strips/components/layout-strip/hooks/use-layout-parameters/hooks/use-layout-query/calendar-search.types";
import type { CalendarData } from "./components/index-calendar/calendar-loader.types";
import type { ReactNode } from "react";

// 🔖 Type

/**
 * Loaded route data, search fields, and viewport state for the landing page.
 */
export interface CalendarPageProperties {
  className?: string;
  columns?: CalendarSearch["select.columns"];
  filter?: CalendarSearch["filter"];
  group?: CalendarSearch["group"];
  isFetching?: boolean;
  isWide?: boolean;
  loaded: CalendarData;
  sort?: CalendarSearch["sort"];
}

// 🧩 Component

/**
 * Resolves default layout, time zone, width reload, and tag pruning around the calendar view.
 */
export function CalendarPage(
  properties: Readonly<CalendarPageProperties>,
): ReactNode {
  const {
    className,
    columns,
    filter,
    group,
    isFetching = false,
    isWide = true,
    loaded,
    sort,
  } = properties;

  // 🪝 Hooks
  const { getDefaultLayout, readTimeZone } = useIndexParts();
  const { dropUnofferedTags } = useUnofferedTags();
  const timeZone = readTimeZone(loaded.dataset);
  const layoutHandlers = useLayoutParameters(timeZone);
  const navigate = useNavigate({ from: "/" });
  useWidthReload({
    isLayoutNamed: layoutHandlers.params.layout !== undefined,
    isWide,
  });

  // 🏗 Setup
  const layout = layoutHandlers.params.layout ?? getDefaultLayout(isWide);
  // What the link names that the menus leave out; the page drops it from the link.
  const unoffered = useMemo(
    () =>
      dropUnofferedTags(
        { filter, group, "select.columns": columns, sort },
        createEventGroupFields(loaded.facets),
      ),
    [columns, dropUnofferedTags, filter, group, loaded.facets, sort],
  );

  // 💪 Handlers

  // ♻️ Lifecycle
  // A link naming a tag a menu leaves out is rewritten without it, in place.
  useEffect(() => {
    if (unoffered !== undefined) {
      void navigate({
        replace: true,
        search: (previous) => ({ ...previous, ...unoffered }),
      });
    }
  }, [navigate, unoffered]);

  // 🏁 Early Returns

  // 🎨 Markup
  return (
    <div
      className={className}
      data-testid="calendar-page"
    >
      <IndexCalendar
        className="contents"
        isFetching={isFetching}
        isWide={isWide}
        layout={layout}
        layoutHandlers={layoutHandlers}
        loaded={loaded}
        shown={findLoadedFor(loaded, layout)}
        timeZone={timeZone}
      />
    </div>
  );
}
