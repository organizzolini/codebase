import { Entity } from "typeorm";

import { PostgresqlUpdatableEntity } from "../../../src/modules/postgresql/modules/base-entities/updatable.entities";
import { Describable } from "../../../src/modules/postgresql/modules/shared-columns/describable.entities";
import { Emotable } from "../../../src/modules/postgresql/modules/shared-columns/emotable.entities";
import { Nameable } from "../../../src/modules/postgresql/modules/shared-columns/nameable.entities";
import { Sluggable } from "../../../src/modules/postgresql/modules/shared-columns/sluggable.entities";
import { Sortable } from "../../../src/modules/postgresql/modules/shared-columns/sortable.entities";
import { Symbolizable } from "../../../src/modules/postgresql/modules/shared-columns/symbolizable.entities";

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
