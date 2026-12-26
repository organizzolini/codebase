import type { AttributeIndex } from "../../../attributes/attributes.types";

// 🏷️ Types

/** The attributes by key, and their links to events. */
export interface AttributeSource {
  index: AttributeIndex;
  /** The links as a relation, each attribute under every one above it. */
  links: string;
}
