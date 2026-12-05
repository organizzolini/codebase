import { z } from "zod";

import { MAXIMUM_AGENDA_DAYS } from "./layout-names.constants";

// ♟️ Constants

export const calendarDateSchema = z.iso.date();

// The table lists up to a year at a time, so a link can never ask for the
// whole dataset at once.
export const agendaDaysSchema = z
  .number()
  .int()
  .min(1)
  .max(MAXIMUM_AGENDA_DAYS);
