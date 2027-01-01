import { Entity } from "typeorm";

import { PostgresqlUpdatableEntity } from "../../../src/modules/postgresql/modules/base-entities/base-entities.entities";
import {
  Describable,
  Emotable,
  Nameable,
  Sluggable,
} from "../../../src/modules/postgresql/modules/shared-columns/shared-columns.entities";

// 🧬 Entities

/** A required note, an optional emoji, and name and slug columns of 16 characters, the slug not unique. */
@Entity({ name: "short_note_rows" })
export class ShortNoteRow extends Sluggable(
  Nameable(
    Emotable(Describable(PostgresqlUpdatableEntity, { required: true })),
    { length: 16 },
  ),
  { length: 16, unique: false },
) {}
