import { LayoutStrip as SharedLayoutStrip } from "@codebase/presentation";

import { useLayoutQuery } from "../../hooks/use-layout-parameters/hooks/use-layout-query/use-layout-query";
import { LAYOUT_PLACEHOLDER } from "../../hooks/use-layout-parameters/layout-names.constants";
import { parseLayoutName } from "../../hooks/use-layout-parameters/layout-names.utilities";

import type { QueryCatalog, QueryState } from "@codebase/presentation";
import type { ReactNode } from "react";

// 🔖 Type

/** The layouts offered, and the one shown. */
export interface LayoutStripProperties {
  catalog: QueryCatalog;
  className?: string;
  value: QueryState;
}

// 🧩 Component

/** Renders the shared Layout strip, a pick writing the layout to the link from the first page. */
export function LayoutStrip(
  properties: Readonly<LayoutStripProperties>,
): ReactNode {
  const { catalog, className = "contents", value } = properties;

  // 🪝 Hooks
  const { onChange } = useLayoutQuery();

  // 🏗 Setup

  // 💪 Handlers
  const handleChange = (next: QueryState): void => {
    onChange({ layout: parseLayoutName(next.layout), page: undefined });
  };

  // ♻️ Lifecycle

  // 🏁 Early Returns

  // 🎨 Markup
  return (
    <div
      className={className}
      data-testid="layout-strip"
    >
      <SharedLayoutStrip
        catalog={catalog}
        className="contents"
        menus={{ placeholder: LAYOUT_PLACEHOLDER }}
        onChange={handleChange}
        value={value}
      />
    </div>
  );
}
