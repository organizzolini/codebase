import type { MigrationInterface, QueryRunner } from "typeorm";

/**
 * Adds the embedding of each sense with the model that made it, and the HNSW
 * index over the first 1024 dimensions that similarity search funnels through.
 */
export class Migration1796701820808 implements MigrationInterface {
  name = "Migration1796701820808";

  /** Drops the index, then the columns in reverse order. */
  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`SET LOCAL lock_timeout = '10s'`);
    await queryRunner.query(`SET LOCAL statement_timeout = '5min'`);
    await queryRunner.query(`DROP INDEX "sempientor"."senses_embedding_slice"`);
    await queryRunner.query(
      `COMMENT ON COLUMN "senses"."embedding_version" IS NULL`,
    );
    await queryRunner.query(
      `ALTER TABLE "senses" DROP COLUMN "embedding_version"`,
    );
    await queryRunner.query(
      `COMMENT ON COLUMN "senses"."embedding_model" IS NULL`,
    );
    await queryRunner.query(
      `ALTER TABLE "senses" DROP COLUMN "embedding_model"`,
    );
    await queryRunner.query(
      `COMMENT ON COLUMN "senses"."embedding_dimensions" IS NULL`,
    );
    await queryRunner.query(
      `ALTER TABLE "senses" DROP COLUMN "embedding_dimensions"`,
    );
    await queryRunner.query(`COMMENT ON COLUMN "senses"."embedding" IS NULL`);
    await queryRunner.query(`ALTER TABLE "senses" DROP COLUMN "embedding"`);
  }

  /** Adds the columns and their comments, then the index over the 1024-dimension slice. */
  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`SET LOCAL lock_timeout = '10s'`);
    await queryRunner.query(`SET LOCAL statement_timeout = '5min'`);
    await queryRunner.query(
      `ALTER TABLE "senses" ADD "embedding" halfvec(4096)`,
    );
    await queryRunner.query(
      `COMMENT ON COLUMN "senses"."embedding" IS 'The sense''s embedding at full width, null until the sense is embedded'`,
    );
    await queryRunner.query(
      `ALTER TABLE "senses" ADD "embedding_dimensions" smallint`,
    );
    await queryRunner.query(
      `COMMENT ON COLUMN "senses"."embedding_dimensions" IS 'How many dimensions the embedding model returned, null if none'`,
    );
    await queryRunner.query(`ALTER TABLE "senses" ADD "embedding_model" text`);
    await queryRunner.query(
      `COMMENT ON COLUMN "senses"."embedding_model" IS 'The model that embedded the sense, null until it is embedded'`,
    );
    await queryRunner.query(
      `ALTER TABLE "senses" ADD "embedding_version" text`,
    );
    await queryRunner.query(
      `COMMENT ON COLUMN "senses"."embedding_version" IS 'The implementation that embedded the sense, null if none'`,
    );
    await queryRunner.query(
      `CREATE INDEX "senses_embedding_slice" ON "senses" USING hnsw ((l2_normalize(subvector("embedding", 1, 1024))::halfvec(1024)) halfvec_cosine_ops)`,
    );
  }
}
