# Normalization

Written by the `postgresql-normalization` command, so do not edit it by hand.

It lists where tables repeat facts. A normal form is a ceiling, not a certificate: no violation was found up to it. Counts are rounded to two digits.

## Summary

| Table                               | Normal form                          | Repeated cells | Findings      |
| ----------------------------------- | ------------------------------------ | -------------- | ------------- |
| `sempientor.coinage_parts`          | not judged, only the schema was read | not tested     | 17 suspected  |
| `sempientor.coinages`               | not judged, only the schema was read | not tested     | 193 suspected |
| `sempientor.corpus_frequencies`     | not judged, only the schema was read | not tested     | 6 suspected   |
| `sempientor.morpheme_sense_members` | not judged, only the schema was read | not tested     | 2 suspected   |
| `sempientor.morpheme_senses`        | not judged, only the schema was read | not tested     | 50 suspected  |
| `sempientor.morpheme_speech_parts`  | not judged, only the schema was read | not tested     | 7 suspected   |
| `sempientor.morphemes`              | not judged, only the schema was read | not tested     | 26 suspected  |
| `sempientor.phonotactic_biphones`   | not judged, only the schema was read | not tested     | 9 suspected   |
| `sempientor.phonotactic_gaps`       | not judged, only the schema was read | not tested     | 9 suspected   |
| `sempientor.phonotactic_segments`   | not judged, only the schema was read | not tested     | 16 suspected  |
| `sempientor.pronunciations`         | not judged, only the schema was read | not tested     | 12 suspected  |
| `sempientor.semantic_gaps`          | not judged, only the schema was read | not tested     | 10 suspected  |
| `sempientor.senses`                 | not judged, only the schema was read | not tested     | 50 suspected  |
| `sempientor.surveys`                | not judged, only the schema was read | not tested     | 2 suspected   |
| `sempientor.word_morphemes`         | not judged, only the schema was read | not tested     | 19 suspected  |
| `sempientor.words`                  | not judged, only the schema was read | not tested     | 31 suspected  |

## `sempientor.coinage_parts`

Suspected:

- `coinage_id → morpheme_id, position, sense_id`: `morpheme_id`, `position` and `sense_id` may follow from `coinage_id`.
- `morpheme_id → coinage_id, position, sense_id`: `coinage_id`, `position` and `sense_id` may follow from `morpheme_id`.
- `position → coinage_id, morpheme_id, sense_id`: `coinage_id`, `morpheme_id` and `sense_id` may follow from `position`.
- `sense_id → coinage_id, morpheme_id, position`: `coinage_id`, `morpheme_id` and `position` may follow from `sense_id`.
- `morpheme_id` may lead to the same row of `sempientor.morphemes` as `coinage_id` through `last_sense_id` of `sempientor.coinages` and `morpheme_id` of `sempientor.morpheme_senses`.
- `morpheme_id` may lead to the same row of `sempientor.morphemes` as `sense_id` through `morpheme_id` of `sempientor.morpheme_senses`.
- `sense_id` may lead to the same row of `sempientor.morpheme_senses` as `coinage_id` through `last_sense_id` of `sempientor.coinages`.
- `morpheme_id` may match `morpheme_id` of the row of `sempientor.morpheme_senses` that `sense_id` leads to.
- `position` may match `position` of the row of `sempientor.morpheme_senses` that `sense_id` leads to.

## `sempientor.coinages`

Suspected:

