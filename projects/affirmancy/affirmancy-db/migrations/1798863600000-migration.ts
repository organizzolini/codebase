import type { MigrationInterface, QueryRunner } from "typeorm";

/**
 * Names every table's natural key: renames each constraint that already held it, and adopts each example table's unique index. Reads and moves no row.
 */
export class Migration1798863600000 implements MigrationInterface {
  name = "Migration1798863600000";

  /** Gives the keys their old names, and the example tables their indexes. */
  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`SET LOCAL lock_timeout = '10s'`);
    await queryRunner.query(`SET LOCAL statement_timeout = '5min'`);
    await queryRunner.query(
      `ALTER TABLE "affirmancy"."grammar_examples"
      DROP CONSTRAINT "grammar_examples_natural_key"`,
    );
    await queryRunner.query(
      `CREATE UNIQUE INDEX "IDX_a7a3c4d9f5b40944b6a7cf90c2"
      ON "affirmancy"."grammar_examples" ("grammar_id", "rank")`,
    );
    await queryRunner.query(
      `ALTER TABLE "affirmancy"."grammatical_aspect_examples"
      DROP CONSTRAINT "grammatical_aspect_examples_natural_key"`,
    );
    await queryRunner.query(
      `CREATE UNIQUE INDEX "IDX_63c3f19cb6c2cebd3437e1f6a3"
      ON "affirmancy"."grammatical_aspect_examples" ("aspect_id", "rank")`,
    );
    await queryRunner.query(
      `ALTER TABLE "affirmancy"."grammatical_deixis_examples"
      DROP CONSTRAINT "grammatical_deixis_examples_natural_key"`,
    );
    await queryRunner.query(
      `CREATE UNIQUE INDEX "IDX_a8a19eda6d33d039cddc876ae9"
      ON "affirmancy"."grammatical_deixis_examples" ("deixis_id", "rank")`,
    );
    await queryRunner.query(
      `ALTER TABLE "affirmancy"."grammatical_form_examples"
      DROP CONSTRAINT "grammatical_form_examples_natural_key"`,
    );
    await queryRunner.query(
      `CREATE UNIQUE INDEX "IDX_109ca95ef4454a109898a2a023"
      ON "affirmancy"."grammatical_form_examples" ("form_id", "rank")`,
    );
    await queryRunner.query(
      `ALTER TABLE "affirmancy"."grammatical_mood_examples"
      DROP CONSTRAINT "grammatical_mood_examples_natural_key"`,
    );
    await queryRunner.query(
      `CREATE UNIQUE INDEX "IDX_5667c3e3ee18ee00401532d3f7"
      ON "affirmancy"."grammatical_mood_examples" ("mood_id", "rank")`,
    );
    await queryRunner.query(
      `ALTER TABLE "affirmancy"."grammatical_number_examples"
      DROP CONSTRAINT "grammatical_number_examples_natural_key"`,
    );
    await queryRunner.query(
      `CREATE UNIQUE INDEX "IDX_40a98778c182319ed55394ebc8"
      ON "affirmancy"."grammatical_number_examples" ("number_id", "rank")`,
    );
    await queryRunner.query(
      `ALTER TABLE "affirmancy"."grammatical_person_examples"
      DROP CONSTRAINT "grammatical_person_examples_natural_key"`,
    );
    await queryRunner.query(
      `CREATE UNIQUE INDEX "IDX_74bc75e41ad9a5fe773027f162"
      ON "affirmancy"."grammatical_person_examples" ("person_id", "rank")`,
    );
    await queryRunner.query(
      `ALTER TABLE "affirmancy"."grammatical_polarity_examples"
      DROP CONSTRAINT "grammatical_polarity_examples_natural_key"`,
    );
    await queryRunner.query(
      `CREATE UNIQUE INDEX "IDX_fde0e0ad9befcae91ab49d77c8"
      ON "affirmancy"."grammatical_polarity_examples" ("polarity_id", "rank")`,
    );
    await queryRunner.query(
      `ALTER TABLE "affirmancy"."grammatical_tense_examples"
      DROP CONSTRAINT "grammatical_tense_examples_natural_key"`,
    );
    await queryRunner.query(
      `CREATE UNIQUE INDEX "IDX_a46e8839e30e65b2b273399b1f"
      ON "affirmancy"."grammatical_tense_examples" ("tense_id", "rank")`,
    );
    await queryRunner.query(
      `ALTER TABLE "affirmancy"."grammatical_voice_examples"
      DROP CONSTRAINT "grammatical_voice_examples_natural_key"`,
    );
    await queryRunner.query(
      `CREATE UNIQUE INDEX "IDX_874b2a98730de1891fd563ae67"
      ON "affirmancy"."grammatical_voice_examples" ("voice_id", "rank")`,
    );
    await queryRunner.query(
      `ALTER TABLE "affirmancy"."affirmations"
      RENAME CONSTRAINT "affirmations_natural_key" TO "affirmation_rank"`,
    );
    await queryRunner.query(
      `ALTER TABLE "affirmancy"."angelic_choir_spheres"
      RENAME CONSTRAINT "angelic_choir_spheres_natural_key" TO "UQ_d0851093afb1127425783663f30"`,
    );
    await queryRunner.query(
      `ALTER TABLE "affirmancy"."angelic_choirs"
      RENAME CONSTRAINT "angelic_choirs_natural_key" TO "UQ_426b68d42e6e3c506278ecb9f94"`,
    );
    await queryRunner.query(
      `ALTER TABLE "affirmancy"."aspect_classes"
      RENAME CONSTRAINT "aspect_classes_natural_key" TO "UQ_ed0178f31fc3bf775423a8dca92"`,
    );
    await queryRunner.query(
      `ALTER TABLE "affirmancy"."astrology_aspects"
      RENAME CONSTRAINT "astrology_aspects_natural_key" TO "UQ_96b2b021930b74e23dc93378c1f"`,
    );
    await queryRunner.query(
      `ALTER TABLE "affirmancy"."astrology_asteroids"
      RENAME CONSTRAINT "astrology_asteroids_natural_key" TO "UQ_bd5b05d2327592416b98627f8fc"`,
    );
    await queryRunner.query(
      `ALTER TABLE "affirmancy"."astrology_decans"
      RENAME CONSTRAINT "astrology_decans_natural_key" TO "UQ_78b55a44a308eaeb7c3297368b5"`,
    );
    await queryRunner.query(
      `ALTER TABLE "affirmancy"."astrology_houses"
      RENAME CONSTRAINT "astrology_houses_natural_key" TO "UQ_5614ac75c71176a8f94c0c36b32"`,
    );
    await queryRunner.query(
      `ALTER TABLE "affirmancy"."astrology_nodes"
      RENAME CONSTRAINT "astrology_nodes_natural_key" TO "UQ_e4df23dde74f301c922287f88a8"`,
    );
    await queryRunner.query(
      `ALTER TABLE "affirmancy"."astrology_planets"
      RENAME CONSTRAINT "astrology_planets_natural_key" TO "UQ_9ac1b778c0ff2270e3418ffb107"`,
    );
    await queryRunner.query(
      `ALTER TABLE "affirmancy"."astrology_sign_decans"
      RENAME CONSTRAINT "astrology_sign_decans_natural_key" TO "UQ_2ca91a90c45deb12c1f5be5b8e0"`,
    );
    await queryRunner.query(
      `ALTER TABLE "affirmancy"."astrology_signs"
      RENAME CONSTRAINT "astrology_signs_natural_key" TO "UQ_91c1fc3e8ed21163bfcf74cbecb"`,
    );
    await queryRunner.query(
      `ALTER TABLE "affirmancy"."body_regions"
      RENAME CONSTRAINT "body_regions_natural_key" TO "UQ_fe0a51e46e2fe7c6c817a4977f7"`,
    );
    await queryRunner.query(
      `ALTER TABLE "affirmancy"."card_decks"
      RENAME CONSTRAINT "card_decks_natural_key" TO "UQ_a6795eb6bbae4de842132440569"`,
    );
    await queryRunner.query(
      `ALTER TABLE "affirmancy"."card_ranks"
      RENAME CONSTRAINT "card_ranks_natural_key" TO "UQ_b17d63b26d0050c76138854064e"`,
    );
    await queryRunner.query(
      `ALTER TABLE "affirmancy"."card_suits"
      RENAME CONSTRAINT "card_suits_natural_key" TO "UQ_e782f3936f03eb3905d5f80442d"`,
    );
    await queryRunner.query(
      `ALTER TABLE "affirmancy"."chakras"
      RENAME CONSTRAINT "chakras_natural_key" TO "UQ_e6f8e13beac5f9528810ca9a6c2"`,
    );
    await queryRunner.query(
      `ALTER TABLE "affirmancy"."colors"
      RENAME CONSTRAINT "colors_natural_key" TO "UQ_ba32257c064779ed6afad3f9946"`,
    );
    await queryRunner.query(
      `ALTER TABLE "affirmancy"."directions"
      RENAME CONSTRAINT "directions_natural_key" TO "UQ_97eb0383ef2bf27cbb7835e77ca"`,
    );
    await queryRunner.query(
      `ALTER TABLE "affirmancy"."element_compositions"
      RENAME CONSTRAINT "element_compositions_natural_key" TO "REL_040be74c13a1814bf2955427d5"`,
    );
    await queryRunner.query(
      `ALTER TABLE "affirmancy"."element_operators"
      RENAME CONSTRAINT "element_operators_natural_key" TO "UQ_37999eacac4eb5f504e4b4d46cb"`,
    );
    await queryRunner.query(
      `ALTER TABLE "affirmancy"."elements"
      RENAME CONSTRAINT "elements_natural_key" TO "UQ_dfc01936f5387f42236fbf8e1e1"`,
    );
    await queryRunner.query(
      `ALTER TABLE "affirmancy"."gemstones"
      RENAME CONSTRAINT "gemstones_natural_key" TO "UQ_e30a456da1888dbdd4032ac2dc4"`,
    );
    await queryRunner.query(
      `ALTER TABLE "affirmancy"."grammars"
      RENAME CONSTRAINT "grammars_natural_key" TO "UQ_02a7a418b81b4faa01ebe7f9815"`,
    );
    await queryRunner.query(
      `ALTER TABLE "affirmancy"."grammatical_aspects"
      RENAME CONSTRAINT "grammatical_aspects_natural_key" TO "UQ_5eed445c6a2eeb4a0e27df09d61"`,
    );
    await queryRunner.query(
      `ALTER TABLE "affirmancy"."grammatical_deixis"
      RENAME CONSTRAINT "grammatical_deixis_natural_key" TO "UQ_7ad364637fc2cbb871c6eb98d86"`,
    );
    await queryRunner.query(
      `ALTER TABLE "affirmancy"."grammatical_forms"
      RENAME CONSTRAINT "grammatical_forms_natural_key" TO "UQ_688e3f3f8623efd945c6fefcb06"`,
    );
    await queryRunner.query(
      `ALTER TABLE "affirmancy"."grammatical_moods"
      RENAME CONSTRAINT "grammatical_moods_natural_key" TO "UQ_f13c5fb10de0ab3474e9695324a"`,
    );
    await queryRunner.query(
      `ALTER TABLE "affirmancy"."grammatical_numbers"
      RENAME CONSTRAINT "grammatical_numbers_natural_key" TO "UQ_2a1c706774f0cb84c0501901c27"`,
    );
    await queryRunner.query(
      `ALTER TABLE "affirmancy"."grammatical_persons"
      RENAME CONSTRAINT "grammatical_persons_natural_key" TO "UQ_8520bd2dca36a9ab357038cf10e"`,
    );
    await queryRunner.query(
      `ALTER TABLE "affirmancy"."grammatical_polarities"
      RENAME CONSTRAINT "grammatical_polarities_natural_key" TO "UQ_62723f3bb66e75569cf69e1c9b9"`,
    );
    await queryRunner.query(
      `ALTER TABLE "affirmancy"."grammatical_tenses"
      RENAME CONSTRAINT "grammatical_tenses_natural_key" TO "UQ_3a08ce16c7601fde0e0c63c86cf"`,
    );
    await queryRunner.query(
      `ALTER TABLE "affirmancy"."grammatical_voices"
      RENAME CONSTRAINT "grammatical_voices_natural_key" TO "UQ_14cf1f88b6f4bc81195548625a0"`,
    );
    await queryRunner.query(
      `ALTER TABLE "affirmancy"."guidonian_hand_position_syllables"
      RENAME CONSTRAINT "guidonian_hand_position_syllables_natural_key"
      TO "guidonian_hand_position_syllable_position_hexachord"`,
    );
    await queryRunner.query(
      `ALTER TABLE "affirmancy"."guidonian_hand_positions"
      RENAME CONSTRAINT "guidonian_hand_positions_natural_key" TO "UQ_a59493b213910e514c3afa93bda"`,
    );
    await queryRunner.query(
      `ALTER TABLE "affirmancy"."hand_fingers"
      RENAME CONSTRAINT "hand_fingers_natural_key" TO "UQ_6004bdfe2528f19143269cb9bcf"`,
    );
    await queryRunner.query(
      `ALTER TABLE "affirmancy"."hand_phalanxes"
      RENAME CONSTRAINT "hand_phalanxes_natural_key" TO "UQ_f5d775c46c393e61bfea032e6f3"`,
    );
    await queryRunner.query(
      `ALTER TABLE "affirmancy"."hand_regions"
      RENAME CONSTRAINT "hand_regions_natural_key" TO "UQ_8c12b083abb5f96928dc5bae66d"`,
    );
    await queryRunner.query(
      `ALTER TABLE "affirmancy"."hebrew_letter_classes"
      RENAME CONSTRAINT "hebrew_letter_classes_natural_key" TO "UQ_994a40cdcc6291bde46f07a31ad"`,
    );
    await queryRunner.query(
      `ALTER TABLE "affirmancy"."hebrew_letters"
      RENAME CONSTRAINT "hebrew_letters_natural_key" TO "UQ_70c4442d0a0ef9c40bba97ba653"`,
    );
    await queryRunner.query(
      `ALTER TABLE "affirmancy"."hexachords"
      RENAME CONSTRAINT "hexachords_natural_key" TO "UQ_046ea0d34bbd746bf7b46993568"`,
    );
    await queryRunner.query(
      `ALTER TABLE "affirmancy"."kabbalah_worlds"
      RENAME CONSTRAINT "kabbalah_worlds_natural_key" TO "UQ_367dbdc7a3c710a802701c4d44e"`,
    );
    await queryRunner.query(
      `ALTER TABLE "affirmancy"."lenormand_cards"
      RENAME CONSTRAINT "lenormand_cards_natural_key" TO "UQ_a18acd9c04b7075a2984188593d"`,
    );
    await queryRunner.query(
      `ALTER TABLE "affirmancy"."metals"
      RENAME CONSTRAINT "metals_natural_key" TO "UQ_e6f8eaf04ab16d92979e9a28727"`,
    );
    await queryRunner.query(
      `ALTER TABLE "affirmancy"."modalities"
      RENAME CONSTRAINT "modalities_natural_key" TO "UQ_405fa5ed54fdfcd5a11f36cc51c"`,
    );
    await queryRunner.query(
      `ALTER TABLE "affirmancy"."numbers"
      RENAME CONSTRAINT "numbers_natural_key" TO "UQ_9b819bede2745c677f8df800e95"`,
    );
    await queryRunner.query(
      `ALTER TABLE "affirmancy"."palm_lines"
      RENAME CONSTRAINT "palm_lines_natural_key" TO "UQ_afebd4bbde43dc57e0c52af1295"`,
    );
    await queryRunner.query(
      `ALTER TABLE "affirmancy"."pitches"
      RENAME CONSTRAINT "pitches_natural_key" TO "UQ_ad699ebc17fc4e9814ba15e66b7"`,
    );
    await queryRunner.query(
      `ALTER TABLE "affirmancy"."playing_card_suits"
      RENAME CONSTRAINT "playing_card_suits_natural_key" TO "UQ_18c88e016dd5f89dfbb4b79b551"`,
    );
    await queryRunner.query(
      `ALTER TABLE "affirmancy"."polarities"
      RENAME CONSTRAINT "polarities_natural_key" TO "UQ_4e9f010747c8744bfa3ceea8caa"`,
    );
    await queryRunner.query(
      `ALTER TABLE "affirmancy"."rune_aetts"
      RENAME CONSTRAINT "rune_aetts_natural_key" TO "UQ_61cf889a3f1505c9679333deb34"`,
    );
    await queryRunner.query(
      `ALTER TABLE "affirmancy"."runes"
      RENAME CONSTRAINT "runes_natural_key" TO "UQ_c269523597514305af314ea2646"`,
    );
    await queryRunner.query(
      `ALTER TABLE "affirmancy"."seasons"
      RENAME CONSTRAINT "seasons_natural_key" TO "UQ_af1192bab80276588ff3f278a89"`,
    );
    await queryRunner.query(
      `ALTER TABLE "affirmancy"."sefirahs"
      RENAME CONSTRAINT "sefirahs_natural_key" TO "UQ_5cb4f8857337777db1833651cc3"`,
    );
    await queryRunner.query(
      `ALTER TABLE "affirmancy"."sins"
      RENAME CONSTRAINT "sins_natural_key" TO "UQ_cb8b0370e5eaa591c3643fff3b3"`,
    );
    await queryRunner.query(
      `ALTER TABLE "affirmancy"."solfeggios"
      RENAME CONSTRAINT "solfeggios_natural_key" TO "UQ_adbd2ebc4c0c27129b716d56850"`,
    );
    await queryRunner.query(
      `ALTER TABLE "affirmancy"."tarot_cards"
      RENAME CONSTRAINT "tarot_cards_natural_key" TO "UQ_eae0e539c6f6596085957463e8d"`,
    );
    await queryRunner.query(
      `ALTER TABLE "affirmancy"."time_of_days"
      RENAME CONSTRAINT "time_of_days_natural_key" TO "UQ_1a1bb442f6ef6ca71fc0bdfb788"`,
    );
    await queryRunner.query(
      `ALTER TABLE "affirmancy"."virtues"
      RENAME CONSTRAINT "virtues_natural_key" TO "UQ_bd8fc0d7c6bbe96da19af438914"`,
    );
    await queryRunner.query(
      `ALTER TABLE "affirmancy"."weekdays"
      RENAME CONSTRAINT "weekdays_natural_key" TO "UQ_428fb169541f120a8094a7e954b"`,
    );
  }

  /** Renames the constraints and adopts the indexes, which builds nothing. */
  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`SET LOCAL lock_timeout = '10s'`);
    await queryRunner.query(`SET LOCAL statement_timeout = '5min'`);
    await queryRunner.query(
      `ALTER TABLE "affirmancy"."affirmations"
      RENAME CONSTRAINT "affirmation_rank" TO "affirmations_natural_key"`,
    );
    await queryRunner.query(
      `ALTER TABLE "affirmancy"."angelic_choir_spheres"
      RENAME CONSTRAINT "UQ_d0851093afb1127425783663f30" TO "angelic_choir_spheres_natural_key"`,
    );
    await queryRunner.query(
      `ALTER TABLE "affirmancy"."angelic_choirs"
      RENAME CONSTRAINT "UQ_426b68d42e6e3c506278ecb9f94" TO "angelic_choirs_natural_key"`,
    );
    await queryRunner.query(
      `ALTER TABLE "affirmancy"."aspect_classes"
      RENAME CONSTRAINT "UQ_ed0178f31fc3bf775423a8dca92" TO "aspect_classes_natural_key"`,
    );
    await queryRunner.query(
      `ALTER TABLE "affirmancy"."astrology_aspects"
      RENAME CONSTRAINT "UQ_96b2b021930b74e23dc93378c1f" TO "astrology_aspects_natural_key"`,
    );
    await queryRunner.query(
      `ALTER TABLE "affirmancy"."astrology_asteroids"
      RENAME CONSTRAINT "UQ_bd5b05d2327592416b98627f8fc" TO "astrology_asteroids_natural_key"`,
    );
    await queryRunner.query(
      `ALTER TABLE "affirmancy"."astrology_decans"
      RENAME CONSTRAINT "UQ_78b55a44a308eaeb7c3297368b5" TO "astrology_decans_natural_key"`,
    );
    await queryRunner.query(
      `ALTER TABLE "affirmancy"."astrology_houses"
      RENAME CONSTRAINT "UQ_5614ac75c71176a8f94c0c36b32" TO "astrology_houses_natural_key"`,
    );
    await queryRunner.query(
      `ALTER TABLE "affirmancy"."astrology_nodes"
      RENAME CONSTRAINT "UQ_e4df23dde74f301c922287f88a8" TO "astrology_nodes_natural_key"`,
    );
    await queryRunner.query(
      `ALTER TABLE "affirmancy"."astrology_planets"
      RENAME CONSTRAINT "UQ_9ac1b778c0ff2270e3418ffb107" TO "astrology_planets_natural_key"`,
    );
    await queryRunner.query(
      `ALTER TABLE "affirmancy"."astrology_sign_decans"
      RENAME CONSTRAINT "UQ_2ca91a90c45deb12c1f5be5b8e0" TO "astrology_sign_decans_natural_key"`,
    );
    await queryRunner.query(
      `ALTER TABLE "affirmancy"."astrology_signs"
      RENAME CONSTRAINT "UQ_91c1fc3e8ed21163bfcf74cbecb" TO "astrology_signs_natural_key"`,
    );
    await queryRunner.query(
      `ALTER TABLE "affirmancy"."body_regions"
      RENAME CONSTRAINT "UQ_fe0a51e46e2fe7c6c817a4977f7" TO "body_regions_natural_key"`,
    );
    await queryRunner.query(
      `ALTER TABLE "affirmancy"."card_decks"
      RENAME CONSTRAINT "UQ_a6795eb6bbae4de842132440569" TO "card_decks_natural_key"`,
    );
    await queryRunner.query(
      `ALTER TABLE "affirmancy"."card_ranks"
      RENAME CONSTRAINT "UQ_b17d63b26d0050c76138854064e" TO "card_ranks_natural_key"`,
    );
    await queryRunner.query(
      `ALTER TABLE "affirmancy"."card_suits"
      RENAME CONSTRAINT "UQ_e782f3936f03eb3905d5f80442d" TO "card_suits_natural_key"`,
    );
    await queryRunner.query(
      `ALTER TABLE "affirmancy"."chakras"
      RENAME CONSTRAINT "UQ_e6f8e13beac5f9528810ca9a6c2" TO "chakras_natural_key"`,
    );
    await queryRunner.query(
      `ALTER TABLE "affirmancy"."colors"
      RENAME CONSTRAINT "UQ_ba32257c064779ed6afad3f9946" TO "colors_natural_key"`,
    );
    await queryRunner.query(
      `ALTER TABLE "affirmancy"."directions"
      RENAME CONSTRAINT "UQ_97eb0383ef2bf27cbb7835e77ca" TO "directions_natural_key"`,
    );
    await queryRunner.query(
      `ALTER TABLE "affirmancy"."element_compositions"
      RENAME CONSTRAINT "REL_040be74c13a1814bf2955427d5" TO "element_compositions_natural_key"`,
    );
    await queryRunner.query(
      `ALTER TABLE "affirmancy"."element_operators"
      RENAME CONSTRAINT "UQ_37999eacac4eb5f504e4b4d46cb" TO "element_operators_natural_key"`,
    );
    await queryRunner.query(
      `ALTER TABLE "affirmancy"."elements"
      RENAME CONSTRAINT "UQ_dfc01936f5387f42236fbf8e1e1" TO "elements_natural_key"`,
    );
    await queryRunner.query(
      `ALTER TABLE "affirmancy"."gemstones"
      RENAME CONSTRAINT "UQ_e30a456da1888dbdd4032ac2dc4" TO "gemstones_natural_key"`,
    );
    await queryRunner.query(
      `ALTER TABLE "affirmancy"."grammars"
      RENAME CONSTRAINT "UQ_02a7a418b81b4faa01ebe7f9815" TO "grammars_natural_key"`,
    );
    await queryRunner.query(
      `ALTER TABLE "affirmancy"."grammatical_aspects"
      RENAME CONSTRAINT "UQ_5eed445c6a2eeb4a0e27df09d61" TO "grammatical_aspects_natural_key"`,
    );
    await queryRunner.query(
      `ALTER TABLE "affirmancy"."grammatical_deixis"
      RENAME CONSTRAINT "UQ_7ad364637fc2cbb871c6eb98d86" TO "grammatical_deixis_natural_key"`,
    );
    await queryRunner.query(
      `ALTER TABLE "affirmancy"."grammatical_forms"
      RENAME CONSTRAINT "UQ_688e3f3f8623efd945c6fefcb06" TO "grammatical_forms_natural_key"`,
    );
    await queryRunner.query(
      `ALTER TABLE "affirmancy"."grammatical_moods"
      RENAME CONSTRAINT "UQ_f13c5fb10de0ab3474e9695324a" TO "grammatical_moods_natural_key"`,
    );
    await queryRunner.query(
      `ALTER TABLE "affirmancy"."grammatical_numbers"
      RENAME CONSTRAINT "UQ_2a1c706774f0cb84c0501901c27" TO "grammatical_numbers_natural_key"`,
    );
    await queryRunner.query(
      `ALTER TABLE "affirmancy"."grammatical_persons"
      RENAME CONSTRAINT "UQ_8520bd2dca36a9ab357038cf10e" TO "grammatical_persons_natural_key"`,
    );
    await queryRunner.query(
      `ALTER TABLE "affirmancy"."grammatical_polarities"
      RENAME CONSTRAINT "UQ_62723f3bb66e75569cf69e1c9b9" TO "grammatical_polarities_natural_key"`,
    );
    await queryRunner.query(
      `ALTER TABLE "affirmancy"."grammatical_tenses"
      RENAME CONSTRAINT "UQ_3a08ce16c7601fde0e0c63c86cf" TO "grammatical_tenses_natural_key"`,
    );
    await queryRunner.query(
      `ALTER TABLE "affirmancy"."grammatical_voices"
      RENAME CONSTRAINT "UQ_14cf1f88b6f4bc81195548625a0" TO "grammatical_voices_natural_key"`,
    );
    await queryRunner.query(
      `ALTER TABLE "affirmancy"."guidonian_hand_position_syllables"
      RENAME CONSTRAINT "guidonian_hand_position_syllable_position_hexachord"
      TO "guidonian_hand_position_syllables_natural_key"`,
    );
    await queryRunner.query(
      `ALTER TABLE "affirmancy"."guidonian_hand_positions"
      RENAME CONSTRAINT "UQ_a59493b213910e514c3afa93bda" TO "guidonian_hand_positions_natural_key"`,
    );
    await queryRunner.query(
      `ALTER TABLE "affirmancy"."hand_fingers"
      RENAME CONSTRAINT "UQ_6004bdfe2528f19143269cb9bcf" TO "hand_fingers_natural_key"`,
    );
    await queryRunner.query(
      `ALTER TABLE "affirmancy"."hand_phalanxes"
      RENAME CONSTRAINT "UQ_f5d775c46c393e61bfea032e6f3" TO "hand_phalanxes_natural_key"`,
    );
    await queryRunner.query(
      `ALTER TABLE "affirmancy"."hand_regions"
      RENAME CONSTRAINT "UQ_8c12b083abb5f96928dc5bae66d" TO "hand_regions_natural_key"`,
    );
    await queryRunner.query(
      `ALTER TABLE "affirmancy"."hebrew_letter_classes"
      RENAME CONSTRAINT "UQ_994a40cdcc6291bde46f07a31ad" TO "hebrew_letter_classes_natural_key"`,
    );
    await queryRunner.query(
      `ALTER TABLE "affirmancy"."hebrew_letters"
      RENAME CONSTRAINT "UQ_70c4442d0a0ef9c40bba97ba653" TO "hebrew_letters_natural_key"`,
    );
    await queryRunner.query(
      `ALTER TABLE "affirmancy"."hexachords"
      RENAME CONSTRAINT "UQ_046ea0d34bbd746bf7b46993568" TO "hexachords_natural_key"`,
    );
    await queryRunner.query(
      `ALTER TABLE "affirmancy"."kabbalah_worlds"
      RENAME CONSTRAINT "UQ_367dbdc7a3c710a802701c4d44e" TO "kabbalah_worlds_natural_key"`,
    );
    await queryRunner.query(
      `ALTER TABLE "affirmancy"."lenormand_cards"
      RENAME CONSTRAINT "UQ_a18acd9c04b7075a2984188593d" TO "lenormand_cards_natural_key"`,
    );
    await queryRunner.query(
      `ALTER TABLE "affirmancy"."metals"
      RENAME CONSTRAINT "UQ_e6f8eaf04ab16d92979e9a28727" TO "metals_natural_key"`,
    );
    await queryRunner.query(
      `ALTER TABLE "affirmancy"."modalities"
      RENAME CONSTRAINT "UQ_405fa5ed54fdfcd5a11f36cc51c" TO "modalities_natural_key"`,
    );
    await queryRunner.query(
      `ALTER TABLE "affirmancy"."numbers"
      RENAME CONSTRAINT "UQ_9b819bede2745c677f8df800e95" TO "numbers_natural_key"`,
    );
    await queryRunner.query(
      `ALTER TABLE "affirmancy"."palm_lines"
      RENAME CONSTRAINT "UQ_afebd4bbde43dc57e0c52af1295" TO "palm_lines_natural_key"`,
    );
    await queryRunner.query(
      `ALTER TABLE "affirmancy"."pitches"
      RENAME CONSTRAINT "UQ_ad699ebc17fc4e9814ba15e66b7" TO "pitches_natural_key"`,
    );
    await queryRunner.query(
      `ALTER TABLE "affirmancy"."playing_card_suits"
      RENAME CONSTRAINT "UQ_18c88e016dd5f89dfbb4b79b551" TO "playing_card_suits_natural_key"`,
    );
    await queryRunner.query(
      `ALTER TABLE "affirmancy"."polarities"
      RENAME CONSTRAINT "UQ_4e9f010747c8744bfa3ceea8caa" TO "polarities_natural_key"`,
    );
    await queryRunner.query(
      `ALTER TABLE "affirmancy"."rune_aetts"
      RENAME CONSTRAINT "UQ_61cf889a3f1505c9679333deb34" TO "rune_aetts_natural_key"`,
    );
    await queryRunner.query(
      `ALTER TABLE "affirmancy"."runes"
      RENAME CONSTRAINT "UQ_c269523597514305af314ea2646" TO "runes_natural_key"`,
    );
    await queryRunner.query(
      `ALTER TABLE "affirmancy"."seasons"
      RENAME CONSTRAINT "UQ_af1192bab80276588ff3f278a89" TO "seasons_natural_key"`,
    );
    await queryRunner.query(
      `ALTER TABLE "affirmancy"."sefirahs"
      RENAME CONSTRAINT "UQ_5cb4f8857337777db1833651cc3" TO "sefirahs_natural_key"`,
    );
    await queryRunner.query(
      `ALTER TABLE "affirmancy"."sins"
      RENAME CONSTRAINT "UQ_cb8b0370e5eaa591c3643fff3b3" TO "sins_natural_key"`,
    );
    await queryRunner.query(
      `ALTER TABLE "affirmancy"."solfeggios"
      RENAME CONSTRAINT "UQ_adbd2ebc4c0c27129b716d56850" TO "solfeggios_natural_key"`,
    );
    await queryRunner.query(
      `ALTER TABLE "affirmancy"."tarot_cards"
      RENAME CONSTRAINT "UQ_eae0e539c6f6596085957463e8d" TO "tarot_cards_natural_key"`,
    );
    await queryRunner.query(
      `ALTER TABLE "affirmancy"."time_of_days"
      RENAME CONSTRAINT "UQ_1a1bb442f6ef6ca71fc0bdfb788" TO "time_of_days_natural_key"`,
    );
    await queryRunner.query(
      `ALTER TABLE "affirmancy"."virtues"
      RENAME CONSTRAINT "UQ_bd8fc0d7c6bbe96da19af438914" TO "virtues_natural_key"`,
    );
    await queryRunner.query(
      `ALTER TABLE "affirmancy"."weekdays"
      RENAME CONSTRAINT "UQ_428fb169541f120a8094a7e954b" TO "weekdays_natural_key"`,
    );
    await queryRunner.query(
      `ALTER TABLE "affirmancy"."grammar_examples"
      ADD CONSTRAINT "grammar_examples_natural_key" UNIQUE USING INDEX "IDX_a7a3c4d9f5b40944b6a7cf90c2"`,
    );
    await queryRunner.query(
      `ALTER TABLE "affirmancy"."grammatical_aspect_examples"
      ADD CONSTRAINT "grammatical_aspect_examples_natural_key" UNIQUE USING INDEX "IDX_63c3f19cb6c2cebd3437e1f6a3"`,
    );
    await queryRunner.query(
      `ALTER TABLE "affirmancy"."grammatical_deixis_examples"
      ADD CONSTRAINT "grammatical_deixis_examples_natural_key" UNIQUE USING INDEX "IDX_a8a19eda6d33d039cddc876ae9"`,
    );
    await queryRunner.query(
      `ALTER TABLE "affirmancy"."grammatical_form_examples"
      ADD CONSTRAINT "grammatical_form_examples_natural_key" UNIQUE USING INDEX "IDX_109ca95ef4454a109898a2a023"`,
    );
    await queryRunner.query(
      `ALTER TABLE "affirmancy"."grammatical_mood_examples"
      ADD CONSTRAINT "grammatical_mood_examples_natural_key" UNIQUE USING INDEX "IDX_5667c3e3ee18ee00401532d3f7"`,
    );
    await queryRunner.query(
      `ALTER TABLE "affirmancy"."grammatical_number_examples"
      ADD CONSTRAINT "grammatical_number_examples_natural_key" UNIQUE USING INDEX "IDX_40a98778c182319ed55394ebc8"`,
    );
    await queryRunner.query(
      `ALTER TABLE "affirmancy"."grammatical_person_examples"
      ADD CONSTRAINT "grammatical_person_examples_natural_key" UNIQUE USING INDEX "IDX_74bc75e41ad9a5fe773027f162"`,
    );
    await queryRunner.query(
      `ALTER TABLE "affirmancy"."grammatical_polarity_examples"
      ADD CONSTRAINT "grammatical_polarity_examples_natural_key" UNIQUE USING INDEX "IDX_fde0e0ad9befcae91ab49d77c8"`,
    );
    await queryRunner.query(
      `ALTER TABLE "affirmancy"."grammatical_tense_examples"
      ADD CONSTRAINT "grammatical_tense_examples_natural_key" UNIQUE USING INDEX "IDX_a46e8839e30e65b2b273399b1f"`,
    );
    await queryRunner.query(
      `ALTER TABLE "affirmancy"."grammatical_voice_examples"
      ADD CONSTRAINT "grammatical_voice_examples_natural_key" UNIQUE USING INDEX "IDX_874b2a98730de1891fd563ae67"`,
    );
  }
}
