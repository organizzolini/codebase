import type { MigrationInterface, QueryRunner } from "typeorm";

/**
 * Enables `is_filterable` on Minor/Specialty simple-aspect parents, Compound child parents, and top-level Body class parents.
 */
export class Migration1797800000000 implements MigrationInterface {
  name = "Migration1797800000000";

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`SET LOCAL lock_timeout = '10s'`);
    await queryRunner.query(`SET LOCAL statement_timeout = '5min'`);
    await queryRunner.query(
      `UPDATE "tags" SET "is_filterable" = true WHERE "key" IN ('aspect_simple_minor', 'aspect_simple_specialty', 'aspect_compound_triple', 'aspect_compound_quadruple', 'aspect_compound_quintuple', 'aspect_compound_sextuple', 'aspect_compound_stellium', 'aspect_compound_focal-body', 'body_luminary', 'body_planet', 'body_asteroid', 'body_point')`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`SET LOCAL lock_timeout = '10s'`);
    await queryRunner.query(`SET LOCAL statement_timeout = '5min'`);
    await queryRunner.query(
      `UPDATE "tags" SET "is_filterable" = false WHERE "key" IN ('aspect_simple_minor', 'aspect_simple_specialty', 'aspect_compound_triple', 'aspect_compound_quadruple', 'aspect_compound_quintuple', 'aspect_compound_sextuple', 'aspect_compound_stellium', 'aspect_compound_focal-body', 'body_luminary', 'body_planet', 'body_asteroid', 'body_point')`,
    );
  }
}
