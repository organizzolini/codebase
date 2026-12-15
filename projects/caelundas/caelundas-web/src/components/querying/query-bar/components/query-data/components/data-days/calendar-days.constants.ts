// 🔐 Private Constants

// 🔑 Public Constants

// The length of a `YYYY-MM-DD` day.
export const DAY_LENGTH = "YYYY-MM-DD".length;

export const DAY_MILLISECONDS = 86_400_000;

// One formatter per zone for the offset, built once for the same reason.
export const OFFSET_FORMATS = new Map<string, Intl.DateTimeFormat>();

// One formatter per zone: the table formats every event's day, and building
// a formatter costs far more than using one.
export const DATE_FORMATS = new Map<string, Intl.DateTimeFormat>();

// The month grid always draws six weeks, so it shows up to six days of the
// previous month and up to fourteen of the next; a whole week either side
// covers both.
export const MONTH_LEADING_DAYS = 7;

export const MONTH_TRAILING_DAYS = 14;

export const WEEK_DAYS = 7;

// A zone's midnight lies within a day of UTC's.
export const BUFFER_DAYS = 1;

// A range layout shows up to a year at once, so a link can never ask for
// the whole dataset.
export const MAXIMUM_RANGE_DAYS = 366;
