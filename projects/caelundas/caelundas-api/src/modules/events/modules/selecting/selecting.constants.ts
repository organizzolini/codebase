import { z } from "zod";

// 🔐 Private Constants

// 🔑 Public Constants

/** The columns an event has that a selection may name. */
export const EVENT_COLUMNS = ["name", "start", "end", "duration"] as const;

/** What a selection's columns are read with. */
export const columnsSchema = z.array(z.enum(EVENT_COLUMNS));

/** The id of a tag. */
export const tagIdSchema = z.uuid();
