import type { MeanderRecord } from "@codebase/meanderaw-db";

// 🏷️ Types

/** A meander and the attributes to link it to. */
export interface LinkedRecord {
  readonly attributeIds: readonly string[];
  readonly meander: MeanderRecord;
}

/** A stored meander's id and the attributes to link it to. */
export interface MeanderLinks {
  readonly attributeIds: readonly string[];
  readonly meanderId: string;
}
