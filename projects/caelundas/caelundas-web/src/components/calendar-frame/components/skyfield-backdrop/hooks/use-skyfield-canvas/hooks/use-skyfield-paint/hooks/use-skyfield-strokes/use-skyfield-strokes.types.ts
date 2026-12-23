import type { SkyfieldSkyFieldsFragment } from "../../../../../../../../../../graphql/generated/operations";

// 🏷️ Types

/** A sky's stars, one batch for each color. */
export interface UseSkyfieldStrokesResult {
  /** Stars by color. */
  batches: ReadonlyMap<string, SkyfieldSkyFieldsFragment["stars"]>;
}
