import {
  Describable,
  PostgresqlUpdatableEntity,
  Symbolizable,
} from "@codebase/persistence";

// 🧬 Entities

/**
 * The two optional columns every subject and lookup row carries besides its
 * emoji, which a subject requires and a lookup may omit: a `note` and a
 * `symbol`, shared through `Describable` and `Symbolizable`. Values are stored
 * exactly as given, variation selectors included.
 */
export abstract class SymbolicEntity extends Symbolizable(
  Describable(PostgresqlUpdatableEntity),
) {}
