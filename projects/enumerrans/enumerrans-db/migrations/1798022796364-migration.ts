import type { MigrationInterface, QueryRunner } from "typeorm";

/** Drops the group and filter tables, which no release reads or writes any more, with the guard only `group_edges` used. */
export class Migration1798022796364 implements MigrationInterface {
  name = "Migration1798022796364";

  /**
   * Recreates the four tables empty. No release reads `filters.numbers`, so it comes back as `bytea`, needing no extension.
   */
  public async down(queryRunner: QueryRunner): Promise<void> {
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
      `CREATE TABLE "group_oeis_sequences" ("group_id" uuid NOT NULL, "oeis_sequence_id" text NOT NULL, CONSTRAINT "PK_8505b579a183c575088ba67ac56" PRIMARY KEY ("group_id", "oeis_sequence_id"))`,
    );
    await queryRunner.query(
      `CREATE TABLE "filters" ("id" uuid NOT NULL DEFAULT uuidv7(), "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "created_by" uuid, "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_by" uuid, "count" bigint NOT NULL, "end" double precision, "group_id" uuid NOT NULL, "is_heading" boolean NOT NULL DEFAULT true, "numbers" bytea NOT NULL, "slug" text NOT NULL, "start" double precision, "tag_id" uuid, "value" double precision, CONSTRAINT "filters_pin" CHECK (("tag_id" IS NOT NULL AND "value" IS NULL AND "start" IS NULL) OR ("tag_id" IS NULL AND "value" IS NOT NULL AND "start" IS NULL) OR ("tag_id" IS NULL AND "value" IS NULL AND "start" IS NOT NULL)), CONSTRAINT "PK_0a3564db8ce9b0dcb991598944c" PRIMARY KEY ("id")); COMMENT ON COLUMN "filters"."id" IS 'Primary key, a uuidv7 the database assigns on insert'; COMMENT ON COLUMN "filters"."created_at" IS 'Timestamp when the record was created'; COMMENT ON COLUMN "filters"."created_by" IS 'Identifier of the user or process that created the record'; COMMENT ON COLUMN "filters"."updated_at" IS 'Timestamp when the record was last updated'; COMMENT ON COLUMN "filters"."updated_by" IS 'Identifier of the user or process that last updated the record'`,
    );
    await queryRunner.query(
      `CREATE UNIQUE INDEX "filters_group_slug" ON "filters"  ("group_id", "slug")`,
    );
    await queryRunner.query(
      `CREATE UNIQUE INDEX "filters_natural_key" ON "filters"  ("group_id", "tag_id", "value", "start") NULLS NOT DISTINCT`,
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
      `ALTER TABLE "filters" ADD CONSTRAINT "FK_c2d12bbd0b40be55bb870aa49e4" FOREIGN KEY ("group_id") REFERENCES "groups"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "filters" ADD CONSTRAINT "FK_28625f33a212f5719317e3e1c46" FOREIGN KEY ("tag_id") REFERENCES "tags"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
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

  /** Drops each table before the ones it points at, so nothing needs `cascade`. */
  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`SET LOCAL lock_timeout = '10s'`);
    await queryRunner.query(`SET LOCAL statement_timeout = '5min'`);
    await queryRunner.query(`DROP TABLE IF EXISTS "enumerrans"."filters"`);
    await queryRunner.query(
      `DROP TABLE IF EXISTS "enumerrans"."group_oeis_sequences"`,
    );
    await queryRunner.query(`DROP TABLE IF EXISTS "enumerrans"."group_edges"`);
    await queryRunner.query(`DROP TABLE IF EXISTS "enumerrans"."groups"`);
    await queryRunner.query(
      `DROP FUNCTION IF EXISTS enumerrans.group_edges_guard()`,
    );
  }
}
