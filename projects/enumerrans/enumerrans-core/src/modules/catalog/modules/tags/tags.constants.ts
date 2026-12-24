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

/** Tags with no member known anywhere; each note says none are known. */
export const NO_KNOWN_MEMBERS: readonly CatalogTagSlug[] = [
  "quasi-aspiring",
  "quasi-perfect",
];

/** Tags no stored number carries; members may lie beyond. */
export const NO_MEMBERS_IN_RANGE: readonly CatalogTagSlug[] = [
  "magnitude-10001-100000",
  "magnitude-100001-1000000",
  "quad-perfect",
  "quasi-sociable",
  "quasi-unresolved",
  "sociable",
];

/** Every tag, ordered by rank. */
export const TAGS: readonly TagDefinition[] = Object.values(
  TAG_DEFINITIONS,
).toSorted((a, b) => a.rank - b.rank);

/** Branches numbers carry; `other` keeps only their own. */
export const CARRIED_BRANCHES: readonly string[] = [
  "abundant",
  "multi-perfect",
  "prime",
  "superabundant",
];

/** Every tag's ancestors: its parents, theirs, and on up. */
export const TAG_ANCESTORS: ReadonlyMap<string, ReadonlySet<string>> = new Map(
  TAGS.map(({ parents, slug }) => {
    const above = new Set(parents);
    // A set also walks what is added to it on the way.
    for (const ancestor of above) {
      for (const parent of TAG_DEFINITIONS[ancestor].parents) above.add(parent);
    }

    return [slug, above];
  }),
);

/** The slugs of a tag's direct children, in rank order. */
export const childrenOf = (branch: string): string[] =>
  TAGS.filter(({ parents }) =>
    (parents as readonly string[]).includes(branch),
  ).map(({ slug }) => slug);

/** Whether a tag is anywhere below a branch. */
export const isBelow = (slug: string, branch: string): boolean =>
  TAG_ANCESTORS.get(slug)?.has(branch) === true;
