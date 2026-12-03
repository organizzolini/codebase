import type { MigrationInterface, QueryRunner } from "typeorm";

/**
 * Expands the night-sky tables into `skyfield_stars`, `skyfield_constellations`
 * and `skyfield_constellation_edges`: copies their rows and mirrors every later
 * write, so old pods keep writing the old tables while new code moves to the
 * new ones. A later contract migration drops the old tables and the triggers.
 */
export class Migration1796200000000 implements MigrationInterface {
  name = "Migration1796200000000";

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`SET LOCAL lock_timeout = '10s'`);
    await queryRunner.query(`SET LOCAL statement_timeout = '5min'`);
    await queryRunner.query(
      `CREATE TABLE "skyfield_stars" ("color_index" real NOT NULL, "declination_degrees" real NOT NULL, "hipparcos_number" bigint NOT NULL, "magnitude" real NOT NULL, "right_ascension_hours" real NOT NULL, CONSTRAINT "PK_05c551d94ebb7013c799b4db897" PRIMARY KEY ("hipparcos_number"))`,
    );
    await queryRunner.query(
      `CREATE TABLE "skyfield_constellations" ("designation" text NOT NULL, "is_zodiac" boolean NOT NULL, "name" text NOT NULL, CONSTRAINT "PK_7c9658f16b2b17f871a28ef4ad3" PRIMARY KEY ("designation"))`,
    );
    await queryRunner.query(
      `CREATE TABLE "skyfield_constellation_edges" ("constellation_id" text NOT NULL, "source_node" bigint NOT NULL, "target_node" bigint NOT NULL, CONSTRAINT "PK_ba7ffda278ef137975f3b58f371" PRIMARY KEY ("constellation_id", "source_node", "target_node"))`,
    );
    await queryRunner.query(
      `CREATE INDEX "skyfield_constellation_edges_target_node" ON "skyfield_constellation_edges" ("target_node")`,
    );
    await queryRunner.query(
      `CREATE INDEX "skyfield_constellation_edges_source_node" ON "skyfield_constellation_edges" ("source_node")`,
    );
    await queryRunner.query(
      `ALTER TABLE "skyfield_constellation_edges" ADD CONSTRAINT "FK_2a1870cf572dba0e3273cc3a859" FOREIGN KEY ("constellation_id") REFERENCES "skyfield_constellations"("designation") ON DELETE CASCADE ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "skyfield_constellation_edges" ADD CONSTRAINT "FK_abadfe4e84df77e90441102c437" FOREIGN KEY ("source_node") REFERENCES "skyfield_stars"("hipparcos_number") ON DELETE CASCADE ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "skyfield_constellation_edges" ADD CONSTRAINT "FK_1f5867793f6213bebe2cd02518b" FOREIGN KEY ("target_node") REFERENCES "skyfield_stars"("hipparcos_number") ON DELETE CASCADE ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `CREATE FUNCTION "stars_mirror"() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
  IF TG_OP <> 'INSERT' THEN
    DELETE FROM skyfield_stars WHERE hipparcos_number = OLD.hipparcos_number
      AND (TG_OP = 'DELETE' OR OLD.hipparcos_number <> NEW.hipparcos_number);
  END IF;
  IF TG_OP = 'DELETE' THEN RETURN OLD; END IF;
  INSERT INTO skyfield_stars VALUES (NEW.*) ON CONFLICT (hipparcos_number) DO UPDATE SET
    color_index = EXCLUDED.color_index, declination_degrees = EXCLUDED.declination_degrees,
    magnitude = EXCLUDED.magnitude, right_ascension_hours = EXCLUDED.right_ascension_hours;
  RETURN NEW;
END $$`,
    );
    await queryRunner.query(
      `CREATE FUNCTION "constellations_mirror"() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
  IF TG_OP <> 'INSERT' THEN
    DELETE FROM skyfield_constellations WHERE designation = OLD.designation
      AND (TG_OP = 'DELETE' OR OLD.designation <> NEW.designation);
  END IF;
  IF TG_OP = 'DELETE' THEN RETURN OLD; END IF;
  INSERT INTO skyfield_constellations VALUES (NEW.*) ON CONFLICT (designation) DO UPDATE SET
    is_zodiac = EXCLUDED.is_zodiac, name = EXCLUDED.name;
  RETURN NEW;
END $$`,
    );
    await queryRunner.query(
      `CREATE FUNCTION "constellation_edges_mirror"() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
  IF TG_OP <> 'INSERT' THEN
    DELETE FROM skyfield_constellation_edges WHERE constellation_id = OLD.constellation_id
      AND source_node = OLD.source_node AND target_node = OLD.target_node;
  END IF;
  IF TG_OP = 'DELETE' THEN RETURN OLD; END IF;
  INSERT INTO skyfield_constellation_edges VALUES (NEW.*) ON CONFLICT DO NOTHING;
  RETURN NEW;
END $$`,
    );
    // Creating a trigger blocks writers to the old table until this transaction commits, so no
    // write falls between the copy below and the mirror.
    await queryRunner.query(
      `CREATE TRIGGER "stars_mirror" AFTER INSERT OR UPDATE OR DELETE ON "stars"
FOR EACH ROW EXECUTE FUNCTION "stars_mirror"()`,
    );
    await queryRunner.query(
      `CREATE TRIGGER "constellations_mirror" AFTER INSERT OR UPDATE OR DELETE ON "constellations"
FOR EACH ROW EXECUTE FUNCTION "constellations_mirror"()`,
    );
    await queryRunner.query(
      `CREATE TRIGGER "constellation_edges_mirror" AFTER INSERT OR UPDATE OR DELETE ON "constellation_edges"
FOR EACH ROW EXECUTE FUNCTION "constellation_edges_mirror"()`,
    );
    await queryRunner.query(
      `INSERT INTO "skyfield_stars"
SELECT color_index, declination_degrees, hipparcos_number, magnitude, right_ascension_hours FROM "stars"`,
    );
    await queryRunner.query(
      `INSERT INTO "skyfield_constellations" SELECT designation, is_zodiac, "name" FROM "constellations"`,
    );
    await queryRunner.query(
      `INSERT INTO "skyfield_constellation_edges"
SELECT constellation_id, source_node, target_node FROM "constellation_edges"`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`SET LOCAL lock_timeout = '10s'`);
    await queryRunner.query(`SET LOCAL statement_timeout = '5min'`);
    await queryRunner.query(
      `DROP TRIGGER "constellation_edges_mirror" ON "constellation_edges"`,
    );
    await queryRunner.query(
      `DROP TRIGGER "constellations_mirror" ON "constellations"`,
    );
    await queryRunner.query(`DROP TRIGGER "stars_mirror" ON "stars"`);
    await queryRunner.query(`DROP FUNCTION "constellation_edges_mirror"()`);
    await queryRunner.query(`DROP FUNCTION "constellations_mirror"()`);
    await queryRunner.query(`DROP FUNCTION "stars_mirror"()`);
    await queryRunner.query(`DROP TABLE "skyfield_constellation_edges"`);
    await queryRunner.query(`DROP TABLE "skyfield_constellations"`);
    await queryRunner.query(`DROP TABLE "skyfield_stars"`);
  }
}
