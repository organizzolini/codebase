import type { MigrationInterface, QueryRunner } from "typeorm";

/** Adds the form blocking and attestation verdicts to candidates, with an index to narrow them. */
export class Migration1796830853619 implements MigrationInterface {
  name = "Migration1796830853619";

  /** Drops the index, both verdict columns, and the shared verdict enum. */
  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`SET LOCAL lock_timeout = '10s'`);
    await queryRunner.query(`SET LOCAL statement_timeout = '5min'`);
    await queryRunner.query(
      `DROP INDEX "sempientor"."candidates_survey_verdicts"`,
    );
    await queryRunner.query(
      `ALTER TABLE "candidates" DROP COLUMN "form_verdict"`,
    );
    await queryRunner.query(
      `ALTER TABLE "candidates" DROP COLUMN "attestation_verdict"`,
    );
    await queryRunner.query(`DROP TYPE "sempientor"."assay_verdict"`);
  }

  /** Creates the verdict enum once, adds both nullable columns, and indexes them with the survey and form. */
  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`SET LOCAL lock_timeout = '10s'`);
    await queryRunner.query(`SET LOCAL statement_timeout = '5min'`);
    await queryRunner.query(
      `CREATE TYPE "sempientor"."assay_verdict" AS ENUM('failed', 'passed')`,
    );
    await queryRunner.query(
      `ALTER TABLE "candidates" ADD "attestation_verdict" "sempientor"."assay_verdict"`,
    );
    await queryRunner.query(
      `COMMENT ON COLUMN "candidates"."attestation_verdict" IS 'Attestation assay verdict, null until assayed'`,
    );
    await queryRunner.query(
      `ALTER TABLE "candidates" ADD "form_verdict" "sempientor"."assay_verdict"`,
    );
    await queryRunner.query(
      `COMMENT ON COLUMN "candidates"."form_verdict" IS 'Form blocking verdict, failed if a word occupies it, null until assayed'`,
    );
    await queryRunner.query(
      `CREATE INDEX "candidates_survey_verdicts" ON "candidates"  ("survey_id", "form_verdict", "attestation_verdict", "form") `,
    );
  }
}
