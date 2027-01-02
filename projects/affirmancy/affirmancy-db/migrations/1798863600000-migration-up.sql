set local lock_timeout = '10s';

set local statement_timeout = '5min';

alter table affirmancy.affirmations
rename constraint "affirmation_rank" to "affirmations_natural_key";

alter table affirmancy.angelic_choir_spheres
rename constraint "UQ_d0851093afb1127425783663f30" to "angelic_choir_spheres_natural_key";

alter table affirmancy.angelic_choirs
rename constraint "UQ_426b68d42e6e3c506278ecb9f94" to "angelic_choirs_natural_key";

alter table affirmancy.aspect_classes
rename constraint "UQ_ed0178f31fc3bf775423a8dca92" to "aspect_classes_natural_key";

alter table affirmancy.astrology_aspects
rename constraint "UQ_96b2b021930b74e23dc93378c1f" to "astrology_aspects_natural_key";

alter table affirmancy.astrology_asteroids
rename constraint "UQ_bd5b05d2327592416b98627f8fc" to "astrology_asteroids_natural_key";

alter table affirmancy.astrology_decans
rename constraint "UQ_78b55a44a308eaeb7c3297368b5" to "astrology_decans_natural_key";

alter table affirmancy.astrology_houses
rename constraint "UQ_5614ac75c71176a8f94c0c36b32" to "astrology_houses_natural_key";

alter table affirmancy.astrology_nodes
rename constraint "UQ_e4df23dde74f301c922287f88a8" to "astrology_nodes_natural_key";

alter table affirmancy.astrology_planets
rename constraint "UQ_9ac1b778c0ff2270e3418ffb107" to "astrology_planets_natural_key";

alter table affirmancy.astrology_sign_decans
rename constraint "UQ_2ca91a90c45deb12c1f5be5b8e0" to "astrology_sign_decans_natural_key";

alter table affirmancy.astrology_signs
rename constraint "UQ_91c1fc3e8ed21163bfcf74cbecb" to "astrology_signs_natural_key";

alter table affirmancy.body_regions
rename constraint "UQ_fe0a51e46e2fe7c6c817a4977f7" to "body_regions_natural_key";

alter table affirmancy.card_decks
rename constraint "UQ_a6795eb6bbae4de842132440569" to "card_decks_natural_key";

alter table affirmancy.card_ranks
rename constraint "UQ_b17d63b26d0050c76138854064e" to "card_ranks_natural_key";

alter table affirmancy.card_suits
rename constraint "UQ_e782f3936f03eb3905d5f80442d" to "card_suits_natural_key";

alter table affirmancy.chakras
rename constraint "UQ_e6f8e13beac5f9528810ca9a6c2" to "chakras_natural_key";

alter table affirmancy.colors
rename constraint "UQ_ba32257c064779ed6afad3f9946" to "colors_natural_key";

alter table affirmancy.directions
rename constraint "UQ_97eb0383ef2bf27cbb7835e77ca" to "directions_natural_key";

alter table affirmancy.element_compositions
rename constraint "REL_040be74c13a1814bf2955427d5" to "element_compositions_natural_key";

alter table affirmancy.element_operators
rename constraint "UQ_37999eacac4eb5f504e4b4d46cb" to "element_operators_natural_key";

alter table affirmancy.elements
rename constraint "UQ_dfc01936f5387f42236fbf8e1e1" to "elements_natural_key";

alter table affirmancy.gemstones
rename constraint "UQ_e30a456da1888dbdd4032ac2dc4" to "gemstones_natural_key";

alter table affirmancy.grammars
rename constraint "UQ_02a7a418b81b4faa01ebe7f9815" to "grammars_natural_key";

alter table affirmancy.grammatical_aspects
rename constraint "UQ_5eed445c6a2eeb4a0e27df09d61" to "grammatical_aspects_natural_key";

alter table affirmancy.grammatical_deixis
rename constraint "UQ_7ad364637fc2cbb871c6eb98d86" to "grammatical_deixis_natural_key";

alter table affirmancy.grammatical_forms
rename constraint "UQ_688e3f3f8623efd945c6fefcb06" to "grammatical_forms_natural_key";

alter table affirmancy.grammatical_moods
rename constraint "UQ_f13c5fb10de0ab3474e9695324a" to "grammatical_moods_natural_key";

alter table affirmancy.grammatical_numbers
rename constraint "UQ_2a1c706774f0cb84c0501901c27" to "grammatical_numbers_natural_key";

alter table affirmancy.grammatical_persons
rename constraint "UQ_8520bd2dca36a9ab357038cf10e" to "grammatical_persons_natural_key";

alter table affirmancy.grammatical_polarities
rename constraint "UQ_62723f3bb66e75569cf69e1c9b9" to "grammatical_polarities_natural_key";

alter table affirmancy.grammatical_tenses
rename constraint "UQ_3a08ce16c7601fde0e0c63c86cf" to "grammatical_tenses_natural_key";

alter table affirmancy.grammatical_voices
rename constraint "UQ_14cf1f88b6f4bc81195548625a0" to "grammatical_voices_natural_key";

alter table affirmancy.guidonian_hand_position_syllables
rename constraint "guidonian_hand_position_syllable_position_hexachord"
to "guidonian_hand_position_syllables_natural_key";

alter table affirmancy.guidonian_hand_positions
rename constraint "UQ_a59493b213910e514c3afa93bda" to "guidonian_hand_positions_natural_key";

