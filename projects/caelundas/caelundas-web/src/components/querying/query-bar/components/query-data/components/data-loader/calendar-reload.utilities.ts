import { getCalendarReloadKey } from "../data-search/calendar-search.utilities";

import { askedLinks, loadedKeys } from "./calendar-loader.constants";

import type { LinkSearch } from "./calendar-follow.types";

// 🌎 Public Functions

/**
 * Records the link a navigation asked for, and answers whether to reload: for another link, or while a load runs.
 */
export function answerReload(
  search: LinkSearch,
  options: Readonly<{ isPreload: boolean }>,
): boolean {
  const key = getCalendarReloadKey(search);

  if (!options.isPreload) {
    askedLinks.count += 1;
    askedLinks.link = { key, search };
  }

  return key !== loadedKeys.current || askedLinks.run !== undefined;
}

// 🔏 Private Functions
