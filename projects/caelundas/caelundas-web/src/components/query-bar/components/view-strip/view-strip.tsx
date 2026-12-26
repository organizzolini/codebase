import { defaultStringifySearch, useSearch } from "@tanstack/react-router";

import { ViewStrip as SharedViewStrip } from "@codebase/presentation";

import { VIEW_PLACEHOLDER } from "../../hooks/use-calendar-query/hooks/use-calendar-catalog/calendar-views.constants";

import type { UseCalendarQueryResult } from "../../hooks/use-calendar-query/use-calendar-query.types";
import type { AnyQueryCatalog, QueryState } from "@codebase/presentation";
import type { ReactNode } from "react";

// 🔖 Type

/** The views offered, and the query a pick writes. */
export interface ViewStripProperties {
  catalog: AnyQueryCatalog;
  className?: string;
  query: Pick<UseCalendarQueryResult, "onChange" | "toSearch" | "value">;
}

// 🧩 Component

/** Renders the shared View strip, each view a link to what picking it writes. */
export function ViewStrip(
  properties: Readonly<ViewStripProperties>,
): ReactNode {
  const { catalog, className = "contents", query } = properties;

  // 🪝 Hooks
  // Read here, so a sky change renders this strip alone again.
  const previous = useSearch({ from: "/" });

  // 🏗 Setup

  // 💪 Handlers
  const toHref = (next: QueryState): string =>
    `/${defaultStringifySearch(query.toSearch(next, previous))}`;

  // ♻️ Lifecycle

  // 🏁 Early Returns

  // 🎨 Markup
  return (
    <div
      className={className}
      data-testid="view-strip"
    >
      <SharedViewStrip
        catalog={catalog}
        className="contents"
        menus={{ placeholder: VIEW_PLACEHOLDER }}
        onChange={query.onChange}
        toHref={toHref}
        value={query.value}
      />
    </div>
  );
}
