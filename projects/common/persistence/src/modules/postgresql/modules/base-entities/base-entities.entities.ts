// 🧬 Entities

import {
  Column,
  CreateDateColumn,
  DeleteDateColumn,
  PrimaryColumn,
  UpdateDateColumn,
} from "typeorm";

/**
 * The base every table's entity extends. A `uuid` primary key the database
 * assigns with Postgres 18's native `uuidv7()`, so ids sort by write time.
 *
 * The database generates it, since TypeORM only makes version 4 and skips
 * per-entity hooks on a bulk `insert`.
 */
export abstract class PostgresqlIdentifiableEntity {
  @PrimaryColumn({
    comment: "Primary key, a uuidv7 the database assigns on insert",
    default: () => "uuidv7()",
    type: "uuid",
  })
  id!: string;
}

/** Adds when a row was created and, optionally, who created it. */
export abstract class PostgresqlCreatableEntity extends PostgresqlIdentifiableEntity {
  @CreateDateColumn({
    comment: "Timestamp when the record was created",
    type: "timestamptz",
  })
  createdAt!: Date;

  /** Set by the app; empty for a user-less CLI. */
  @Column("uuid", {
    comment: "Identifier of the user or process that created the record",
    nullable: true,
  })
  createdBy?: null | string;
}

/** Adds when a row was last updated and, optionally, who updated it. */
export abstract class PostgresqlUpdatableEntity extends PostgresqlCreatableEntity {
  @UpdateDateColumn({
    comment: "Timestamp when the record was last updated",
    type: "timestamptz",
  })
  updatedAt!: Date;

  @Column("uuid", {
    comment: "Identifier of the user or process that last updated the record",
    nullable: true,
  })
  updatedBy?: null | string;
}

/**
 * Adds soft deletion: when a row was deleted and, optionally, who deleted
 * it. A table without soft deletion extends {@link PostgresqlUpdatableEntity} instead
 * and carries no `deletedAt`.
 */
export abstract class PostgresqlDeletableEntity extends PostgresqlUpdatableEntity {
  @DeleteDateColumn({
    comment: "Timestamp when the record was soft-deleted",
    nullable: true,
    type: "timestamptz",
  })
  deletedAt?: Date | null;

  @Column("uuid", {
    comment: "Identifier of the user or process that soft-deleted the record",
    nullable: true,
  })
  deletedBy?: null | string;
}
