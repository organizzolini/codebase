import { slugify } from "../../../database/modules/database-seeding/database-seeding.utilities";
import { GRAMMAR_NAME_ORDER } from "../../grammar.constants";

import type { GrammarValueNames } from "../../grammar.types";

// 🌎 Public Functions

/**
 * Builds a grammar's Title Case name from its axis value names; a Finite form
 * is left out when a mood is chosen.
 */
export function describeGrammarName(values: GrammarValueNames): string {
  return GRAMMAR_NAME_ORDER.flatMap((axis) => {
    const valueName = values[axis];

    if (valueName === null) {
      return [];
    }

    if (axis === "form" && valueName === "Finite" && values.mood !== null) {
      return [];
    }

    return [axis === "person" ? `${valueName} Person` : valueName];
  }).join(" ");
}

/** Builds a grammar's slug from its display name. */
export function describeGrammarSlug(name: string): string {
  return slugify(name);
}

// 🔏 Private Functions
