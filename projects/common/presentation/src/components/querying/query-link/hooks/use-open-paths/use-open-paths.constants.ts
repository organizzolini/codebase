// 🔐 Private Constants

// 🔑 Public Constants

/** The most of the link `open` takes: proxies stop near 8 KB. */
export const OPEN_MAXIMUM_LENGTH = 6000;

/** The page every heading is counted at, so paging never overflows. */
export const OPEN_COUNTED_PAGE = 999_999;

/** Moving through headings adds no history and keeps the reader still. */
export const IN_PLACE = { replace: true, resetScroll: false };

/** Joins a heading's filters into its key in `open`. */
export const PATH_SEPARATOR = ">";

/** Said when one heading too many is opened. */
export const OPEN_REFUSED_NOTICE =
  "Too many headings are open. Close some to open more.";
