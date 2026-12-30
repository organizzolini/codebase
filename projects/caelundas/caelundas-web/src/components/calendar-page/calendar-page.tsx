import { useIndexParts } from "../layouts-skeleton/hooks/use-index-parts/use-index-parts";
import { useLayoutParameters } from "../query-bar/hooks/use-layout-parameters/use-layout-parameters";

import { IndexCalendar } from "./components/index-calendar/index-calendar";
import { useLoadedRead } from "./hooks/use-loaded-read/use-loaded-read";

import type { CalendarData } from "./components/index-calendar/calendar-loader.types";
import type { ReactNode } from "react";

// 🔖 Type

/**
 * Loaded route data, search fields, and viewport state for the landing page.
 */
export interface CalendarPageProperties {
  className?: string;
  isFetching?: boolean;
  isLoading?: boolean;
  isWide?: boolean;
  loaded: CalendarData;
}

// 🧩 Component

/**
 * Resolves the default layout and time zone around the calendar view.
 */
export function CalendarPage(
  properties: Readonly<CalendarPageProperties>,
): ReactNode {
  const {
    className,
    isFetching = false,
    isLoading = false,
    isWide = true,
    loaded,
  } = properties;

  // 🪝 Hooks
  const { getDefaultLayout, readTimeZone } = useIndexParts();
  const timeZone = readTimeZone(loaded.dataset);
  const layoutHandlers = useLayoutParameters(timeZone);
  const { findLoadedFor } = useLoadedRead();

  // 🏗 Setup
  const layout = layoutHandlers.params.layout ?? getDefaultLayout(isWide);
  // 💪 Handlers

  // ♻️ Lifecycle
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
        isLoading={isLoading}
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
