import {
  Describable,
  Nameable,
  PostgresqlUpdatableEntity,
  Sluggable,
} from "@codebase/persistence";

// 🧬 Entities

/** The width of every grammatical axis `name` and `slug`, in characters. */
const AXIS_TEXT_LENGTH = 32;

/**
 * The columns every grammatical axis table shares: a named value with a
 * required note, the instruction given to the model when the value applies.
 */
export abstract class GrammaticalAxis extends Sluggable(
  Describable(
    Nameable(PostgresqlUpdatableEntity, { length: AXIS_TEXT_LENGTH }),
    { required: true },
  ),
  { length: AXIS_TEXT_LENGTH },
) {}
