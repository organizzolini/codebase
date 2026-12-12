import type { MigrationInterface, QueryRunner } from "typeorm";

/**
 * Adds the centroid of each induced affix sense with the model that embedded
 * its members, and the HNSW index over its first 1024 dimensions.
 */
export class Migration1797331200456 implements MigrationInterface {
  name = "Migration1797331200456";

  // Down drops the centroids with their index; the next induce run writes them
  // again. Up leaves every existing sense null until that run, which is how an
  // existing sense gets its centroid: re-run `induce` before `syntax`.
  /** Drops the index, then the columns in reverse order. */
  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`SET LOCAL lock_timeout = '10s'`);
    await queryRunner.query(`SET LOCAL statement_timeout = '5min'`);
    await queryRunner.query(
      `DROP INDEX "sempientor"."morpheme_senses_embedding_slice"`,
    );
    await queryRunner.query(
      `COMMENT ON COLUMN "morpheme_senses"."embedding_model" IS NULL`,
    );
    await queryRunner.query(
      `ALTER TABLE "morpheme_senses" DROP COLUMN "embedding_model"`,
    );
    await queryRunner.query(
      `COMMENT ON COLUMN "morpheme_senses"."embedding" IS NULL`,
    );
    await queryRunner.query(
      `ALTER TABLE "morpheme_senses" DROP COLUMN "embedding"`,
    );
  }

  /** Adds the columns and their comments, then the index over the 1024-dimension slice. */
  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`SET LOCAL lock_timeout = '10s'`);
    await queryRunner.query(`SET LOCAL statement_timeout = '5min'`);
    await queryRunner.query(
      `ALTER TABLE "morpheme_senses" ADD "embedding" halfvec(4096)`,
    );
    await queryRunner.query(
      `COMMENT ON COLUMN "morpheme_senses"."embedding" IS 'The normalized mean of the member word senses, null until induced'`,
    );
    await queryRunner.query(
      `ALTER TABLE "morpheme_senses" ADD "embedding_model" text`,
    );
    await queryRunner.query(
      `COMMENT ON COLUMN "morpheme_senses"."embedding_model" IS 'The model that embedded the member word senses, null if none'`,
    );
    await queryRunner.query(
      `CREATE INDEX "morpheme_senses_embedding_slice" ON "morpheme_senses" USING hnsw ((l2_normalize(subvector("embedding", 1, 1024))::halfvec(1024)) halfvec_cosine_ops)`,
    );
  }
}