- `definition → breaks_spelling, familiarity, form, gloss_embedding, gloss_embedding_model, judge_rating, last_sense_id, meaning_verdict, nearest_word_id, nearest_word_similarity, new_sense, part_of_speech_matches, parts_key, productivity, review_decision, score, survey_id, typicality, word_id`: `breaks_spelling`, `familiarity`, `form`, `gloss_embedding`, `gloss_embedding_model`, `judge_rating`, `last_sense_id`, `meaning_verdict`, `nearest_word_id`, `nearest_word_similarity`, `new_sense`, `part_of_speech_matches`, `parts_key`, `productivity`, `review_decision`, `score`, `survey_id`, `typicality` and `word_id` may follow from `definition`.
- `form → breaks_spelling, definition, familiarity, gloss_embedding, gloss_embedding_model, judge_rating, last_sense_id, meaning_verdict, nearest_word_id, nearest_word_similarity, new_sense, part_of_speech_matches, parts_key, productivity, review_decision, score, survey_id, typicality, word_id`: `breaks_spelling`, `definition`, `familiarity`, `gloss_embedding`, `gloss_embedding_model`, `judge_rating`, `last_sense_id`, `meaning_verdict`, `nearest_word_id`, `nearest_word_similarity`, `new_sense`, `part_of_speech_matches`, `parts_key`, `productivity`, `review_decision`, `score`, `survey_id`, `typicality` and `word_id` may follow from `form`.
- `gloss_embedding_model → breaks_spelling, definition, familiarity, form, gloss_embedding, judge_rating, last_sense_id, meaning_verdict, nearest_word_id, nearest_word_similarity, new_sense, part_of_speech_matches, parts_key, productivity, review_decision, score, survey_id, typicality, word_id`: `breaks_spelling`, `definition`, `familiarity`, `form`, `gloss_embedding`, `judge_rating`, `last_sense_id`, `meaning_verdict`, `nearest_word_id`, `nearest_word_similarity`, `new_sense`, `part_of_speech_matches`, `parts_key`, `productivity`, `review_decision`, `score`, `survey_id`, `typicality` and `word_id` may follow from `gloss_embedding_model`.
- `last_sense_id → breaks_spelling, definition, familiarity, form, gloss_embedding, gloss_embedding_model, judge_rating, meaning_verdict, nearest_word_id, nearest_word_similarity, new_sense, part_of_speech_matches, parts_key, productivity, review_decision, score, survey_id, typicality, word_id`: `breaks_spelling`, `definition`, `familiarity`, `form`, `gloss_embedding`, `gloss_embedding_model`, `judge_rating`, `meaning_verdict`, `nearest_word_id`, `nearest_word_similarity`, `new_sense`, `part_of_speech_matches`, `parts_key`, `productivity`, `review_decision`, `score`, `survey_id`, `typicality` and `word_id` may follow from `last_sense_id`.
- `meaning_verdict → breaks_spelling, definition, familiarity, form, gloss_embedding, gloss_embedding_model, judge_rating, last_sense_id, nearest_word_id, nearest_word_similarity, new_sense, part_of_speech_matches, parts_key, productivity, review_decision, score, survey_id, typicality, word_id`: `breaks_spelling`, `definition`, `familiarity`, `form`, `gloss_embedding`, `gloss_embedding_model`, `judge_rating`, `last_sense_id`, `nearest_word_id`, `nearest_word_similarity`, `new_sense`, `part_of_speech_matches`, `parts_key`, `productivity`, `review_decision`, `score`, `survey_id`, `typicality` and `word_id` may follow from `meaning_verdict`.
- `nearest_word_id → breaks_spelling, definition, familiarity, form, gloss_embedding, gloss_embedding_model, judge_rating, last_sense_id, meaning_verdict, nearest_word_similarity, new_sense, part_of_speech_matches, parts_key, productivity, review_decision, score, survey_id, typicality, word_id`: `breaks_spelling`, `definition`, `familiarity`, `form`, `gloss_embedding`, `gloss_embedding_model`, `judge_rating`, `last_sense_id`, `meaning_verdict`, `nearest_word_similarity`, `new_sense`, `part_of_speech_matches`, `parts_key`, `productivity`, `review_decision`, `score`, `survey_id`, `typicality` and `word_id` may follow from `nearest_word_id`.
- `parts_key → breaks_spelling, definition, familiarity, form, gloss_embedding, gloss_embedding_model, judge_rating, last_sense_id, meaning_verdict, nearest_word_id, nearest_word_similarity, new_sense, part_of_speech_matches, productivity, review_decision, score, survey_id, typicality, word_id`: `breaks_spelling`, `definition`, `familiarity`, `form`, `gloss_embedding`, `gloss_embedding_model`, `judge_rating`, `last_sense_id`, `meaning_verdict`, `nearest_word_id`, `nearest_word_similarity`, `new_sense`, `part_of_speech_matches`, `productivity`, `review_decision`, `score`, `survey_id`, `typicality` and `word_id` may follow from `parts_key`.
- `review_decision → breaks_spelling, definition, familiarity, form, gloss_embedding, gloss_embedding_model, judge_rating, last_sense_id, meaning_verdict, nearest_word_id, nearest_word_similarity, new_sense, part_of_speech_matches, parts_key, productivity, score, survey_id, typicality, word_id`: `breaks_spelling`, `definition`, `familiarity`, `form`, `gloss_embedding`, `gloss_embedding_model`, `judge_rating`, `last_sense_id`, `meaning_verdict`, `nearest_word_id`, `nearest_word_similarity`, `new_sense`, `part_of_speech_matches`, `parts_key`, `productivity`, `score`, `survey_id`, `typicality` and `word_id` may follow from `review_decision`.
- `survey_id → breaks_spelling, definition, familiarity, form, gloss_embedding, gloss_embedding_model, judge_rating, last_sense_id, meaning_verdict, nearest_word_id, nearest_word_similarity, new_sense, part_of_speech_matches, parts_key, productivity, review_decision, score, typicality, word_id`: `breaks_spelling`, `definition`, `familiarity`, `form`, `gloss_embedding`, `gloss_embedding_model`, `judge_rating`, `last_sense_id`, `meaning_verdict`, `nearest_word_id`, `nearest_word_similarity`, `new_sense`, `part_of_speech_matches`, `parts_key`, `productivity`, `review_decision`, `score`, `typicality` and `word_id` may follow from `survey_id`.
- `word_id → breaks_spelling, definition, familiarity, form, gloss_embedding, gloss_embedding_model, judge_rating, last_sense_id, meaning_verdict, nearest_word_id, nearest_word_similarity, new_sense, part_of_speech_matches, parts_key, productivity, review_decision, score, survey_id, typicality`: `breaks_spelling`, `definition`, `familiarity`, `form`, `gloss_embedding`, `gloss_embedding_model`, `judge_rating`, `last_sense_id`, `meaning_verdict`, `nearest_word_id`, `nearest_word_similarity`, `new_sense`, `part_of_speech_matches`, `parts_key`, `productivity`, `review_decision`, `score`, `survey_id` and `typicality` may follow from `word_id`.
- `nearest_word_id` may lead to the same row of `sempientor.words` as `last_sense_id` through `morpheme_id` of `sempientor.morpheme_senses` and `word_id` of `sempientor.morphemes`.
- `word_id` may lead to the same row of `sempientor.words` as `last_sense_id` through `morpheme_id` of `sempientor.morpheme_senses` and `word_id` of `sempientor.morphemes`.
- `definition` may match `definition` of the row of `sempientor.morpheme_senses` that `last_sense_id` leads to.

