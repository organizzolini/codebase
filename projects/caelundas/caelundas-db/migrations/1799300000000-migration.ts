import type { MigrationInterface, QueryRunner } from "typeorm";

/**
 * Adds `push_subscriptions` in `caelundas_private`, a schema the read-only login is not granted and no sync copies. `down` forgets every subscription and leaves the schema, empty.
 */
export class Migration1799300000000 implements MigrationInterface {
  name = "Migration1799300000000";

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`SET LOCAL lock_timeout = '10s'`);
    await queryRunner.query(`SET LOCAL statement_timeout = '5min'`);
    await queryRunner.query(`CREATE SCHEMA IF NOT EXISTS "caelundas_private"`);
    await queryRunner.query(
      `CREATE TABLE "caelundas_private"."push_subscriptions" ("id" uuid NOT NULL DEFAULT uuidv7(), "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "created_by" uuid, "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_by" uuid, "authentication_secret" text NOT NULL, "checked_until" TIMESTAMP WITH TIME ZONE NOT NULL, "claimed_until" TIMESTAMP WITH TIME ZONE, "endpoint" text NOT NULL, "filtering" jsonb NOT NULL, "first_day" date, "last_day" date, "link" text NOT NULL, "moments" text array NOT NULL, "public_key" text NOT NULL, "summary_time" text, "summary_zone" text, CONSTRAINT "push_subscriptions_days" CHECK ("first_day" is null or "last_day" is null or "first_day" <= "last_day"), CONSTRAINT "push_subscriptions_moments" CHECK ("moments" <@ array['end', 'happen', 'start'] and ("moments" <> '{}' or "summary_time" is not null)), CONSTRAINT "push_subscriptions_summary" CHECK (("summary_time" is null) = ("summary_zone" is null) and "summary_time" ~ '^([01][0-9]|2[0-3]):[0-5][0-9]$'), CONSTRAINT "PK_757fc8f00c34f66832668dc2e53" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `CREATE UNIQUE INDEX "push_subscriptions_natural_key" ON "caelundas_private"."push_subscriptions" ("endpoint")`,
    );
    await queryRunner.query(
      `CREATE INDEX "push_subscriptions_checked_until" ON "caelundas_private"."push_subscriptions" ("checked_until")`,
    );
    await queryRunner.query(
      `COMMENT ON COLUMN "caelundas_private"."push_subscriptions"."id" IS 'Primary key, a uuidv7 the database assigns on insert'`,
    );
    await queryRunner.query(
      `COMMENT ON COLUMN "caelundas_private"."push_subscriptions"."created_at" IS 'Timestamp when the record was created'`,
    );
    await queryRunner.query(
      `COMMENT ON COLUMN "caelundas_private"."push_subscriptions"."created_by" IS
'Identifier of the user or process that created the record'`,
    );
    await queryRunner.query(
      `COMMENT ON COLUMN "caelundas_private"."push_subscriptions"."updated_at" IS 'Timestamp when the record was last updated'`,
    );
    await queryRunner.query(
      `COMMENT ON COLUMN "caelundas_private"."push_subscriptions"."updated_by" IS
'Identifier of the user or process that last updated the record'`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`SET LOCAL lock_timeout = '10s'`);
    await queryRunner.query(`SET LOCAL statement_timeout = '5min'`);
    await queryRunner.query(
      `DROP TABLE "caelundas_private"."push_subscriptions"`,
    );
  }
}
