import {
  ALIQUOT_TAG_DEFINITIONS,
  QUASI_ALIQUOT_TAG_DEFINITIONS,
} from "./aliquot-tags.constants";
import { PROPERTY_TAG_DEFINITIONS } from "./property-tags.constants";

import type { TagSlug } from "../../../classify/classify.types";
import type { CatalogTagSlug, TagDefinition } from "../../catalog.types";

// 🔐 Private Constants

// 🔑 Public Constants

/** Every tag, one record per slug; a missing slug fails to compile. */
export const TAG_DEFINITIONS: Record<CatalogTagSlug, TagDefinition> = {
  ...PROPERTY_TAG_DEFINITIONS,
  ...ALIQUOT_TAG_DEFINITIONS,
  ...QUASI_ALIQUOT_TAG_DEFINITIONS,
};

/** The friendliness tag for each value friendliness() returns. */
export const FRIENDLINESS_TAG: Record<
  "friendly" | "solitary" | "unknown",
  TagSlug
> = {
  friendly: "friendly",
  solitary: "solitary",
  unknown: "friendliness-unknown",
};

/** Every tag, ordered by rank. */
export const TAGS: readonly TagDefinition[] = Object.values(
  TAG_DEFINITIONS,
).toSorted((a, b) => a.rank - b.rank);

/** Branches numbers carry themselves, beside their children's own tags. */
export const CARRIED_BRANCHES: readonly string[] = [
  "abundant",
  "multi-perfect",
  "prime",
  "superabundant",
];

/** The slugs of a tag's direct children, in rank order. */
export const childrenOf = (branch: string): string[] =>
  TAGS.filter(({ parents }) =>
    (parents as readonly string[]).includes(branch),
  ).map(({ slug }) => slug);