## `sempientor.corpus_frequencies`

Suspected:

- `language → occurrences, word`: `occurrences` and `word` may follow from `language`.
- `occurrences → language, word`: `language` and `word` may follow from `occurrences`.
- `word → language, occurrences`: `language` and `occurrences` may follow from `word`.

## `sempientor.morpheme_sense_members`

Suspected:

- `sense_id → word_sense_id`: `word_sense_id` may follow from `sense_id`.
- `word_sense_id → sense_id`: `sense_id` may follow from `word_sense_id`.

## `sempientor.morpheme_senses`

Suspected:

- `definition → embedding, embedding_model, induced_model, induced_version, morpheme_id, position, selected_parts_of_speech`: `embedding`, `embedding_model`, `induced_model`, `induced_version`, `morpheme_id`, `position` and `selected_parts_of_speech` may follow from `definition`.
- `embedding_model → definition, embedding, induced_model, induced_version, morpheme_id, position, selected_parts_of_speech`: `definition`, `embedding`, `induced_model`, `induced_version`, `morpheme_id`, `position` and `selected_parts_of_speech` may follow from `embedding_model`.
- `induced_model → definition, embedding, embedding_model, induced_version, morpheme_id, position, selected_parts_of_speech`: `definition`, `embedding`, `embedding_model`, `induced_version`, `morpheme_id`, `position` and `selected_parts_of_speech` may follow from `induced_model`.
- `induced_version → definition, embedding, embedding_model, induced_model, morpheme_id, position, selected_parts_of_speech`: `definition`, `embedding`, `embedding_model`, `induced_model`, `morpheme_id`, `position` and `selected_parts_of_speech` may follow from `induced_version`.
- `morpheme_id → definition, embedding, embedding_model, induced_model, induced_version, position, selected_parts_of_speech`: `definition`, `embedding`, `embedding_model`, `induced_model`, `induced_version`, `position` and `selected_parts_of_speech` may follow from `morpheme_id`.
- `position → definition, embedding, embedding_model, induced_model, induced_version, morpheme_id, selected_parts_of_speech`: `definition`, `embedding`, `embedding_model`, `induced_model`, `induced_version`, `morpheme_id` and `selected_parts_of_speech` may follow from `position`.
- `selected_parts_of_speech → definition, embedding, embedding_model, induced_model, induced_version, morpheme_id, position`: `definition`, `embedding`, `embedding_model`, `induced_model`, `induced_version`, `morpheme_id` and `position` may follow from `selected_parts_of_speech`.
- `selected_parts_of_speech` may hold several values in one cell.

