import type { AttributeIndex } from "../../../../../attributes/attributes.types";

// 🏷️ Types

/** The relations the levels read, each a name or a parenthesized select. */
export interface GroupingSource {
  events: string;
  links: string;
}

/** What every level of one read compiles with. */
export interface LevelContext {
  index: AttributeIndex;
  parameters: unknown[];
  source: GroupingSource;
}
