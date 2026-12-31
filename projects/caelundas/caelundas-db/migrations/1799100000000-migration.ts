import type { MigrationInterface, QueryRunner } from "typeorm";

/**
 * Renames the attributes that could not be read without their field, and spells CMB as an initialism. No event is lost.
 */
export class Migration1799100000000 implements MigrationInterface {
  name = "Migration1799100000000";

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`SET LOCAL lock_timeout = '10s'`);
    await queryRunner.query(`SET LOCAL statement_timeout = '5min'`);
    // These keep their ids and links under their new names.
    await queryRunner.query(`UPDATE "attributes" AS renamed SET "key" = pair.new_key, "name" = pair.new_name, "slug" = split_part(pair.new_key, '_', -1) FROM (VALUES
  ('sign-portion_whole', 'sign-portion_whole-sign', 'Whole Sign'),
  ('simple-aspect_conjunct', 'simple-aspect_conjunction', 'Conjunction'),
  ('simple-aspect_opposite', 'simple-aspect_opposition', 'Opposition'),
  ('lunar-phase_new', 'lunar-phase_new-moon', 'New Moon'),
  ('lunar-phase_full', 'lunar-phase_full-moon', 'Full Moon'),
  ('body-class_lunar', 'body-class_lunar-point', 'Lunar Point'),
  ('body_cmb-dipole-apex', 'body_cmb-dipole-apex', 'CMB Dipole Apex')
) AS pair(old_key, new_key, new_name) WHERE renamed."key" = pair.old_key`);
    // An event's name is in its natural key, so a later detection finds it again.
    await queryRunner.query(
      `UPDATE "calendar_events" SET "name" = replace("name", 'Cmb Dipole Apex', 'CMB Dipole Apex'), "note" = replace("note", 'Cmb Dipole Apex', 'CMB Dipole Apex') WHERE strpos("name", 'Cmb Dipole Apex') > 0 OR strpos("note", 'Cmb Dipole Apex') > 0`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`SET LOCAL lock_timeout = '10s'`);
    await queryRunner.query(`SET LOCAL statement_timeout = '5min'`);
    await queryRunner.query(`UPDATE "attributes" AS renamed SET "key" = pair.new_key, "name" = pair.new_name, "slug" = split_part(pair.new_key, '_', -1) FROM (VALUES
  ('sign-portion_whole-sign', 'sign-portion_whole', 'Whole'),
  ('simple-aspect_conjunction', 'simple-aspect_conjunct', 'Conjunct'),
  ('simple-aspect_opposition', 'simple-aspect_opposite', 'Opposite'),
  ('lunar-phase_new-moon', 'lunar-phase_new', 'New'),
  ('lunar-phase_full-moon', 'lunar-phase_full', 'Full'),
  ('body-class_lunar-point', 'body-class_lunar', 'Lunar'),
  ('body_cmb-dipole-apex', 'body_cmb-dipole-apex', 'Cmb Dipole Apex')
) AS pair(old_key, new_key, new_name) WHERE renamed."key" = pair.old_key`);
    await queryRunner.query(
      `UPDATE "calendar_events" SET "name" = replace("name", 'CMB Dipole Apex', 'Cmb Dipole Apex'), "note" = replace("note", 'CMB Dipole Apex', 'Cmb Dipole Apex') WHERE strpos("name", 'CMB Dipole Apex') > 0 OR strpos("note", 'CMB Dipole Apex') > 0`,
    );
  }
}
