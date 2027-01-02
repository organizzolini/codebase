import { LayoutStrip } from "./components/layout-strip/layout-strip";
import { SettingsStrip } from "./components/settings-strip/settings-strip";
import { ViewStrip } from "./components/view-strip/view-strip";

import type {
  QueryBarIcons,
  QueryBarPickStripProperties,
  QueryBarStripProperties,
} from "../../query-bar.types";
import type { ViewStripProperties } from "./components/view-strip/view-strip";
import type { ReactNode } from "react";

// 🔖 Type

/** What every strip takes, and the icons in place of their own. */
export interface PresentationStripsProperties extends Omit<
  QueryBarStripProperties,
  "className" | "facets" | "icon"
> {
  /** The strips left out. */
  hidden?: readonly string[] | undefined;
  icons?: QueryBarIcons | undefined;
  /** Draws this strip alone. */
  only?: "layout" | "settings" | "view" | undefined;
  /** A page's own rows and facets of Settings. */
  settingsRows?:
    | Pick<
        QueryBarPickStripProperties,
        "facets" | "isOpen" | "items" | "onClose" | "onPick" | "picked"
      >
    | undefined;
  toHref?: ViewStripProperties["toHref"];
}

// 🧩 Component

/**
 * Renders the strips of how results are shown: settings, layout and view.
 */
export function PresentationStrips(
  properties: Readonly<PresentationStripsProperties>,
): ReactNode {
  const {
    hidden = [],
    icons,
    only,
    settingsRows,
    toHref,
    ...strip
  } = properties;

  // 🪝 Hooks

  // 🏗 Setup
  const isDrawn = (
    name: NonNullable<PresentationStripsProperties["only"]>,
  ): boolean => (only === undefined || only === name) && !hidden.includes(name);

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🏁 Early Returns

  // 🎨 Markup
  return (
    <>
      {isDrawn("settings") && (
        <SettingsStrip
          {...strip}
          {...settingsRows}
          icon={icons?.settings}
        />
      )}
      {isDrawn("layout") && (
        <LayoutStrip
          {...strip}
          icon={icons?.layout}
        />
      )}
      {isDrawn("view") && (
        <ViewStrip
          {...strip}
          icon={icons?.view}
          toHref={toHref}
        />
      )}
    </>
  );
}
