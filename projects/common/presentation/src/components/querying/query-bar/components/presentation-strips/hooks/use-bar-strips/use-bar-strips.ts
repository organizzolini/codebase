import { BAR_STRIPS, NO_ICONS } from "../../../../query-bar.constants";
import { useDateFacet } from "../../../date-facet/hooks/use-date-facet/use-date-facet";

import type {
  BarStripsOptions,
  PresentationParts,
  UseBarStripsResult,
} from "./use-bar-strips.types";

// 🧩 Hook

/**
 * Works out what a page adds to each strip of the bar.
 */
export function useBarStrips(
  options: Readonly<BarStripsOptions>,
): UseBarStripsResult {
  const { date, displayRows, facets, hint, icons, locked, menus } = options;
  const { stripMenus, strips = BAR_STRIPS, toHref } = options;

  // 🪝 Hooks
  const { toDateFacet } = useDateFacet();

  // 🏗 Setup
  const added: BarStripsOptions["facets"] = {
    ...(date && { filter: { before: [toDateFacet(date)] } }),
    ...(locked && { group: locked }),
    ...facets,
  };

  const presentation: PresentationParts = {
    displayRows,
    icons: icons === false ? NO_ICONS : icons,
    toHref,
  };
  const hidden = BAR_STRIPS.filter((name) => !strips.includes(name));

  // 💪 Handlers
  const toStripParts: UseBarStripsResult["toStripParts"] = (name) => ({
    facets: added[name],
    hint: name === "group" ? hint : undefined,
    icon: presentation.icons?.[name],
    menus: stripMenus?.[name] ?? menus,
  });

  // ♻️ Lifecycle

  // 🎁 Result
  return { hidden, presentation, toStripParts };
}
