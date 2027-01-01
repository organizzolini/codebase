import { Entity, Index, TableInheritance } from "typeorm";

import { PostgresqlIdentifiableEntity } from "../../../../src/modules/postgresql/modules/base-entities/base-entities.entities";

// 🧬 Entities

/** A single-table-inheritance parent that declares the natural key its children share. */
@Entity({ name: "single_table_rows" })
@Index("single_table_rows_natural_key", ["id"], { unique: true })
@TableInheritance({ column: { name: "type", type: "text" } })
export class NaturalKeySingleTableParent extends PostgresqlIdentifiableEntity {}
