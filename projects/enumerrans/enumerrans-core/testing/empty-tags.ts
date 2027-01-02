import type { CatalogTagSlug } from "../src/modules/catalog/catalog.types";

/** Tags with no member known anywhere; each note says none are known. */
export const NO_KNOWN_MEMBERS: readonly CatalogTagSlug[] = [
  "quasi-aspiring",
  "quasi-perfect",
];

/** Tags no stored number carries; members may lie beyond. */
export const NO_MEMBERS_IN_RANGE: readonly CatalogTagSlug[] = [
  "magnitude-100000-999999",
  "magnitude-1000000-9999999",
  "quad-perfect",
  "quasi-sociable",
  "quasi-unresolved",
  "sociable",
];
