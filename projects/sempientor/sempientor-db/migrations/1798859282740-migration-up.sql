set local lock_timeout = '10s';

set local statement_timeout = '5min';

alter table coinage_parts rename constraint "coinage_parts_coinage_position" to "coinage_parts_natural_key";

alter table coinages rename constraint "coinages_survey_form_parts_key" to "coinages_natural_key";

alter table corpus_frequencies rename constraint "corpus_frequencies_language_word" to "corpus_frequencies_natural_key";

alter table morpheme_sense_members
rename constraint "morpheme_sense_members_word_morpheme" to "morpheme_sense_members_natural_key";

alter table morpheme_senses rename constraint "morpheme_senses_morpheme_position" to "morpheme_senses_natural_key";

alter table morpheme_speech_parts
rename constraint "morpheme_speech_parts_morpheme_part" to "morpheme_speech_parts_natural_key";

alter table phonotactic_biphones
rename constraint "phonotactic_biphones_preceding_following" to "phonotactic_biphones_natural_key";

alter table phonotactic_gaps rename constraint "phonotactic_gaps_survey_form" to "phonotactic_gaps_natural_key";

alter table phonotactic_segments
rename constraint "phonotactic_segments_slot_index_segment" to "phonotactic_segments_natural_key";

alter table pronunciations rename constraint "pronunciations_word_source_accent_ipa" to "pronunciations_natural_key";

alter table senses rename constraint "senses_word_position" to "senses_natural_key";

alter table surveys rename constraint "surveys_kind_parameters" to "surveys_natural_key";

alter table word_morphemes rename constraint "word_morphemes_word_split_position" to "word_morphemes_natural_key";
