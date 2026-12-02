import type { MigrationInterface, QueryRunner } from "typeorm";

/**
 * Creates the generation run, run source, run document, language model call,
 * affirmation and affirmation validation tables, the model table and the
 * enumerations they use. The timeouts squawk requires are added by hand.
 */

export class Migration1796193216719 implements MigrationInterface {
  name = "Migration1796193216719";

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`SET lock_timeout = '10s'`);
    await queryRunner.query(`SET statement_timeout = '5min'`);
    await queryRunner.query(
      `CREATE TYPE "affirmancy"."affirmation_validation_criterion" AS ENUM('grammar', 'subject')`,
    );
    await queryRunner.query(
      `CREATE TABLE "affirmation_validations" ("id" uuid NOT NULL DEFAULT uuidv7(), "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "created_by" uuid, "attempt" bigint NOT NULL, "criterion" "affirmancy"."affirmation_validation_criterion" NOT NULL, "reason" text, "valid" boolean NOT NULL, "affirmation_id" uuid NOT NULL, CONSTRAINT "affirmation_validation_attempt" UNIQUE ("affirmation_id", "attempt", "criterion"), CONSTRAINT "affirmation_validation_attempt_positive" CHECK ("attempt" >= 1), CONSTRAINT "PK_c3034bb9fa9096ea25c29d3f049" PRIMARY KEY ("id")); COMMENT ON COLUMN "affirmation_validations"."id" IS 'Primary key, a uuidv7 the database assigns on insert'; COMMENT ON COLUMN "affirmation_validations"."created_at" IS 'Timestamp when the record was created'; COMMENT ON COLUMN "affirmation_validations"."created_by" IS 'Identifier of the user or process that created the record'; COMMENT ON COLUMN "affirmation_validations"."attempt" IS 'The generation attempt, from 1, this verdict belongs to'; COMMENT ON COLUMN "affirmation_validations"."criterion" IS 'What was checked: the grammar or the fit to the subject'; COMMENT ON COLUMN "affirmation_validations"."reason" IS 'Why the validator rejected the affirmation, where it said'; COMMENT ON COLUMN "affirmation_validations"."valid" IS 'Whether the affirmation passed the check'; COMMENT ON COLUMN "affirmation_validations"."affirmation_id" IS 'Primary key, a uuidv7 the database assigns on insert'`,
    );
    await queryRunner.query(
      `COMMENT ON TABLE "affirmation_validations" IS 'A validator''s verdict on an affirmation'`,
    );
    await queryRunner.query(
      `CREATE TABLE "affirmations" ("id" uuid NOT NULL DEFAULT uuidv7(), "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "created_by" uuid, "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_by" uuid, "position" bigint NOT NULL, "text" text NOT NULL, "grammatical_combination_id" uuid NOT NULL, "run_id" uuid NOT NULL, CONSTRAINT "affirmation_position" UNIQUE ("run_id", "grammatical_combination_id", "position"), CONSTRAINT "affirmation_position_positive" CHECK ("position" >= 1), CONSTRAINT "PK_e4b0183f2f9c1e6d28aaa23a9a4" PRIMARY KEY ("id")); COMMENT ON COLUMN "affirmations"."id" IS 'Primary key, a uuidv7 the database assigns on insert'; COMMENT ON COLUMN "affirmations"."created_at" IS 'Timestamp when the record was created'; COMMENT ON COLUMN "affirmations"."created_by" IS 'Identifier of the user or process that created the record'; COMMENT ON COLUMN "affirmations"."updated_at" IS 'Timestamp when the record was last updated'; COMMENT ON COLUMN "affirmations"."updated_by" IS 'Identifier of the user or process that last updated the record'; COMMENT ON COLUMN "affirmations"."position" IS 'The place among the combination''s affirmations in the run, from 1'; COMMENT ON COLUMN "affirmations"."text" IS 'The affirmation, without its trailing period'; COMMENT ON COLUMN "affirmations"."grammatical_combination_id" IS 'Primary key, a uuidv7 the database assigns on insert'; COMMENT ON COLUMN "affirmations"."run_id" IS 'Primary key, a uuidv7 the database assigns on insert'`,
    );
    await queryRunner.query(
      `COMMENT ON TABLE "affirmations" IS 'An affirmation a run generated for a grammatical combination'`,
    );
    await queryRunner.query(
      `CREATE TYPE "affirmancy"."generation_run_kind" AS ENUM('affirmations', 'semantic')`,
    );
    await queryRunner.query(
      `CREATE TYPE "affirmancy"."generation_run_status" AS ENUM('running', 'succeeded', 'failed')`,
    );
    await queryRunner.query(
      `CREATE TABLE "generation_runs" ("id" uuid NOT NULL DEFAULT uuidv7(), "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "created_by" uuid, "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_by" uuid, "failure_message" text, "finished_at" TIMESTAMP WITH TIME ZONE, "kind" "affirmancy"."generation_run_kind" NOT NULL, "status" "affirmancy"."generation_run_status" NOT NULL DEFAULT 'running', "subject_id" uuid NOT NULL, CONSTRAINT "generation_run_finished_at" CHECK (("status" = 'running') = ("finished_at" IS NULL)), CONSTRAINT "generation_run_failure_message" CHECK (("status" = 'failed') = ("failure_message" IS NOT NULL)), CONSTRAINT "PK_c1d0235db87147dcb41917e0e6b" PRIMARY KEY ("id")); COMMENT ON COLUMN "generation_runs"."id" IS 'Primary key, a uuidv7 the database assigns on insert'; COMMENT ON COLUMN "generation_runs"."created_at" IS 'Timestamp when the record was created'; COMMENT ON COLUMN "generation_runs"."created_by" IS 'Identifier of the user or process that created the record'; COMMENT ON COLUMN "generation_runs"."updated_at" IS 'Timestamp when the record was last updated'; COMMENT ON COLUMN "generation_runs"."updated_by" IS 'Identifier of the user or process that last updated the record'; COMMENT ON COLUMN "generation_runs"."failure_message" IS 'Why the run failed; set exactly when its status is failed'; COMMENT ON COLUMN "generation_runs"."finished_at" IS 'When the run succeeded or failed; empty while it is running'; COMMENT ON COLUMN "generation_runs"."kind" IS 'What the run produces: affirmations or a semantic document'; COMMENT ON COLUMN "generation_runs"."status" IS 'Where the run stands: running, succeeded or failed'; COMMENT ON COLUMN "generation_runs"."subject_id" IS 'Primary key, a uuidv7 the database assigns on insert'`,
    );
    await queryRunner.query(
      `CREATE INDEX "IDX_7fabe483a1614a58211e9b62c7" ON "generation_runs"  ("subject_id") `,
    );
    await queryRunner.query(
      `COMMENT ON TABLE "generation_runs" IS 'One attempt to generate affirmations or a semantic document for a subject'`,
    );
    await queryRunner.query(
      `CREATE TYPE "affirmancy"."language_model_call_stage" AS ENUM('analyze_sources', 'generate_document', 'analyze_document', 'generate_affirmations', 'validate_grammar', 'validate_subject', 'generate_semantic_document')`,
    );
    await queryRunner.query(
      `CREATE TYPE "affirmancy"."language_model_call_tier" AS ENUM('validator', 'analytical', 'generative', 'creative')`,
    );
    await queryRunner.query(
      `CREATE TABLE "language_model_calls" ("id" uuid NOT NULL DEFAULT uuidv7(), "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "created_by" uuid, "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_by" uuid, "input_tokens" bigint NOT NULL, "output_tokens" bigint NOT NULL, "stage" "affirmancy"."language_model_call_stage" NOT NULL, "temperature" numeric(3,2) NOT NULL, "tier" "affirmancy"."language_model_call_tier" NOT NULL, "total_tokens" bigint NOT NULL, "model_id" uuid NOT NULL, "run_id" uuid NOT NULL, CONSTRAINT "language_model_call_total_tokens_not_negative" CHECK ("total_tokens" >= 0), CONSTRAINT "language_model_call_temperature_range" CHECK ("temperature" BETWEEN 0 AND 2), CONSTRAINT "language_model_call_output_tokens_not_negative" CHECK ("output_tokens" >= 0), CONSTRAINT "language_model_call_input_tokens_not_negative" CHECK ("input_tokens" >= 0), CONSTRAINT "PK_defff20f54f3f89d140cce00887" PRIMARY KEY ("id")); COMMENT ON COLUMN "language_model_calls"."id" IS 'Primary key, a uuidv7 the database assigns on insert'; COMMENT ON COLUMN "language_model_calls"."created_at" IS 'Timestamp when the record was created'; COMMENT ON COLUMN "language_model_calls"."created_by" IS 'Identifier of the user or process that created the record'; COMMENT ON COLUMN "language_model_calls"."updated_at" IS 'Timestamp when the record was last updated'; COMMENT ON COLUMN "language_model_calls"."updated_by" IS 'Identifier of the user or process that last updated the record'; COMMENT ON COLUMN "language_model_calls"."input_tokens" IS 'Tokens in the prompt'; COMMENT ON COLUMN "language_model_calls"."output_tokens" IS 'Tokens in the answer'; COMMENT ON COLUMN "language_model_calls"."stage" IS 'The pipeline step that made the call'; COMMENT ON COLUMN "language_model_calls"."temperature" IS 'The sampling temperature of the call'; COMMENT ON COLUMN "language_model_calls"."tier" IS 'How freely the model was sampled, from validator to creative'; COMMENT ON COLUMN "language_model_calls"."total_tokens" IS 'Tokens in the prompt and the answer together'; COMMENT ON COLUMN "language_model_calls"."model_id" IS 'Primary key, a uuidv7 the database assigns on insert'; COMMENT ON COLUMN "language_model_calls"."run_id" IS 'Primary key, a uuidv7 the database assigns on insert'`,
    );
    await queryRunner.query(
      `CREATE INDEX "IDX_b2948384cd16ba8020bc642223" ON "language_model_calls"  ("run_id") `,
    );
    await queryRunner.query(
      `COMMENT ON TABLE "language_model_calls" IS 'One call to a language model and the tokens it used'`,
    );
    await queryRunner.query(
      `CREATE TABLE "models" ("id" uuid NOT NULL DEFAULT uuidv7(), "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "created_by" uuid, "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_by" uuid, "name" character varying(128) NOT NULL, CONSTRAINT "UQ_3492c71396207453cf17c0928fb" UNIQUE ("name"), CONSTRAINT "PK_ef9ed7160ea69013636466bf2d5" PRIMARY KEY ("id")); COMMENT ON COLUMN "models"."id" IS 'Primary key, a uuidv7 the database assigns on insert'; COMMENT ON COLUMN "models"."created_at" IS 'Timestamp when the record was created'; COMMENT ON COLUMN "models"."created_by" IS 'Identifier of the user or process that created the record'; COMMENT ON COLUMN "models"."updated_at" IS 'Timestamp when the record was last updated'; COMMENT ON COLUMN "models"."updated_by" IS 'Identifier of the user or process that last updated the record'; COMMENT ON COLUMN "models"."name" IS 'The model id as OpenRouter names it (e.g. ''openai/gpt-5'')'`,
    );
    await queryRunner.query(
      `COMMENT ON TABLE "models" IS 'A language model that answered a call'`,
    );
    await queryRunner.query(
      `CREATE TYPE "affirmancy"."run_document_kind" AS ENUM('affirmations', 'semantic', 'source_analysis', 'document_analysis')`,
    );
    await queryRunner.query(
      `CREATE TABLE "run_documents" ("id" uuid NOT NULL DEFAULT uuidv7(), "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "created_by" uuid, "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_by" uuid, "kind" "affirmancy"."run_document_kind" NOT NULL, "text" text NOT NULL, "run_id" uuid NOT NULL, CONSTRAINT "run_document_kind" UNIQUE ("run_id", "kind"), CONSTRAINT "PK_da64d1c1c7ca9212cd08cbf479d" PRIMARY KEY ("id")); COMMENT ON COLUMN "run_documents"."id" IS 'Primary key, a uuidv7 the database assigns on insert'; COMMENT ON COLUMN "run_documents"."created_at" IS 'Timestamp when the record was created'; COMMENT ON COLUMN "run_documents"."created_by" IS 'Identifier of the user or process that created the record'; COMMENT ON COLUMN "run_documents"."updated_at" IS 'Timestamp when the record was last updated'; COMMENT ON COLUMN "run_documents"."updated_by" IS 'Identifier of the user or process that last updated the record'; COMMENT ON COLUMN "run_documents"."kind" IS 'What the document is: a reference or semantic document, or an analysis'; COMMENT ON COLUMN "run_documents"."text" IS 'The document, in Markdown'; COMMENT ON COLUMN "run_documents"."run_id" IS 'Primary key, a uuidv7 the database assigns on insert'`,
    );
    await queryRunner.query(
      `COMMENT ON TABLE "run_documents" IS 'A document a run wrote: a reference or semantic document, or an analysis'`,
    );
    await queryRunner.query(
      `CREATE TABLE "run_sources" ("id" uuid NOT NULL DEFAULT uuidv7(), "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "created_by" uuid, "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_by" uuid, "extractor" character varying(64) NOT NULL, "position" bigint NOT NULL, "text" text NOT NULL, "title" text NOT NULL, "url" text NOT NULL, "run_id" uuid NOT NULL, CONSTRAINT "run_source_position" UNIQUE ("run_id", "position"), CONSTRAINT "run_source_position_positive" CHECK ("position" >= 1), CONSTRAINT "PK_833544d5625c37dca6142a8603b" PRIMARY KEY ("id")); COMMENT ON COLUMN "run_sources"."id" IS 'Primary key, a uuidv7 the database assigns on insert'; COMMENT ON COLUMN "run_sources"."created_at" IS 'Timestamp when the record was created'; COMMENT ON COLUMN "run_sources"."created_by" IS 'Identifier of the user or process that created the record'; COMMENT ON COLUMN "run_sources"."updated_at" IS 'Timestamp when the record was last updated'; COMMENT ON COLUMN "run_sources"."updated_by" IS 'Identifier of the user or process that last updated the record'; COMMENT ON COLUMN "run_sources"."extractor" IS 'The extractor that made the text (e.g. ''readability'')'; COMMENT ON COLUMN "run_sources"."position" IS 'The place of the source in the run, from 1'; COMMENT ON COLUMN "run_sources"."text" IS 'The text extracted from the page'; COMMENT ON COLUMN "run_sources"."title" IS 'The page title'; COMMENT ON COLUMN "run_sources"."url" IS 'The address the page was fetched from'; COMMENT ON COLUMN "run_sources"."run_id" IS 'Primary key, a uuidv7 the database assigns on insert'`,
    );
    await queryRunner.query(
      `COMMENT ON TABLE "run_sources" IS 'A page a run researched and the text extracted from it'`,
    );
    await queryRunner.query(
      `ALTER TABLE "affirmation_validations" ADD CONSTRAINT "FK_e10797518cfc6397ce8c79ea41e" FOREIGN KEY ("affirmation_id") REFERENCES "affirmations"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "affirmations" ADD CONSTRAINT "FK_9ac811f83abcc1497b7942061e5" FOREIGN KEY ("grammatical_combination_id") REFERENCES "grammatical_combinations"("id") ON DELETE RESTRICT ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "affirmations" ADD CONSTRAINT "FK_3abc005b20c83c45ae7cdf2fdc5" FOREIGN KEY ("run_id") REFERENCES "generation_runs"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "generation_runs" ADD CONSTRAINT "FK_7fabe483a1614a58211e9b62c74" FOREIGN KEY ("subject_id") REFERENCES "subjects"("id") ON DELETE RESTRICT ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "language_model_calls" ADD CONSTRAINT "FK_849df59fb22bcb493bd3d9f5737" FOREIGN KEY ("model_id") REFERENCES "models"("id") ON DELETE RESTRICT ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "language_model_calls" ADD CONSTRAINT "FK_b2948384cd16ba8020bc642223a" FOREIGN KEY ("run_id") REFERENCES "generation_runs"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "run_documents" ADD CONSTRAINT "FK_074258434f9e49ceb867c813819" FOREIGN KEY ("run_id") REFERENCES "generation_runs"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "run_sources" ADD CONSTRAINT "FK_e7b4f3c3ecd2ab73ba5734c12af" FOREIGN KEY ("run_id") REFERENCES "generation_runs"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`SET lock_timeout = '10s'`);
    await queryRunner.query(`SET statement_timeout = '5min'`);
    await queryRunner.query(
      `ALTER TABLE "run_sources" DROP CONSTRAINT "FK_e7b4f3c3ecd2ab73ba5734c12af"`,
    );
    await queryRunner.query(
      `ALTER TABLE "run_documents" DROP CONSTRAINT "FK_074258434f9e49ceb867c813819"`,
    );
    await queryRunner.query(
      `ALTER TABLE "language_model_calls" DROP CONSTRAINT "FK_b2948384cd16ba8020bc642223a"`,
    );
    await queryRunner.query(
      `ALTER TABLE "language_model_calls" DROP CONSTRAINT "FK_849df59fb22bcb493bd3d9f5737"`,
    );
    await queryRunner.query(
      `ALTER TABLE "generation_runs" DROP CONSTRAINT "FK_7fabe483a1614a58211e9b62c74"`,
    );
    await queryRunner.query(
      `ALTER TABLE "affirmations" DROP CONSTRAINT "FK_3abc005b20c83c45ae7cdf2fdc5"`,
    );
    await queryRunner.query(
      `ALTER TABLE "affirmations" DROP CONSTRAINT "FK_9ac811f83abcc1497b7942061e5"`,
    );
    await queryRunner.query(
      `ALTER TABLE "affirmation_validations" DROP CONSTRAINT "FK_e10797518cfc6397ce8c79ea41e"`,
    );
    await queryRunner.query(`COMMENT ON TABLE "run_sources" IS NULL`);
    await queryRunner.query(`DROP TABLE "run_sources"`);
    await queryRunner.query(`COMMENT ON TABLE "run_documents" IS NULL`);
    await queryRunner.query(`DROP TABLE "run_documents"`);
    await queryRunner.query(`DROP TYPE "affirmancy"."run_document_kind"`);
    await queryRunner.query(`COMMENT ON TABLE "models" IS NULL`);
    await queryRunner.query(`DROP TABLE "models"`);
    await queryRunner.query(`COMMENT ON TABLE "language_model_calls" IS NULL`);
    await queryRunner.query(
      `DROP INDEX "affirmancy"."IDX_b2948384cd16ba8020bc642223"`,
    );
    await queryRunner.query(`DROP TABLE "language_model_calls"`);
    await queryRunner.query(
      `DROP TYPE "affirmancy"."language_model_call_tier"`,
    );
    await queryRunner.query(
      `DROP TYPE "affirmancy"."language_model_call_stage"`,
    );
    await queryRunner.query(`COMMENT ON TABLE "generation_runs" IS NULL`);
    await queryRunner.query(
      `DROP INDEX "affirmancy"."IDX_7fabe483a1614a58211e9b62c7"`,
    );
    await queryRunner.query(`DROP TABLE "generation_runs"`);
    await queryRunner.query(`DROP TYPE "affirmancy"."generation_run_status"`);
    await queryRunner.query(`DROP TYPE "affirmancy"."generation_run_kind"`);
    await queryRunner.query(`COMMENT ON TABLE "affirmations" IS NULL`);
    await queryRunner.query(`DROP TABLE "affirmations"`);
    await queryRunner.query(
      `COMMENT ON TABLE "affirmation_validations" IS NULL`,
    );
    await queryRunner.query(`DROP TABLE "affirmation_validations"`);
    await queryRunner.query(
      `DROP TYPE "affirmancy"."affirmation_validation_criterion"`,
    );
  }
}
