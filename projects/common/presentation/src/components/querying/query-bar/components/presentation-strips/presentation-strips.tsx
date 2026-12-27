import { DisplayStrip } from "./components/display-strip/display-strip";
import { LayoutStrip } from "./components/layout-strip/layout-strip";
import { SelectStrip } from "./components/select-strip/select-strip";
import { ViewStrip } from "./components/view-strip/view-strip";

import type {
  AnyCatalogStripProperties,
  QueryBarIcons,
} from "../../query-bar.types";
import type { ReactNode } from "react";

// 🔖 Type

/** What every strip takes, and the icons in place of their own. */
export interface PresentationStripsProperties extends Omit<
  AnyCatalogStripProperties,
  "className" | "facets" | "icon"
> {
  icons?: QueryBarIcons | undefined;
  /** Draws this strip alone. */
  only?: "display" | "layout" | "select" | "view" | undefined;
}

// 🧩 Component

/**
 * Renders the strips of how results are shown: layout, display, view and select.
 */
export function PresentationStrips(
  properties: Readonly<PresentationStripsProperties>,
): ReactNode {
  const { icons, only, ...strip } = properties;

  // 🪝 Hooks

  // 🏗 Setup
  const isDrawn = (name: PresentationStripsProperties["only"]): boolean =>
    only === undefined || only === name;

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🏁 Early Returns

  // 🎨 Markup
  return (
    <>
      {isDrawn("layout") && (
        <LayoutStrip
          {...strip}
          icon={icons?.layout}
        />
      )}
      {isDrawn("display") && (
        <DisplayStrip
          {...strip}
          icon={icons?.display}
        />
      )}
      {isDrawn("view") && (
        <ViewStrip
          {...strip}
          icon={icons?.view}
        />
      )}
      {isDrawn("select") && (
        <SelectStrip
          {...strip}
          icon={icons?.select}
        />
      )}
    </>
  );
}
