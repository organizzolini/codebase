import type { MigrationInterface, QueryRunner } from "typeorm";

/**
 * Builds the enumerrans tables on an empty database, in place of the first three migrations: numbers, divisor and aliquot edges, the tag graph with its guard triggers, OEIS links, measures and metrics.
 *
 * It does nothing where `enumerrans.numbers` exists, and throws if those three did not all run.
 */
export class Migration1797200000001 implements MigrationInterface {
  name = "Migration1797200000001";

  /** Drops the tables `up` built, and nothing where the three replaced migrations built them. */
  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`SET LOCAL lock_timeout = '10s'`);
    await queryRunner.query(`SET LOCAL statement_timeout = '5min'`);
    const replaced: unknown[] = await queryRunner.query(
      `SELECT FROM "enumerrans"."migrations" WHERE "name" = 'Migration1797144194559'`,
    );
    if (replaced.length > 0) return;
    // One statement, so no order or cascade is needed between their keys. The
    // drop migration's revert leaves its tables here, and they point at these.
    await queryRunner.query(
      `DROP TABLE IF EXISTS "filters", "group_oeis_sequences", "group_edges", "groups", "aliquot_edges", "divisor_edges", "numbers", "metric_expressions_closure", "metric_expressions", "metrics", "measures", "tag_oeis_sequences", "tag_edges", "tags", "oeis_sequences"`,
    );
  }

  /** Creates the tables, indexes, keys and tag guards, unless the numbers table is there. Throws on a half-migrated database. */
  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`SET LOCAL lock_timeout = '10s'`);
    await queryRunner.query(`SET LOCAL statement_timeout = '5min'`);
    const numbers: unknown[] = await queryRunner.query(
      `SELECT WHERE to_regclass('enumerrans.numbers') IS NOT NULL`,
    );
    if (numbers.length > 0) {
      const paths: unknown[] = await queryRunner.query(
        `SELECT FROM information_schema."columns" WHERE table_schema = 'enumerrans' AND table_name = 'metric_expressions' AND column_name = 'path'`,
      );
      if (paths.length > 0) return;
      throw new Error(
        "enumerrans.metric_expressions.path is missing: migration 1797200000000, which this baseline replaced, never ran. The database has to be rebuilt.",
      );
    }
    await queryRunner.query(
      `CREATE TABLE "oeis_sequences" ("id" text NOT NULL, "name" text NOT NULL, "note" text NOT NULL, "rank" smallint NOT NULL DEFAULT '0', CONSTRAINT "PK_ca99212f660d8f1a7ca40ca1649" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `CREATE TABLE "tag_edges" ("source_node" uuid NOT NULL, "target_node" uuid NOT NULL, CONSTRAINT "PK_8e16cde87013a53469ef6c56f5e" PRIMARY KEY ("source_node", "target_node"))`,
    );
    await queryRunner.query(
      `CREATE INDEX "tag_edges_source_node" ON "tag_edges"  ("source_node")`,
    );
    await queryRunner.query(
      `CREATE INDEX "tag_edges_target_node" ON "tag_edges"  ("target_node")`,
    );
    await queryRunner.query(
      `CREATE TABLE "tags" ("id" uuid NOT NULL DEFAULT uuidv7(), "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "created_by" uuid, "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_by" uuid, "name" text NOT NULL, "note" text NOT NULL, "rank" smallint NOT NULL DEFAULT '0', "slug" text NOT NULL, "is_filterable" boolean NOT NULL DEFAULT true, "is_groupable" boolean NOT NULL DEFAULT true, "is_selectable" boolean NOT NULL DEFAULT true, "is_sortable" boolean NOT NULL DEFAULT true, CONSTRAINT "PK_e7dc17249a1148a1970748eda99" PRIMARY KEY ("id")); COMMENT ON COLUMN "tags"."id" IS 'Primary key, a uuidv7 the database assigns on insert'; COMMENT ON COLUMN "tags"."created_at" IS 'Timestamp when the record was created'; COMMENT ON COLUMN "tags"."created_by" IS 'Identifier of the user or process that created the record'; COMMENT ON COLUMN "tags"."updated_at" IS 'Timestamp when the record was last updated'; COMMENT ON COLUMN "tags"."updated_by" IS 'Identifier of the user or process that last updated the record'`,
    );
    await queryRunner.query(
      `CREATE UNIQUE INDEX "tags_natural_key" ON "tags"  ("slug")`,
    );
    await queryRunner.query(
      `CREATE TABLE "tag_oeis_sequences" ("oeis_sequence_id" text NOT NULL, "tag_id" uuid NOT NULL, CONSTRAINT "PK_3e20b90dd2ea3c1b57b7e05166f" PRIMARY KEY ("oeis_sequence_id", "tag_id"))`,
    );
    await queryRunner.query(
      `CREATE TABLE "measures" ("id" uuid NOT NULL DEFAULT uuidv7(), "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "created_by" uuid, "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_by" uuid, "name" text NOT NULL, "note" text NOT NULL, "rank" smallint NOT NULL DEFAULT '0', "slug" text NOT NULL, "aggregate" text, "expression" text, "icon" text NOT NULL, "unit" text NOT NULL, CONSTRAINT "measures_unit" CHECK ("unit" in ('count', 'none')), CONSTRAINT "measures_aggregate" CHECK ("aggregate" in ('max', 'sum')), CONSTRAINT "PK_ec34a47385441849095def20546" PRIMARY KEY ("id")); COMMENT ON COLUMN "measures"."id" IS 'Primary key, a uuidv7 the database assigns on insert'; COMMENT ON COLUMN "measures"."created_at" IS 'Timestamp when the record was created'; COMMENT ON COLUMN "measures"."created_by" IS 'Identifier of the user or process that created the record'; COMMENT ON COLUMN "measures"."updated_at" IS 'Timestamp when the record was last updated'; COMMENT ON COLUMN "measures"."updated_by" IS 'Identifier of the user or process that last updated the record'`,
    );
    await queryRunner.query(
      `CREATE UNIQUE INDEX "measures_natural_key" ON "measures"  ("slug")`,
    );
    await queryRunner.query(
      `CREATE TABLE "metrics" ("id" uuid NOT NULL DEFAULT uuidv7(), "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "created_by" uuid, "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_by" uuid, "name" text NOT NULL, "note" text NOT NULL, "rank" smallint NOT NULL DEFAULT '0', "slug" text NOT NULL, "expression_id" uuid, "icon" text NOT NULL, "unit" text NOT NULL, CONSTRAINT "metrics_unit" CHECK ("unit" in ('count', 'none')), CONSTRAINT "PK_5283cad666a83376e28a715bf0e" PRIMARY KEY ("id")); COMMENT ON COLUMN "metrics"."id" IS 'Primary key, a uuidv7 the database assigns on insert'; COMMENT ON COLUMN "metrics"."created_at" IS 'Timestamp when the record was created'; COMMENT ON COLUMN "metrics"."created_by" IS 'Identifier of the user or process that created the record'; COMMENT ON COLUMN "metrics"."updated_at" IS 'Timestamp when the record was last updated'; COMMENT ON COLUMN "metrics"."updated_by" IS 'Identifier of the user or process that last updated the record'`,
    );
    await queryRunner.query(
      `CREATE UNIQUE INDEX "metrics_expression_id" ON "metrics"  ("expression_id")`,
    );
    await queryRunner.query(
      `CREATE UNIQUE INDEX "metrics_natural_key" ON "metrics"  ("slug")`,
    );
    await queryRunner.query(
      `CREATE TABLE "metric_expressions" ("id" uuid NOT NULL DEFAULT uuidv7(), "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "created_by" uuid, "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_by" uuid, "kind" text NOT NULL, "measure_id" uuid, "metric_id" uuid, "operator" text, "parent_id" uuid, "position" smallint NOT NULL, "path" text NOT NULL, CONSTRAINT "metric_expressions_kind" CHECK (("kind" = 'measure' AND "measure_id" IS NOT NULL) OR ("kind" = 'metric' AND "metric_id" IS NOT NULL) OR ("kind" = 'operator' AND "operator" IS NOT NULL)), CONSTRAINT "PK_724c7b31fb18c0c65db6d39965c" PRIMARY KEY ("id")); COMMENT ON COLUMN "metric_expressions"."id" IS 'Primary key, a uuidv7 the database assigns on insert'; COMMENT ON COLUMN "metric_expressions"."created_at" IS 'Timestamp when the record was created'; COMMENT ON COLUMN "metric_expressions"."created_by" IS 'Identifier of the user or process that created the record'; COMMENT ON COLUMN "metric_expressions"."updated_at" IS 'Timestamp when the record was last updated'; COMMENT ON COLUMN "metric_expressions"."updated_by" IS 'Identifier of the user or process that last updated the record'`,
    );
    await queryRunner.query(
      `CREATE UNIQUE INDEX "metric_expressions_natural_key" ON "metric_expressions"  ("path")`,
    );
    await queryRunner.query(
      `CREATE UNIQUE INDEX "metric_expressions_parent_position" ON "metric_expressions"  ("parent_id", "position") WHERE "parent_id" IS NOT NULL`,
    );
    await queryRunner.query(
      `CREATE TABLE "numbers" ("abundancy" double precision NOT NULL, "abundancy_denominator" bigint NOT NULL, "abundancy_numerator" bigint NOT NULL, "aliquot_length" smallint, "aliquot_sum" bigint NOT NULL, "bi_unitary_divisor_sum" bigint NOT NULL, "divisor_count" smallint NOT NULL, "divisor_sum" bigint NOT NULL, "infinitary_divisor_sum" bigint NOT NULL, "quasi_aliquot_length" smallint, "quasi_aliquot_sum" bigint NOT NULL, "unitary_aliquot_sum" bigint NOT NULL, "unitary_divisor_count" smallint NOT NULL, "unitary_divisor_sum" bigint NOT NULL, "value" bigint NOT NULL, CONSTRAINT "PK_f802f3f34ccb58eb0f0c130aff2" PRIMARY KEY ("value"))`,
    );
    await queryRunner.query(
      `CREATE TABLE "divisor_edges" ("source" bigint NOT NULL, "target" bigint NOT NULL, CONSTRAINT "PK_8f578747d6805928a011b8f44d5" PRIMARY KEY ("source", "target"))`,
    );
    await queryRunner.query(
      `CREATE INDEX "divisor_edges_target" ON "divisor_edges"  ("target")`,
    );
    await queryRunner.query(
      `CREATE TABLE "aliquot_edges" ("kind" text NOT NULL, "source" bigint NOT NULL, "target" bigint NOT NULL, CONSTRAINT "aliquot_edges_kind" CHECK ("kind" in ('aliquot', 'quasi-aliquot')), CONSTRAINT "PK_8ac19874bd23ff0a34d4a9eccf6" PRIMARY KEY ("kind", "source"))`,
    );
    await queryRunner.query(
      `CREATE INDEX "aliquot_edges_target" ON "aliquot_edges"  ("target")`,
    );
    await queryRunner.query(
      `CREATE TABLE "metric_expressions_closure" ("ancestor_id" uuid NOT NULL, "descendant_id" uuid NOT NULL, CONSTRAINT "PK_317f275950bb7a558756794a7d6" PRIMARY KEY ("ancestor_id", "descendant_id"))`,
    );
    await queryRunner.query(
      `CREATE INDEX "IDX_4dd9ee9dd9e246b4cbe04f14e7" ON "metric_expressions_closure"  ("ancestor_id")`,
    );
    await queryRunner.query(
      `CREATE INDEX "IDX_4c8cc112ad12a06cebe2d12f45" ON "metric_expressions_closure"  ("descendant_id")`,
    );
    await queryRunner.query(
      `ALTER TABLE "tag_edges" ADD CONSTRAINT "FK_57008c88a60a908ca4b8bbf5807" FOREIGN KEY ("source_node") REFERENCES "tags"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "tag_edges" ADD CONSTRAINT "FK_4ebc4574b20762da23f596a8303" FOREIGN KEY ("target_node") REFERENCES "tags"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "tag_oeis_sequences" ADD CONSTRAINT "FK_e197c3292a2716ae179a2a230c2" FOREIGN KEY ("oeis_sequence_id") REFERENCES "oeis_sequences"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "tag_oeis_sequences" ADD CONSTRAINT "FK_6292a57509b7edc7c7ea2e80168" FOREIGN KEY ("tag_id") REFERENCES "tags"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "metrics" ADD CONSTRAINT "FK_8661e41337b8db4934b3a1e62ec" FOREIGN KEY ("expression_id") REFERENCES "metric_expressions"("id") ON DELETE SET NULL ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "metric_expressions" ADD CONSTRAINT "FK_d6378a0ab39be61f7ef0066c09a" FOREIGN KEY ("measure_id") REFERENCES "measures"("id") ON DELETE RESTRICT ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "metric_expressions" ADD CONSTRAINT "FK_99e1eaba42385dcb9548092b6a8" FOREIGN KEY ("metric_id") REFERENCES "metrics"("id") ON DELETE RESTRICT ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "metric_expressions" ADD CONSTRAINT "FK_eebfca0101b6bb9b9f3ec2cc108" FOREIGN KEY ("parent_id") REFERENCES "metric_expressions"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "divisor_edges" ADD CONSTRAINT "FK_58059bef8c15e0f1fed8fa6d6bc" FOREIGN KEY ("source") REFERENCES "numbers"("value") ON DELETE CASCADE ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "divisor_edges" ADD CONSTRAINT "FK_5a596d080e3552c08ce0c55050e" FOREIGN KEY ("target") REFERENCES "numbers"("value") ON DELETE CASCADE ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "aliquot_edges" ADD CONSTRAINT "FK_28ad62c576da1dafc1b4f609aee" FOREIGN KEY ("source") REFERENCES "numbers"("value") ON DELETE CASCADE ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "metric_expressions_closure" ADD CONSTRAINT "FK_4dd9ee9dd9e246b4cbe04f14e7c" FOREIGN KEY ("ancestor_id") REFERENCES "metric_expressions"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "metric_expressions_closure" ADD CONSTRAINT "FK_4c8cc112ad12a06cebe2d12f45e" FOREIGN KEY ("descendant_id") REFERENCES "metric_expressions"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `CREATE OR REPLACE FUNCTION "tag_edges_guard"() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
  IF NEW.source_node = NEW.target_node OR EXISTS (
    WITH RECURSIVE below AS (
      SELECT NEW.target_node AS id
      UNION
      SELECT e.target_node FROM below AS b INNER JOIN tag_edges AS e ON e.source_node = b.id
    )
    SELECT 1 FROM below WHERE id = NEW.source_node
  ) THEN
    RAISE check_violation USING MESSAGE = format(
      'tag edge %s to %s would make the tag graph cyclic', NEW.source_node, NEW.target_node
    );
  END IF;
  IF EXISTS (
    SELECT 1 FROM tag_edges AS e
    INNER JOIN tags AS sibling ON sibling.id = e.target_node
    INNER JOIN tags AS child ON child.id = NEW.target_node
    WHERE e.source_node = NEW.source_node AND e.target_node <> NEW.target_node
      AND (sibling.name = child.name OR sibling.slug = child.slug)
  ) THEN
    RAISE unique_violation USING MESSAGE = format(
      'tag %s has a sibling with the same name or slug under %s', NEW.target_node, NEW.source_node
    );
  END IF;
  RETURN NEW;
END $$`,
    );
    await queryRunner.query(
      `CREATE TRIGGER "tag_edges_guard" BEFORE INSERT OR UPDATE ON "tag_edges"
FOR EACH ROW EXECUTE FUNCTION "tag_edges_guard"()`,
    );
    await queryRunner.query(
      `CREATE OR REPLACE FUNCTION "tags_root_guard"() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM tag_edges WHERE target_node = NEW.id) AND EXISTS (
    SELECT 1 FROM tags AS other
    WHERE other.id <> NEW.id AND (other.name = NEW.name OR other.slug = NEW.slug)
      AND NOT EXISTS (SELECT 1 FROM tag_edges WHERE target_node = other.id)
  ) THEN
    RAISE unique_violation USING MESSAGE = format(
      'tag %s shares its name or slug with another root', NEW.id
    );
  END IF;
  RETURN NULL;
END $$`,
    );
    await queryRunner.query(
      `CREATE CONSTRAINT TRIGGER "tags_root_guard" AFTER INSERT OR UPDATE ON "tags"
DEFERRABLE INITIALLY DEFERRED FOR EACH ROW EXECUTE FUNCTION "tags_root_guard"()`,
    );
  }
}
