import { Entity } from "typeorm";

import { PostgresqlUpdatableEntity } from "../../../src/modules/postgresql/modules/base-entities/updatable.entities";
import { Describable } from "../../../src/modules/postgresql/modules/shared-columns/describable.entities";
import { Emotable } from "../../../src/modules/postgresql/modules/shared-columns/emotable.entities";
import { Nameable } from "../../../src/modules/postgresql/modules/shared-columns/nameable.entities";
import { Sluggable } from "../../../src/modules/postgresql/modules/shared-columns/sluggable.entities";

/** A required note, an optional emoji and name and slug columns of 16 characters. */
@Entity({ name: "short_note_rows" })
export class ShortNoteRow extends Sluggable(
  Nameable(
    Emotable(Describable(PostgresqlUpdatableEntity, { required: true })),
    { length: 16 },
  ),
  { length: 16 },
) {}
