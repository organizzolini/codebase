import type { Column } from "./measure-sql.types";

// 🔐 Private Constants

// 🔑 Public Constants

/** The column a reserved sort key orders groups by, open edges infinite. */
export const SORT_COLUMNS: Readonly<Record<string, Column>> = {
  end: ["first_end", "min(coalesce(e.t, 'infinity'::double precision))"],
  start: ["first_start", "min(coalesce(e.f, '-infinity'::double precision))"],
};

/** The window that stops each interval counting time already covered. */
export const REACH_SQL =
  "rows between unbounded preceding and 1 preceding) as reach";

/** A select item naming `value`, plain where it already is that column. */
export const toNamedSql = (value: string, name: string): string =>
  value === `e.${name}` ? value : `${value} as ${name}`;
