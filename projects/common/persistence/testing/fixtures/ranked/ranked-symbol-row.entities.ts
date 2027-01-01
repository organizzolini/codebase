import { Entity } from "typeorm";

import { PostgresqlUpdatableEntity } from "../../../src/modules/postgresql/modules/base-entities/base-entities.entities";
import {
  Describable,
  Emotable,
  Nameable,
  Sluggable,
  Sortable,
  Symbolizable,
} from "../../../src/modules/postgresql/modules/shared-columns/shared-columns.entities";

// 🧬 Entities

/** Every shared column, with the emoji required and the default lengths. */
@Entity({ name: "ranked_symbol_rows" })
export class RankedSymbolRow extends Sortable(
  Sluggable(
    Nameable(
      Emotable(Symbolizable(Describable(PostgresqlUpdatableEntity)), {
        required: true,
      }),
    ),
  ),
) {}