## `sempientor.morpheme_speech_parts`

Suspected:

- `morpheme_id → part_of_speech, word_count`: `part_of_speech` and `word_count` may follow from `morpheme_id`.
- `part_of_speech → morpheme_id, word_count`: `morpheme_id` and `word_count` may follow from `part_of_speech`.
- `word_count → morpheme_id, part_of_speech`: `morpheme_id` and `part_of_speech` may follow from `word_count`.
- `word_count` may match `word_count` of the row of `sempientor.morphemes` that `morpheme_id` leads to.

## `sempientor.morphemes`

Suspected:

- `form → in_wiktionary, kind, language, word_count, word_id`: `in_wiktionary`, `kind`, `language`, `word_count` and `word_id` may follow from `form`.
- `kind → form, in_wiktionary, language, word_count, word_id`: `form`, `in_wiktionary`, `language`, `word_count` and `word_id` may follow from `kind`.
- `language → form, in_wiktionary, kind, word_count, word_id`: `form`, `in_wiktionary`, `kind`, `word_count` and `word_id` may follow from `language`.
- `word_count → form, in_wiktionary, kind, language, word_id`: `form`, `in_wiktionary`, `kind`, `language` and `word_id` may follow from `word_count`.
- `word_id → form, in_wiktionary, kind, language, word_count`: `form`, `in_wiktionary`, `kind`, `language` and `word_count` may follow from `word_id`.
- `language` may match `language` of the row of `sempientor.words` that `word_id` leads to.

## `sempientor.phonotactic_biphones`

Suspected:

- `following → occurrences, preceding, probability`: `occurrences`, `preceding` and `probability` may follow from `following`.
- `occurrences → following, preceding, probability`: `following`, `preceding` and `probability` may follow from `occurrences`.
- `preceding → following, occurrences, probability`: `following`, `occurrences` and `probability` may follow from `preceding`.

## `sempientor.phonotactic_gaps`

Suspected:

- `form → score, survey_id, word_id`: `score`, `survey_id` and `word_id` may follow from `form`.
- `survey_id → form, score, word_id`: `form`, `score` and `word_id` may follow from `survey_id`.
- `word_id → form, score, survey_id`: `form`, `score` and `survey_id` may follow from `word_id`.

## `sempientor.phonotactic_segments`

Suspected:

- `occurrences → probability, segment, slot, slot_index`: `probability`, `segment`, `slot` and `slot_index` may follow from `occurrences`.
- `segment → occurrences, probability, slot, slot_index`: `occurrences`, `probability`, `slot` and `slot_index` may follow from `segment`.
- `slot → occurrences, probability, segment, slot_index`: `occurrences`, `probability`, `segment` and `slot_index` may follow from `slot`.
- `slot_index → occurrences, probability, segment, slot`: `occurrences`, `probability`, `segment` and `slot` may follow from `slot_index`.

## `sempientor.pronunciations`

Suspected:

- `accent → ipa, source, word_id`: `ipa`, `source` and `word_id` may follow from `accent`.
- `ipa → accent, source, word_id`: `accent`, `source` and `word_id` may follow from `ipa`.
- `source → accent, ipa, word_id`: `accent`, `ipa` and `word_id` may follow from `source`.
- `word_id → accent, ipa, source`: `accent`, `ipa` and `source` may follow from `word_id`.

## `sempientor.semantic_gaps`

Suspected:

- `occupied_neighbors → cell, rank, survey_id`: `cell`, `rank` and `survey_id` may follow from `occupied_neighbors`.
- `rank → cell, occupied_neighbors, survey_id`: `cell`, `occupied_neighbors` and `survey_id` may follow from `rank`.
- `survey_id → cell, occupied_neighbors, rank`: `cell`, `occupied_neighbors` and `rank` may follow from `survey_id`.
- `cell` may hold several values in one cell.

