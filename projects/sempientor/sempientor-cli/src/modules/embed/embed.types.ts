// 🏷️ Types

import type { EmbedSensesInput } from "@codebase/sempientor-core";

/** The parsed `embed` options; each is optional. */
export type EmbedCommandOptions = Pick<EmbedSensesInput, "limit" | "offset">;
