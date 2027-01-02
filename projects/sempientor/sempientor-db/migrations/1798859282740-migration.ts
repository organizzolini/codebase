import type { MigrationInterface, QueryRunner } from "typeorm";

/** Renames each table's existing unique constraint to `<table>_natural_key`, the name the merge sync matches rows by. No index is rebuilt. */
export class Migration1798859282740 implements MigrationInterface {
  name = "Migration1798859282740";

  /** Gives each constraint its earlier name back. */
  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`SET LOCAL lock_timeout = '10s'`);
    await queryRunner.query(`SET LOCAL statement_timeout = '5min'`);
    await queryRunner.query(
      `ALTER TABLE "word_morphemes" RENAME CONSTRAINT "word_morphemes_natural_key" TO "word_morphemes_word_split_position"`,
    );
    await queryRunner.query(
      `ALTER TABLE "surveys" RENAME CONSTRAINT "surveys_natural_key" TO "surveys_kind_parameters"`,
    );
    await queryRunner.query(
      `ALTER TABLE "senses" RENAME CONSTRAINT "senses_natural_key" TO "senses_word_position"`,
    );
    await queryRunner.query(
      `ALTER TABLE "pronunciations" RENAME CONSTRAINT "pronunciations_natural_key" TO "pronunciations_word_source_accent_ipa"`,
    );
    await queryRunner.query(
      `ALTER TABLE "phonotactic_segments"
  RENAME CONSTRAINT "phonotactic_segments_natural_key" TO "phonotactic_segments_slot_index_segment"`,
    );
    await queryRunner.query(
      `ALTER TABLE "phonotactic_gaps" RENAME CONSTRAINT "phonotactic_gaps_natural_key" TO "phonotactic_gaps_survey_form"`,
    );
    await queryRunner.query(
      `ALTER TABLE "phonotactic_biphones"
  RENAME CONSTRAINT "phonotactic_biphones_natural_key" TO "phonotactic_biphones_preceding_following"`,
    );
    await queryRunner.query(
      `ALTER TABLE "morpheme_speech_parts"
  RENAME CONSTRAINT "morpheme_speech_parts_natural_key" TO "morpheme_speech_parts_morpheme_part"`,
    );
    await queryRunner.query(
      `ALTER TABLE "morpheme_senses" RENAME CONSTRAINT "morpheme_senses_natural_key" TO "morpheme_senses_morpheme_position"`,
    );
    await queryRunner.query(
      `ALTER TABLE "morpheme_sense_members"
  RENAME CONSTRAINT "morpheme_sense_members_natural_key" TO "morpheme_sense_members_word_morpheme"`,
    );
    await queryRunner.query(
      `ALTER TABLE "corpus_frequencies" RENAME CONSTRAINT "corpus_frequencies_natural_key" TO "corpus_frequencies_language_word"`,
    );
    await queryRunner.query(
      `ALTER TABLE "coinages" RENAME CONSTRAINT "coinages_natural_key" TO "coinages_survey_form_parts_key"`,
    );
    await queryRunner.query(
      `ALTER TABLE "coinage_parts" RENAME CONSTRAINT "coinage_parts_natural_key" TO "coinage_parts_coinage_position"`,
    );
  }

  /** Renames the constraints, each a catalog change under a short exclusive lock. */
  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`SET LOCAL lock_timeout = '10s'`);
    await queryRunner.query(`SET LOCAL statement_timeout = '5min'`);
    await queryRunner.query(
      `ALTER TABLE "coinage_parts" RENAME CONSTRAINT "coinage_parts_coinage_position" TO "coinage_parts_natural_key"`,
    );
    await queryRunner.query(
      `ALTER TABLE "coinages" RENAME CONSTRAINT "coinages_survey_form_parts_key" TO "coinages_natural_key"`,
    );
    await queryRunner.query(
      `ALTER TABLE "corpus_frequencies" RENAME CONSTRAINT "corpus_frequencies_language_word" TO "corpus_frequencies_natural_key"`,
    );
    await queryRunner.query(
      `ALTER TABLE "morpheme_sense_members"
  RENAME CONSTRAINT "morpheme_sense_members_word_morpheme" TO "morpheme_sense_members_natural_key"`,
    );
    await queryRunner.query(
      `ALTER TABLE "morpheme_senses" RENAME CONSTRAINT "morpheme_senses_morpheme_position" TO "morpheme_senses_natural_key"`,
    );
    await queryRunner.query(
      `ALTER TABLE "morpheme_speech_parts"
  RENAME CONSTRAINT "morpheme_speech_parts_morpheme_part" TO "morpheme_speech_parts_natural_key"`,
    );
    await queryRunner.query(
      `ALTER TABLE "phonotactic_biphones"
  RENAME CONSTRAINT "phonotactic_biphones_preceding_following" TO "phonotactic_biphones_natural_key"`,
    );
    await queryRunner.query(
      `ALTER TABLE "phonotactic_gaps" RENAME CONSTRAINT "phonotactic_gaps_survey_form" TO "phonotactic_gaps_natural_key"`,
    );
    await queryRunner.query(
      `ALTER TABLE "phonotactic_segments"
  RENAME CONSTRAINT "phonotactic_segments_slot_index_segment" TO "phonotactic_segments_natural_key"`,
    );
    await queryRunner.query(
      `ALTER TABLE "pronunciations" RENAME CONSTRAINT "pronunciations_word_source_accent_ipa" TO "pronunciations_natural_key"`,
    );
    await queryRunner.query(
      `ALTER TABLE "senses" RENAME CONSTRAINT "senses_word_position" TO "senses_natural_key"`,
    );
    await queryRunner.query(
      `ALTER TABLE "surveys" RENAME CONSTRAINT "surveys_kind_parameters" TO "surveys_natural_key"`,
    );
    await queryRunner.query(
      `ALTER TABLE "word_morphemes" RENAME CONSTRAINT "word_morphemes_word_split_position" TO "word_morphemes_natural_key"`,
    );
  }
}
