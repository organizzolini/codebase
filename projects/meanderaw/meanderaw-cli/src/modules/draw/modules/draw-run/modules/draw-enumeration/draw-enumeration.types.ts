import type { MeanderRecord } from "@codebase/meanderaw-db";

// 🏷️ Types

/** A meander and its place in the draw, which `meander_tags` joins by. */
export type NumberedMeander = MeanderRecord & { readonly number: number };
