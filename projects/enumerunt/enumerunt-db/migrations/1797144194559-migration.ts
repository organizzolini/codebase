import type { MigrationInterface, QueryRunner } from "typeorm";

/**
 * Creates and drops the enumerunt schema: numbers, divisor and aliquot edges, the tag and group graphs with
 * their guard triggers, OEIS links, filters holding roaring bitmaps, measures and metrics.
 */
export class Migration1797144194559 implements MigrationInterface {
  name = "Migration1797144194559";

  /**
   *
   */
  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`SET LOCAL lock_timeout = '10s'`);
    await queryRunner.query(`SET LOCAL statement_timeout = '5min'`);
    await queryRunner.query(
      `DROP TRIGGER "group_edges_guard" ON "group_edges"`,
    );
    await queryRunner.query(`DROP TRIGGER "tags_root_guard" ON "tags"`);
    await queryRunner.query(`DROP TRIGGER "tag_edges_guard" ON "tag_edges"`);
    await queryRunner.query(`DROP FUNCTION "group_edges_guard"()`);
    await queryRunner.query(`DROP FUNCTION "tags_root_guard"()`);
    await queryRunner.query(`DROP FUNCTION "tag_edges_guard"()`);
    await queryRunner.query(
      `ALTER TABLE "metric_expressions_closure" DROP CONSTRAINT "FK_4c8cc112ad12a06cebe2d12f45e"`,
    );
    await queryRunner.query(
      `ALTER TABLE "metric_expressions_closure" DROP CONSTRAINT "FK_4dd9ee9dd9e246b4cbe04f14e7c"`,
    );
    await queryRunner.query(
      `ALTER TABLE "aliquot_edges" DROP CONSTRAINT "FK_28ad62c576da1dafc1b4f609aee"`,
    );
    await queryRunner.query(
      `ALTER TABLE "divisor_edges" DROP CONSTRAINT "FK_5a596d080e3552c08ce0c55050e"`,
    );
    await queryRunner.query(
      `ALTER TABLE "divisor_edges" DROP CONSTRAINT "FK_58059bef8c15e0f1fed8fa6d6bc"`,
    );
    await queryRunner.query(
      `ALTER TABLE "metric_expressions" DROP CONSTRAINT "FK_eebfca0101b6bb9b9f3ec2cc108"`,
    );
    await queryRunner.query(
      `ALTER TABLE "metric_expressions" DROP CONSTRAINT "FK_99e1eaba42385dcb9548092b6a8"`,
    );
    await queryRunner.query(
      `ALTER TABLE "metric_expressions" DROP CONSTRAINT "FK_d6378a0ab39be61f7ef0066c09a"`,
    );
    await queryRunner.query(
      `ALTER TABLE "metrics" DROP CONSTRAINT "FK_8661e41337b8db4934b3a1e62ec"`,
    );
    await queryRunner.query(
      `ALTER TABLE "filters" DROP CONSTRAINT "FK_28625f33a212f5719317e3e1c46"`,
    );
    await queryRunner.query(
      `ALTER TABLE "filters" DROP CONSTRAINT "FK_c2d12bbd0b40be55bb870aa49e4"`,
    );
    await queryRunner.query(
      `ALTER TABLE "tag_oeis_sequences" DROP CONSTRAINT "FK_6292a57509b7edc7c7ea2e80168"`,
    );
    await queryRunner.query(
      `ALTER TABLE "tag_oeis_sequences" DROP CONSTRAINT "FK_e197c3292a2716ae179a2a230c2"`,
    );
    await queryRunner.query(
      `ALTER TABLE "tag_edges" DROP CONSTRAINT "FK_4ebc4574b20762da23f596a8303"`,
    );
    await queryRunner.query(
      `ALTER TABLE "tag_edges" DROP CONSTRAINT "FK_57008c88a60a908ca4b8bbf5807"`,
    );
    await queryRunner.query(
      `ALTER TABLE "group_oeis_sequences" DROP CONSTRAINT "FK_f734a7ef828cb19f4c88e2141db"`,
    );
    await queryRunner.query(
      `ALTER TABLE "group_oeis_sequences" DROP CONSTRAINT "FK_c7e4657a1359eba37f78d665169"`,
    );
    await queryRunner.query(
      `ALTER TABLE "groups" DROP CONSTRAINT "FK_2647b9d272be5e2c06318131d19"`,
    );
    await queryRunner.query(
      `ALTER TABLE "group_edges" DROP CONSTRAINT "FK_b7dfff75fb663ea471c0b9ca7e9"`,
    );
    await queryRunner.query(
      `ALTER TABLE "group_edges" DROP CONSTRAINT "FK_d69d5b0bdab9b7246c7c5dee058"`,
    );
    await queryRunner.query(
      `DROP INDEX "enumerunt"."IDX_4c8cc112ad12a06cebe2d12f45"`,
    );
    await queryRunner.query(
      `DROP INDEX "enumerunt"."IDX_4dd9ee9dd9e246b4cbe04f14e7"`,
    );
    await queryRunner.query(`DROP TABLE "metric_expressions_closure"`);
    await queryRunner.query(`DROP INDEX "enumerunt"."aliquot_edges_target"`);
    await queryRunner.query(`DROP TABLE "aliquot_edges"`);
    await queryRunner.query(`DROP INDEX "enumerunt"."divisor_edges_target"`);
    await queryRunner.query(`DROP TABLE "divisor_edges"`);
    await queryRunner.query(`DROP TABLE "numbers"`);
    await queryRunner.query(
      `DROP INDEX "enumerunt"."metric_expressions_parent_position"`,
    );
    await queryRunner.query(
      `DROP INDEX "enumerunt"."metric_expressions_natural_key"`,
    );
    await queryRunner.query(`DROP TABLE "metric_expressions"`);
    await queryRunner.query(`DROP INDEX "enumerunt"."metrics_natural_key"`);
    await queryRunner.query(`DROP INDEX "enumerunt"."metrics_expression_id"`);
    await queryRunner.query(`DROP TABLE "metrics"`);
    await queryRunner.query(`DROP INDEX "enumerunt"."measures_natural_key"`);
    await queryRunner.query(`DROP TABLE "measures"`);
    await queryRunner.query(`DROP INDEX "enumerunt"."filters_natural_key"`);
    await queryRunner.query(`DROP INDEX "enumerunt"."filters_group_slug"`);
    await queryRunner.query(`DROP TABLE "filters"`);
    await queryRunner.query(`DROP TABLE "tag_oeis_sequences"`);
    await queryRunner.query(`DROP INDEX "enumerunt"."tags_natural_key"`);
    await queryRunner.query(`DROP TABLE "tags"`);
    await queryRunner.query(`DROP INDEX "enumerunt"."tag_edges_target_node"`);
    await queryRunner.query(`DROP INDEX "enumerunt"."tag_edges_source_node"`);
    await queryRunner.query(`DROP TABLE "tag_edges"`);
    await queryRunner.query(`DROP TABLE "group_oeis_sequences"`);
    await queryRunner.query(`DROP TABLE "oeis_sequences"`);
    await queryRunner.query(`DROP INDEX "enumerunt"."groups_natural_key"`);
    await queryRunner.query(`DROP TABLE "groups"`);
    await queryRunner.query(`DROP INDEX "enumerunt"."group_edges_target_node"`);
    await queryRunner.query(`DROP INDEX "enumerunt"."group_edges_source_node"`);
    await queryRunner.query(`DROP TABLE "group_edges"`);
  }

  /**
   *
   */
  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`SET LOCAL lock_timeout = '10s'`);
    await queryRunner.query(`SET LOCAL statement_timeout = '5min'`);
    await queryRunner.query(
      `CREATE TABLE "group_edges" ("source_node" uuid NOT NULL, "target_node" uuid NOT NULL, CONSTRAINT "PK_b498219f9734ef156c3017d4380" PRIMARY KEY ("source_node", "target_node"))`,
    );
    await queryRunner.query(
      `CREATE INDEX "group_edges_source_node" ON "group_edges"  ("source_node")`,
    );
    await queryRunner.query(
      `CREATE INDEX "group_edges_target_node" ON "group_edges"  ("target_node")`,
    );
    await queryRunner.query(
      `CREATE TABLE "groups" ("id" uuid NOT NULL DEFAULT uuidv7(), "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "created_by" uuid, "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_by" uuid, "name" text NOT NULL, "note" text NOT NULL, "rank" smallint NOT NULL DEFAULT '0', "slug" text NOT NULL, "is_filterable" boolean NOT NULL DEFAULT true, "is_groupable" boolean NOT NULL DEFAULT true, "is_selectable" boolean NOT NULL DEFAULT true, "is_sortable" boolean NOT NULL DEFAULT true, "field" text, "kind" text NOT NULL, "tag_id" uuid, "width" double precision, CONSTRAINT "groups_kind" CHECK ("kind" in ('field-range', 'field-value', 'number-range', 'tag')), CONSTRAINT "PK_659d1483316afb28afd3a90646e" PRIMARY KEY ("id")); COMMENT ON COLUMN "groups"."id" IS 'Primary key, a uuidv7 the database assigns on insert'; COMMENT ON COLUMN "groups"."created_at" IS 'Timestamp when the record was created'; COMMENT ON COLUMN "groups"."created_by" IS 'Identifier of the user or process that created the record'; COMMENT ON COLUMN "groups"."updated_at" IS 'Timestamp when the record was last updated'; COMMENT ON COLUMN "groups"."updated_by" IS 'Identifier of the user or process that last updated the record'`,
    );
    await queryRunner.query(
      `CREATE UNIQUE INDEX "groups_natural_key" ON "groups"  ("slug")`,
    );
    await queryRunner.query(
      `CREATE TABLE "oeis_sequences" ("id" text NOT NULL, "name" text NOT NULL, "note" text NOT NULL, "rank" smallint NOT NULL DEFAULT '0', CONSTRAINT "PK_ca99212f660d8f1a7ca40ca1649" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `CREATE TABLE "group_oeis_sequences" ("group_id" uuid NOT NULL, "oeis_sequence_id" text NOT NULL, CONSTRAINT "PK_8505b579a183c575088ba67ac56" PRIMARY KEY ("group_id", "oeis_sequence_id"))`,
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
      `CREATE TABLE "filters" ("id" uuid NOT NULL DEFAULT uuidv7(), "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "created_by" uuid, "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_by" uuid, "count" bigint NOT NULL, "end" double precision, "group_id" uuid NOT NULL, "numbers" roaringbitmap NOT NULL, "slug" text NOT NULL, "start" double precision, "tag_id" uuid, "value" double precision, CONSTRAINT "filters_pin" CHECK (("tag_id" IS NOT NULL AND "value" IS NULL AND "start" IS NULL) OR ("tag_id" IS NULL AND "value" IS NOT NULL AND "start" IS NULL) OR ("tag_id" IS NULL AND "value" IS NULL AND "start" IS NOT NULL)), CONSTRAINT "PK_0a3564db8ce9b0dcb991598944c" PRIMARY KEY ("id")); COMMENT ON COLUMN "filters"."id" IS 'Primary key, a uuidv7 the database assigns on insert'; COMMENT ON COLUMN "filters"."created_at" IS 'Timestamp when the record was created'; COMMENT ON COLUMN "filters"."created_by" IS 'Identifier of the user or process that created the record'; COMMENT ON COLUMN "filters"."updated_at" IS 'Timestamp when the record was last updated'; COMMENT ON COLUMN "filters"."updated_by" IS 'Identifier of the user or process that last updated the record'`,
    );
    await queryRunner.query(
      `CREATE UNIQUE INDEX "filters_group_slug" ON "filters"  ("group_id", "slug")`,
    );
    await queryRunner.query(
      `CREATE UNIQUE INDEX "filters_natural_key" ON "filters"  ("group_id", "tag_id", "value", "start") NULLS NOT DISTINCT`,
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
      `CREATE TABLE "metric_expressions" ("id" uuid NOT NULL DEFAULT uuidv7(), "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "created_by" uuid, "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_by" uuid, "kind" text NOT NULL, "measure_id" uuid, "metric_id" uuid, "operator" text, "parent_id" uuid, "position" smallint NOT NULL, CONSTRAINT "metric_expressions_kind" CHECK (("kind" = 'measure' AND "measure_id" IS NOT NULL) OR ("kind" = 'metric' AND "metric_id" IS NOT NULL) OR ("kind" = 'operator' AND "operator" IS NOT NULL)), CONSTRAINT "PK_724c7b31fb18c0c65db6d39965c" PRIMARY KEY ("id")); COMMENT ON COLUMN "metric_expressions"."id" IS 'Primary key, a uuidv7 the database assigns on insert'; COMMENT ON COLUMN "metric_expressions"."created_at" IS 'Timestamp when the record was created'; COMMENT ON COLUMN "metric_expressions"."created_by" IS 'Identifier of the user or process that created the record'; COMMENT ON COLUMN "metric_expressions"."updated_at" IS 'Timestamp when the record was last updated'; COMMENT ON COLUMN "metric_expressions"."updated_by" IS 'Identifier of the user or process that last updated the record'`,
    );
    await queryRunner.query(
      `CREATE UNIQUE INDEX "metric_expressions_natural_key" ON "metric_expressions"  ("id")`,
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
      `ALTER TABLE "group_edges" ADD CONSTRAINT "FK_d69d5b0bdab9b7246c7c5dee058" FOREIGN KEY ("source_node") REFERENCES "groups"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "group_edges" ADD CONSTRAINT "FK_b7dfff75fb663ea471c0b9ca7e9" FOREIGN KEY ("target_node") REFERENCES "groups"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "groups" ADD CONSTRAINT "FK_2647b9d272be5e2c06318131d19" FOREIGN KEY ("tag_id") REFERENCES "tags"("id") ON DELETE RESTRICT ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "group_oeis_sequences" ADD CONSTRAINT "FK_c7e4657a1359eba37f78d665169" FOREIGN KEY ("group_id") REFERENCES "groups"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "group_oeis_sequences" ADD CONSTRAINT "FK_f734a7ef828cb19f4c88e2141db" FOREIGN KEY ("oeis_sequence_id") REFERENCES "oeis_sequences"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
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
      `ALTER TABLE "filters" ADD CONSTRAINT "FK_c2d12bbd0b40be55bb870aa49e4" FOREIGN KEY ("group_id") REFERENCES "groups"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "filters" ADD CONSTRAINT "FK_28625f33a212f5719317e3e1c46" FOREIGN KEY ("tag_id") REFERENCES "tags"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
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
    await queryRunner.query(
      `CREATE OR REPLACE FUNCTION "group_edges_guard"() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
  IF NEW.source_node = NEW.target_node OR EXISTS (
    WITH RECURSIVE above AS (
      SELECT NEW.target_node AS id
      UNION
      SELECT e.target_node FROM above AS a INNER JOIN group_edges AS e ON e.source_node = a.id
    )
    SELECT 1 FROM above WHERE id = NEW.source_node
  ) THEN
    RAISE check_violation USING MESSAGE = format(
      'group edge %s to %s would make the group graph cyclic', NEW.source_node, NEW.target_node
    );
  END IF;
  IF EXISTS (
    SELECT 1 FROM group_edges AS e
    INNER JOIN groups AS sibling ON sibling.id = e.source_node
    INNER JOIN groups AS finer ON finer.id = NEW.source_node
    WHERE e.target_node = NEW.target_node AND e.source_node <> NEW.source_node
      AND (sibling.name = finer.name OR sibling.slug = finer.slug)
  ) THEN
    RAISE unique_violation USING MESSAGE = format(
      'group %s has a sibling with the same name or slug under %s', NEW.source_node, NEW.target_node
    );
  END IF;
  RETURN NEW;
END $$`,
    );
    await queryRunner.query(
      `CREATE TRIGGER "group_edges_guard" BEFORE INSERT OR UPDATE ON "group_edges"
FOR EACH ROW EXECUTE FUNCTION "group_edges_guard"()`,
    );
  }
}
