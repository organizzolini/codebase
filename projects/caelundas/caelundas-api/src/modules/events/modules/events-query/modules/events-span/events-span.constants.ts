// 🔐 Private Constants

// 🔑 Public Constants

/** The first day any matched event starts or ends on, open edges left out. */
export const FIRST_DAY_SQL =
  "min(case when isfinite(m.start_local_day) then m.start_local_day when isfinite(m.end_local_day) then m.end_local_day end)";

/** The last day any matched event starts or ends on, open edges left out. */
export const LAST_DAY_SQL =
  "max(case when isfinite(m.end_local_day) then m.end_local_day when isfinite(m.start_local_day) then m.start_local_day end)";
