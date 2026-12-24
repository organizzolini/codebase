// 🔐 Private Constants

// 🔑 Public Constants

/** The fields every meander row holds itself, by the column holding each. */
export const MEANDER_COLUMNS: ReadonlyMap<string, string> = new Map([
  ["columns", `"columns"`],
  ["rows", `"rows"`],
]);

/** What settles the ties a query's own sorts leave, before Code. */
export const TIE_COLUMNS = [`"rows"`, `"columns"`];
