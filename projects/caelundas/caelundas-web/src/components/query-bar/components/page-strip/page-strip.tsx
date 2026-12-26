import { Layers } from "lucide-react";

import { PageStrip as SharedPageStrip } from "@codebase/presentation";

import type { PageData } from "../../../calendar-frame/events-api.types";
import type { UseCalendarQueryResult } from "../../hooks/use-calendar-query/use-calendar-query.types";
import type { AnyQueryCatalog, QueryState } from "@codebase/presentation";
import type { ReactNode } from "react";

// 🔖 Type

/** The sizes, the query and where the page sits. */
export interface PageStripProperties {
  catalog: AnyQueryCatalog;
  className?: string;
  page: PageData;
  query: Pick<UseCalendarQueryResult, "onPageChange" | "pagination" | "value">;
}

// 🧩 Component

/** Renders the shared Page strip over the table's rows. */
export function PageStrip(
  properties: Readonly<PageStripProperties>,
): ReactNode {
  const { catalog, className = "contents", page, query } = properties;

  // 🪝 Hooks

  // 🏗 Setup

  // 💪 Handlers
  const handleChange = (next: QueryState): void => {
    query.onPageChange(next.pagination ?? query.pagination);
  };

  // ♻️ Lifecycle

  // 🏁 Early Returns

  // 🎨 Markup
  return (
    <div
      className={className}
      data-testid="page-strip"
    >
      <SharedPageStrip
        catalog={catalog}
        className="contents"
        icon={Layers}
        onChange={handleChange}
        total={page.total}
        value={{ ...query.value, pagination: query.pagination }}
      />
    </div>
  );
}
