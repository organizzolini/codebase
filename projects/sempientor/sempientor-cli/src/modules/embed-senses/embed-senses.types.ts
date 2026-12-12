// 🏷️ Types

import type { EmbedSensesInput } from "@codebase/sempientor-core";

/** The parsed `embed-senses` options; each is optional. */
export type EmbedSensesCommandOptions = Pick<
  EmbedSensesInput,
  "limit" | "offset"
>;
