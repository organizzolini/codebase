set local lock_timeout = '10s';

set local statement_timeout = '5min';

alter table word_morphemes rename constraint "word_morphemes_natural_key" to "word_morphemes_word_split_position";

alter table surveys rename constraint "surveys_natural_key" to "surveys_kind_parameters";

alter table senses rename constraint "senses_natural_key" to "senses_word_position";

alter table pronunciations rename constraint "pronunciations_natural_key" to "pronunciations_word_source_accent_ipa";

alter table phonotactic_segments
rename constraint "phonotactic_segments_natural_key" to "phonotactic_segments_slot_index_segment";

alter table phonotactic_gaps rename constraint "phonotactic_gaps_natural_key" to "phonotactic_gaps_survey_form";

alter table phonotactic_biphones
rename constraint "phonotactic_biphones_natural_key" to "phonotactic_biphones_preceding_following";

alter table morpheme_speech_parts
rename constraint "morpheme_speech_parts_natural_key" to "morpheme_speech_parts_morpheme_part";

alter table morpheme_senses rename constraint "morpheme_senses_natural_key" to "morpheme_senses_morpheme_position";

alter table morpheme_sense_members
rename constraint "morpheme_sense_members_natural_key" to "morpheme_sense_members_word_morpheme";

alter table corpus_frequencies rename constraint "corpus_frequencies_natural_key" to "corpus_frequencies_language_word";

alter table coinages rename constraint "coinages_natural_key" to "coinages_survey_form_parts_key";

alter table coinage_parts rename constraint "coinage_parts_natural_key" to "coinage_parts_coinage_position";
