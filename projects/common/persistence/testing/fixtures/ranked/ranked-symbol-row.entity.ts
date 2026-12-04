import { Entity } from "typeorm";

import { PostgresqlUpdatableEntity } from "../../../src/modules/postgresql/modules/base-entities/updatable.entity";
import { Describable } from "../../../src/modules/postgresql/modules/shared-columns/describable.entity";
import { Emotable } from "../../../src/modules/postgresql/modules/shared-columns/emotable.entity";
import { Nameable } from "../../../src/modules/postgresql/modules/shared-columns/nameable.entity";
import { Sluggable } from "../../../src/modules/postgresql/modules/shared-columns/sluggable.entity";
import { Sortable } from "../../../src/modules/postgresql/modules/shared-columns/sortable.entity";
import { Symbolizable } from "../../../src/modules/postgresql/modules/shared-columns/symbolizable.entity";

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
