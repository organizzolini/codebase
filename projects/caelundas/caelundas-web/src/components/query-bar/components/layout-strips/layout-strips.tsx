import { LayoutStrip } from "./components/layout-strip/layout-strip";
import { PageStrip } from "./components/page-strip/page-strip";
import { ViewStrip } from "./components/view-strip/view-strip";

import type { PageData } from "../../../calendar-frame/events-api.types";
import type { LayoutName } from "./components/layout-strip/hooks/use-layout-parameters/layout-names.types";
import type { ReactNode } from "react";

// 🔖 Type

/**
 * Active layout and page placement for fixed strips.
 */
export interface LayoutStripsProperties {
  className?: string;
  /** The Display strip, drawn after Layout. */
  display?: ReactNode;
  layout?: LayoutName;
  page?: null | PageData | undefined;
}

// 🧩 Component

/**
 * Renders the leading Layout, Display, View and Page strips of the query bar.
 */
export function LayoutStrips(
  properties: Readonly<LayoutStripsProperties>,
): ReactNode {
  const { className, display, layout = "calendar-month", page } = properties;

  // 🪝 Hooks

  // 🏗 Setup

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🏁 Early Returns

  // 🎨 Markup
  return (
    <div
      className={className}
      data-testid="layout-strips"
    >
      <LayoutStrip
        className="contents"
        layout={layout}
      />
      {display}
      <ViewStrip className="contents" />
      {layout === "skyfield" ? null : (
        <PageStrip
          className="contents"
          layout={layout}
          page={page}
        />
      )}
    </div>
  );
}
