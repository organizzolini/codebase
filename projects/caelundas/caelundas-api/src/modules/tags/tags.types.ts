import type { facetRowSchema } from "./tags.constants";
import type { z } from "zod";

// 🏷️ Types

/** One row of the facets statement. */
export type FacetRow = z.infer<typeof facetRowSchema>;
