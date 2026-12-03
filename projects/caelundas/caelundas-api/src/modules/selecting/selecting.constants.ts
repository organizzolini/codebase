import { z } from "zod";

import { TAG_INFO_SQL } from "../tags/tags.constants";

// ♟️ Constants

/** The columns an event has that a selection may name. */
export const EVENT_COLUMNS = ["name", "start", "end", "duration"] as const;

/** What a selection's columns are read with. */
export const columnsSchema = z.array(z.enum(EVENT_COLUMNS));

/** Prefix of a tag root's field id. */
export const TAG_ROOT_PREFIX = "tag:";

/** The id of a tag. */
export const tagIdSchema = z.uuid();

/** The paths of the selectable tags among those named. */
export const SELECTABLE_TAG_PATHS_SQL = `
  with ${TAG_INFO_SQL}
  select p.tag_path as path
  from tag_paths p
  join tags t on t.id = p.tag_id
  where t.is_selectable and p.tag_id = any($1::uuid[])
`;

/** One row of {@link SELECTABLE_TAG_PATHS_SQL}. */
export const pathRowSchema = z.object({ path: z.string() });
