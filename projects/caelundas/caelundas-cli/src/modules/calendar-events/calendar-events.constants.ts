import moment from "moment-timezone";

import { POSTGRES_MAXIMUM_PARAMETERS } from "../../caelundas-cli.constants";
import { maximumDate, minimumDate } from "../input/input.constants";

// 🔐 Private Constants

// 🔑 Public Constants

/** Columns an upsert binds; the database assigns id and stamps. */
export const CALENDAR_EVENT_INSERT_COLUMNS = [
  "end",
  "latitude",
  "longitude",
  "name",
  "note",
  "start",
  "timezone",
] as const;

/** The columns that identify an event, which a conflicting upsert matches on. */
export const CALENDAR_EVENT_CONFLICT_COLUMNS = [
  "name",
  "start",
  "end",
  "latitude",
  "longitude",
] as const;

/** The database columns a conflicting upsert overwrites; `created_at` is kept. */
export const CALENDAR_EVENT_UPDATE_COLUMNS = [
  "updated_at",
  "note",
  "timezone",
] as const;

/** Rows per `INSERT`, sized so a batch stays under {@link POSTGRES_MAXIMUM_PARAMETERS}. */
export const CALENDAR_EVENT_BATCH_SIZE = Math.floor(
  POSTGRES_MAXIMUM_PARAMETERS / CALENDAR_EVENT_INSERT_COLUMNS.length,
);

/** Event-attribute links per `INSERT`, two bind parameters each. */
export const CALENDAR_EVENT_ATTRIBUTE_BATCH_SIZE = Math.floor(
  POSTGRES_MAXIMUM_PARAMETERS / 2,
);

/** A span starting at or before this minute is open: nothing earlier is searched. */
export const EARLIEST_START = moment.utc(minimumDate);

/** A span ending at or after this minute is open: nothing later is searched. */
export const LATEST_END = moment
  .utc(maximumDate)
  .endOf("day")
  .startOf("minute");

/** Decimal places the `latitude` and `longitude` columns store. */
export const COORDINATE_DECIMAL_PLACES = 6;
