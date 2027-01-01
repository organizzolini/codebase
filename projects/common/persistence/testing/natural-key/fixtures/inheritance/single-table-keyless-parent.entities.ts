import { Entity, TableInheritance } from "typeorm";

import { PostgresqlIdentifiableEntity } from "../../../../src/modules/postgresql/modules/base-entities/base-entities.entities";

// 🧬 Entities

/** A single-table-inheritance parent with no natural key, so it and its child must fail. */
@Entity({ name: "keyless_single_table_rows" })
@TableInheritance({ column: { name: "type", type: "text" } })
export class NaturalKeyKeylessParent extends PostgresqlIdentifiableEntity {}
