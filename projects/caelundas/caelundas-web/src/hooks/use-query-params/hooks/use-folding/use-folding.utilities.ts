import type { QueryParameters } from "../../use-query-params.types";

// 🌎 Public Functions

/**
 * The link change for the folded strips: none folded leaves the key out.
 */
export function toFoldChange(
  fold: string | undefined,
): Partial<QueryParameters> {
  return { fold: fold === "" ? undefined : fold };
}
