import { Column, Entity, PrimaryColumn } from "typeorm";

import { BIGINT_NUMBER_TRANSFORMER } from "../../database.constants";

// 🧬 Entities

/**
 * The one row that says the aggregate tables count the meanders as they stand:
 * the rebuild writes it, and every write to the meanders or the catalog
 * deletes it. A reader answers from the tables only while it exists.
 */
@Entity({ name: "aggregate_markers" })
export class AggregateMarker {
  @PrimaryColumn({
    primaryKeyConstraintName: "PK_aggregate_markers",
    type: "smallint",
  })
  id!: number;

  @Column({ transformer: BIGINT_NUMBER_TRANSFORMER, type: "bigint" })
  meanderCount!: number;
}

/**
 * One row of `characteristic_pair_counts`: how many meanders hold a boolean
 * characteristic, crossed with how many of those hold another characteristic
 * at one value. Only true booleans are stored, so `value` is always 1, and
 * the false half is derived. Rebuilt whole by the aggregate step.
 */
@Entity({ name: "characteristic_pair_counts" })
export class CharacteristicPairCount {
  @PrimaryColumn({
    primaryKeyConstraintName: "PK_characteristic_pair_counts",
    type: "smallint",
  })
  characteristicId!: number;

  @Column({ transformer: BIGINT_NUMBER_TRANSFORMER, type: "bigint" })
  meanderCount!: number;

  @PrimaryColumn({
    primaryKeyConstraintName: "PK_characteristic_pair_counts",
    type: "smallint",
  })
  otherCharacteristicId!: number;

  @PrimaryColumn({
    primaryKeyConstraintName: "PK_characteristic_pair_counts",
    type: "double precision",
  })
  otherValue!: number;

  @PrimaryColumn({
    primaryKeyConstraintName: "PK_characteristic_pair_counts",
    type: "double precision",
  })
  value!: number;
}

/**
 * One row of `characteristic_shape_counts`: how many meanders of one shape
 * (rows, columns) hold one characteristic at one value. The 0 or
 * false bucket is the shape's total minus these. Rebuilt whole by the
 * aggregate step.
 */
@Entity({ name: "characteristic_shape_counts" })
export class CharacteristicShapeCount {
  @PrimaryColumn({
    primaryKeyConstraintName: "PK_characteristic_shape_counts",
    type: "smallint",
  })
  characteristicId!: number;

  @PrimaryColumn({
    primaryKeyConstraintName: "PK_characteristic_shape_counts",
    transformer: BIGINT_NUMBER_TRANSFORMER,
    type: "bigint",
  })
  columns!: number;

  @Column({ transformer: BIGINT_NUMBER_TRANSFORMER, type: "bigint" })
  meanderCount!: number;

  @PrimaryColumn({
    primaryKeyConstraintName: "PK_characteristic_shape_counts",
    transformer: BIGINT_NUMBER_TRANSFORMER,
    type: "bigint",
  })
  rows!: number;

  @PrimaryColumn({
    primaryKeyConstraintName: "PK_characteristic_shape_counts",
    type: "double precision",
  })
  value!: number;
}

/**
 * One row of `characteristic_value_counts`: how many meanders hold one
 * characteristic at one value. The 0 or false bucket has no row; it is the
 * shape totals minus these. Rebuilt whole by the aggregate step.
 */
@Entity({ name: "characteristic_value_counts" })
export class CharacteristicValueCount {
  @PrimaryColumn({
    primaryKeyConstraintName: "PK_characteristic_value_counts",
    type: "smallint",
  })
  characteristicId!: number;

  @Column({ transformer: BIGINT_NUMBER_TRANSFORMER, type: "bigint" })
  meanderCount!: number;

  @PrimaryColumn({
    primaryKeyConstraintName: "PK_characteristic_value_counts",
    type: "double precision",
  })
  value!: number;
}

/**
 * One row of `shape_counts`: how many meanders one shape (rows, columns)
 * holds in all. It is the total every 0 or false bucket is derived
 * from. Rebuilt whole by the aggregate step.
 */
@Entity({ name: "shape_counts" })
export class ShapeCount {
  @PrimaryColumn({
    primaryKeyConstraintName: "PK_shape_counts",
    transformer: BIGINT_NUMBER_TRANSFORMER,
    type: "bigint",
  })
  columns!: number;

  @Column({ transformer: BIGINT_NUMBER_TRANSFORMER, type: "bigint" })
  meanderCount!: number;

  @PrimaryColumn({
    primaryKeyConstraintName: "PK_shape_counts",
    transformer: BIGINT_NUMBER_TRANSFORMER,
    type: "bigint",
  })
  rows!: number;
}