## `sempientor.senses`

Suspected:

- `embedding_dimensions → embedding, embedding_model, embedding_version, examples, gloss, position, word_id`: `embedding`, `embedding_model`, `embedding_version`, `examples`, `gloss`, `position` and `word_id` may follow from `embedding_dimensions`.
- `embedding_model → embedding, embedding_dimensions, embedding_version, examples, gloss, position, word_id`: `embedding`, `embedding_dimensions`, `embedding_version`, `examples`, `gloss`, `position` and `word_id` may follow from `embedding_model`.
- `embedding_version → embedding, embedding_dimensions, embedding_model, examples, gloss, position, word_id`: `embedding`, `embedding_dimensions`, `embedding_model`, `examples`, `gloss`, `position` and `word_id` may follow from `embedding_version`.
- `examples → embedding, embedding_dimensions, embedding_model, embedding_version, gloss, position, word_id`: `embedding`, `embedding_dimensions`, `embedding_model`, `embedding_version`, `gloss`, `position` and `word_id` may follow from `examples`.
- `gloss → embedding, embedding_dimensions, embedding_model, embedding_version, examples, position, word_id`: `embedding`, `embedding_dimensions`, `embedding_model`, `embedding_version`, `examples`, `position` and `word_id` may follow from `gloss`.
- `position → embedding, embedding_dimensions, embedding_model, embedding_version, examples, gloss, word_id`: `embedding`, `embedding_dimensions`, `embedding_model`, `embedding_version`, `examples`, `gloss` and `word_id` may follow from `position`.
- `word_id → embedding, embedding_dimensions, embedding_model, embedding_version, examples, gloss, position`: `embedding`, `embedding_dimensions`, `embedding_model`, `embedding_version`, `examples`, `gloss` and `position` may follow from `word_id`.
- `examples` may hold several values in one cell.

## `sempientor.surveys`

Suspected:

- `kind → parameters`: `parameters` may follow from `kind`.
- `parameters` may hold several values in one cell.

## `sempientor.word_morphemes`

Suspected:

- `morpheme_id → in_wiktionary, position, split, word_id`: `in_wiktionary`, `position`, `split` and `word_id` may follow from `morpheme_id`.
- `position → in_wiktionary, morpheme_id, split, word_id`: `in_wiktionary`, `morpheme_id`, `split` and `word_id` may follow from `position`.
- `split → in_wiktionary, morpheme_id, position, word_id`: `in_wiktionary`, `morpheme_id`, `position` and `word_id` may follow from `split`.
- `word_id → in_wiktionary, morpheme_id, position, split`: `in_wiktionary`, `morpheme_id`, `position` and `split` may follow from `word_id`.
- `word_id` may lead to the same row of `sempientor.words` as `morpheme_id` through `word_id` of `sempientor.morphemes`.
- `in_wiktionary` may match `in_wiktionary` of the row of `sempientor.morphemes` that `morpheme_id` leads to.
- `word_id` may match `word_id` of the row of `sempientor.morphemes` that `morpheme_id` leads to.

## `sempientor.words`

Suspected:

- `etymology → etymology_number, hyphenation, language, lemma, part_of_speech`: `etymology_number`, `hyphenation`, `language`, `lemma` and `part_of_speech` may follow from `etymology`.
- `etymology_number → etymology, hyphenation, language, lemma, part_of_speech`: `etymology`, `hyphenation`, `language`, `lemma` and `part_of_speech` may follow from `etymology_number`.
- `hyphenation → etymology, etymology_number, language, lemma, part_of_speech`: `etymology`, `etymology_number`, `language`, `lemma` and `part_of_speech` may follow from `hyphenation`.
- `language → etymology, etymology_number, hyphenation, lemma, part_of_speech`: `etymology`, `etymology_number`, `hyphenation`, `lemma` and `part_of_speech` may follow from `language`.
- `lemma → etymology, etymology_number, hyphenation, language, part_of_speech`: `etymology`, `etymology_number`, `hyphenation`, `language` and `part_of_speech` may follow from `lemma`.
- `part_of_speech → etymology, etymology_number, hyphenation, language, lemma`: `etymology`, `etymology_number`, `hyphenation`, `language` and `lemma` may follow from `part_of_speech`.
- `hyphenation` may hold several values in one cell.