alter table affirmancy.hand_fingers
rename constraint "UQ_6004bdfe2528f19143269cb9bcf" to "hand_fingers_natural_key";

alter table affirmancy.hand_phalanxes
rename constraint "UQ_f5d775c46c393e61bfea032e6f3" to "hand_phalanxes_natural_key";

alter table affirmancy.hand_regions
rename constraint "UQ_8c12b083abb5f96928dc5bae66d" to "hand_regions_natural_key";

alter table affirmancy.hebrew_letter_classes
rename constraint "UQ_994a40cdcc6291bde46f07a31ad" to "hebrew_letter_classes_natural_key";

alter table affirmancy.hebrew_letters
rename constraint "UQ_70c4442d0a0ef9c40bba97ba653" to "hebrew_letters_natural_key";

alter table affirmancy.hexachords
rename constraint "UQ_046ea0d34bbd746bf7b46993568" to "hexachords_natural_key";

alter table affirmancy.kabbalah_worlds
rename constraint "UQ_367dbdc7a3c710a802701c4d44e" to "kabbalah_worlds_natural_key";

alter table affirmancy.lenormand_cards
rename constraint "UQ_a18acd9c04b7075a2984188593d" to "lenormand_cards_natural_key";

alter table affirmancy.metals
rename constraint "UQ_e6f8eaf04ab16d92979e9a28727" to "metals_natural_key";

alter table affirmancy.modalities
rename constraint "UQ_405fa5ed54fdfcd5a11f36cc51c" to "modalities_natural_key";

alter table affirmancy.numbers
rename constraint "UQ_9b819bede2745c677f8df800e95" to "numbers_natural_key";

alter table affirmancy.palm_lines
rename constraint "UQ_afebd4bbde43dc57e0c52af1295" to "palm_lines_natural_key";

alter table affirmancy.pitches
rename constraint "UQ_ad699ebc17fc4e9814ba15e66b7" to "pitches_natural_key";

alter table affirmancy.playing_card_suits
rename constraint "UQ_18c88e016dd5f89dfbb4b79b551" to "playing_card_suits_natural_key";

alter table affirmancy.polarities
rename constraint "UQ_4e9f010747c8744bfa3ceea8caa" to "polarities_natural_key";

alter table affirmancy.rune_aetts
rename constraint "UQ_61cf889a3f1505c9679333deb34" to "rune_aetts_natural_key";

alter table affirmancy.runes
rename constraint "UQ_c269523597514305af314ea2646" to "runes_natural_key";

alter table affirmancy.seasons
rename constraint "UQ_af1192bab80276588ff3f278a89" to "seasons_natural_key";

alter table affirmancy.sefirahs
rename constraint "UQ_5cb4f8857337777db1833651cc3" to "sefirahs_natural_key";

alter table affirmancy.sins
rename constraint "UQ_cb8b0370e5eaa591c3643fff3b3" to "sins_natural_key";

alter table affirmancy.solfeggios
rename constraint "UQ_adbd2ebc4c0c27129b716d56850" to "solfeggios_natural_key";

alter table affirmancy.tarot_cards
rename constraint "UQ_eae0e539c6f6596085957463e8d" to "tarot_cards_natural_key";

alter table affirmancy.time_of_days
rename constraint "UQ_1a1bb442f6ef6ca71fc0bdfb788" to "time_of_days_natural_key";

alter table affirmancy.virtues
rename constraint "UQ_bd8fc0d7c6bbe96da19af438914" to "virtues_natural_key";

alter table affirmancy.weekdays
rename constraint "UQ_428fb169541f120a8094a7e954b" to "weekdays_natural_key";

alter table affirmancy.grammar_examples
add constraint grammar_examples_natural_key unique using index "IDX_a7a3c4d9f5b40944b6a7cf90c2";

alter table affirmancy.grammatical_aspect_examples
add constraint grammatical_aspect_examples_natural_key unique using index "IDX_63c3f19cb6c2cebd3437e1f6a3";

alter table affirmancy.grammatical_deixis_examples
add constraint grammatical_deixis_examples_natural_key unique using index "IDX_a8a19eda6d33d039cddc876ae9";

alter table affirmancy.grammatical_form_examples
add constraint grammatical_form_examples_natural_key unique using index "IDX_109ca95ef4454a109898a2a023";

alter table affirmancy.grammatical_mood_examples
add constraint grammatical_mood_examples_natural_key unique using index "IDX_5667c3e3ee18ee00401532d3f7";

alter table affirmancy.grammatical_number_examples
add constraint grammatical_number_examples_natural_key unique using index "IDX_40a98778c182319ed55394ebc8";

alter table affirmancy.grammatical_person_examples
add constraint grammatical_person_examples_natural_key unique using index "IDX_74bc75e41ad9a5fe773027f162";

alter table affirmancy.grammatical_polarity_examples
add constraint grammatical_polarity_examples_natural_key unique using index "IDX_fde0e0ad9befcae91ab49d77c8";

alter table affirmancy.grammatical_tense_examples
add constraint grammatical_tense_examples_natural_key unique using index "IDX_a46e8839e30e65b2b273399b1f";

alter table affirmancy.grammatical_voice_examples
add constraint grammatical_voice_examples_natural_key unique using index "IDX_874b2a98730de1891fd563ae67";
