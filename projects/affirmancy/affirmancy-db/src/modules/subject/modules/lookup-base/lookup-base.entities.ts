import { Emotable, Nameable, Sluggable } from "@codebase/persistence";

import { SymbolicEntity } from "../symbolic/symbolic.entities";

// 🧬 Entities

/** The widest name and slug a lookup holds, in characters. */
const LOOKUP_TEXT_LENGTH = 64;

/**
 * The base of every lookup table: a named value, such as a season or a suit.
 * The name and slug are unique, the slug is kebab case and a stated emoji only
 * emoji characters, each checked.
 */
export abstract class LookupBase extends Sluggable(
  Nameable(Emotable(SymbolicEntity), { length: LOOKUP_TEXT_LENGTH }),
  { length: LOOKUP_TEXT_LENGTH },
) {}
