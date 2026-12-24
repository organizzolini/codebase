import type { QueryStrip } from "@codebase/interface";

// 🏷️ Types

/** One thing the dictionary query can name, before it is served. */
export interface DictionaryAttributeDefinition {
  name: string;
  note: string;
  /** Absent for a text attribute and one only selected. */
  options?: readonly DictionaryOptionDefinition[];
  slug: string;
  strips: QueryStrip[];
}

/** One option of a discrete attribute. */
export interface DictionaryOptionDefinition<Value extends string = string> {
  name: string;
  note?: string;
  slug: string;
  /** What the database stores, or the band; empty for none. */
  value: Value;
}
