// 🔐 Private Constants

// 🔑 Public Constants

/** The element holding a row's input. */
export const INPUT_SELECTOR = '[data-slot="query-option-input"]';

/** The element a linked row is drawn inside. */
export const LINK_SELECTOR = '[data-slot="query-option-link"]';

/** The most search matches drawn, since thousands freeze a browser. */
export const QUERY_MENU_MATCH_LIMIT = 200;

/** Said while the rest of the attributes are read. */
export const QUERY_MENU_LOADING_REASON = "Loading the rest…";

/** Said when a search's matches pass the limit. */
export const QUERY_MENU_CUT_REASON = `Showing the first ${String(QUERY_MENU_MATCH_LIMIT)} matches.`;

/** Joins the values in a row's key; no slug holds it. */
export const QUERY_MENU_KEY_SEPARATOR = "\u001F";
