import { DisplayStrip } from "./components/display-strip/display-strip";
import { LayoutStrip } from "./components/layout-strip/layout-strip";
import { SelectStrip } from "./components/select-strip/select-strip";
import { ViewStrip } from "./components/view-strip/view-strip";

import type {
  QueryBarIcons,
  QueryBarStripProperties,
} from "../../query-bar.types";
import type { ReactNode } from "react";

// 🔖 Type

/** What every strip takes, and the icons in place of their own. */
export interface PresentationStripsProperties extends Omit<
  QueryBarStripProperties,
  "className" | "facets" | "icon"
> {
  icons?: QueryBarIcons | undefined;
}

// 🧩 Component

/**
 * Renders the strips of how results are shown: layout, display, view and select.
 */
export function PresentationStrips(
  properties: Readonly<PresentationStripsProperties>,
): ReactNode {
  const { icons, ...strip } = properties;

  // 🪝 Hooks

  // 🏗 Setup

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🏁 Early Returns

  // 🎨 Markup
  return (
    <>
      <LayoutStrip
        {...strip}
        icon={icons?.layout}
      />
      <DisplayStrip
        {...strip}
        icon={icons?.display}
      />
      <ViewStrip
        {...strip}
        icon={icons?.view}
      />
      <SelectStrip
        {...strip}
        icon={icons?.select}
      />
    </>
  );
}
