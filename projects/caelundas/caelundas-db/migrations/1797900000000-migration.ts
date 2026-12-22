import type { MigrationInterface, QueryRunner } from "typeorm";

/**
 * Creates `constellation_boundaries`, one row per shared border between two IAU constellations, keyed by both designations and the border's sequence, with its two indices and its two `ON DELETE CASCADE` foreign keys to `constellations`. `down` drops the table.
 */
export class Migration1797900000000 implements MigrationInterface {
  name = "Migration1797900000000";

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`SET LOCAL lock_timeout = '10s'`);
    await queryRunner.query(`SET LOCAL statement_timeout = '5min'`);
    await queryRunner.query(
      `CREATE TABLE "constellation_boundaries" ("first_constellation_id" text NOT NULL, "second_constellation_id" text NOT NULL, "sequence" smallint NOT NULL, "points" jsonb NOT NULL, CONSTRAINT "PK_b18e807b5243665ac6700c46f5f" PRIMARY KEY ("first_constellation_id", "second_constellation_id", "sequence"))`,
    );
    await queryRunner.query(
      `CREATE INDEX "constellation_boundaries_first_constellation_id" ON "constellation_boundaries" ("first_constellation_id")`,
    );
    await queryRunner.query(
      `CREATE INDEX "constellation_boundaries_second_constellation_id" ON "constellation_boundaries" ("second_constellation_id")`,
    );
    await queryRunner.query(
      `ALTER TABLE "constellation_boundaries" ADD CONSTRAINT "FK_985b209e6f84dbafd42c4197f43" FOREIGN KEY ("first_constellation_id") REFERENCES "constellations"("designation") ON DELETE CASCADE ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "constellation_boundaries" ADD CONSTRAINT "FK_aff18bdba2b8303abe1d83fa189" FOREIGN KEY ("second_constellation_id") REFERENCES "constellations"("designation") ON DELETE CASCADE ON UPDATE NO ACTION`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`SET LOCAL lock_timeout = '10s'`);
    await queryRunner.query(`SET LOCAL statement_timeout = '5min'`);
    await queryRunner.query(`DROP TABLE "constellation_boundaries"`);
  }
}
