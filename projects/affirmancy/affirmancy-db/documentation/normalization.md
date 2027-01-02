# Normalization

Written by the `postgresql-normalization-measure` command, so do not edit it by hand.

It lists where tables repeat facts. A normal form is a ceiling, not a certificate: no violation was found up to it. Counts are rounded to two digits, and an estimated one comes from a sample of the rows.

A fully denormalized fact holds in every row tested, or the database keeps it so. A partially denormalized one fails in a few rows, and a score of 1.00 would be always. A possibly denormalized one is a guess from the schema that no rows have settled. A doubtfully denormalized one follows from free text, and counts toward neither the repeated cells nor the normal form.

## Summary

| Table                                          | Normal form                                 | Repeated cells | Denormalized facts  |
| ---------------------------------------------- | ------------------------------------------- | -------------- | ------------------- |
| `affirmancy.pitches`                           | no violation found up to Second Normal Form | 210 (9%)       | 3 fully             |
| `affirmancy.tarot_cards`                       | no violation found up to Second Normal Form | 150 (8%)       | 4 fully, 4 possibly |
| `affirmancy.lenormand_cards`                   | no violation found up to Second Normal Form | 130 (15%)      | 4 fully             |
| `affirmancy.hebrew_letters`                    | no violation found up to Second Normal Form | 19 (5%)        | 1 fully, 2 possibly |
| `affirmancy.hand_phalanxes`                    | no violation found up to First Normal Form  | 10 (4%)        | 1 fully, 1 possibly |
| `affirmancy.astrology_planets`                 | not judged, no dependency was decided       | 7 (6%)         | 1 fully             |
| `affirmancy.weekdays`                          | not judged, no dependency was decided       | 7 (8%)         | 1 fully             |
| `affirmancy.hand_regions`                      | not judged, no dependency was decided       | 6 (6%)         | 1 fully             |
| `affirmancy.angelic_choir_spheres`             | not judged, no dependency was decided       | none confirmed | none                |
| `affirmancy.angelic_choirs`                    | no violation found up to Fifth Normal Form  | none           | 1 possibly          |
| `affirmancy.aspect_classes`                    | not judged, no dependency was decided       | none confirmed | none                |
| `affirmancy.astrology_aspects`                 | no violation found up to Fifth Normal Form  | none           | none                |
| `affirmancy.astrology_asteroids`               | not judged, no dependency was decided       | none confirmed | none                |
| `affirmancy.astrology_decans`                  | not judged, no dependency was decided       | none confirmed | none                |
| `affirmancy.astrology_houses`                  | not judged, no dependency was decided       | none confirmed | none                |
| `affirmancy.astrology_nodes`                   | not judged, no dependency was decided       | none confirmed | none                |
| `affirmancy.astrology_sign_decans`             | no violation found up to Fourth Normal Form | none           | 1 possibly          |
| `affirmancy.astrology_signs`                   | no violation found up to Fifth Normal Form  | none           | none                |
| `affirmancy.body_regions`                      | not judged, no dependency was decided       | none confirmed | none                |
| `affirmancy.card_decks`                        | not judged, no dependency was decided       | none confirmed | none                |
| `affirmancy.card_ranks`                        | no violation found up to Fifth Normal Form  | none           | 1 possibly          |
| `affirmancy.card_suits`                        | not judged, no dependency was decided       | none confirmed | none                |
| `affirmancy.chakras`                           | not judged, no dependency was decided       | none confirmed | 1 possibly          |
| `affirmancy.colors`                            | not judged, no dependency was decided       | none confirmed | none                |
| `affirmancy.directions`                        | not judged, no dependency was decided       | none confirmed | none                |
| `affirmancy.element_compositions`              | no violation found up to Fifth Normal Form  | none           | 1 possibly          |
| `affirmancy.element_operators`                 | not judged, no dependency was decided       | none confirmed | none                |
| `affirmancy.elements`                          | not judged, no dependency was decided       | none confirmed | none                |
| `affirmancy.gemstones`                         | no violation found up to Fifth Normal Form  | none           | 1 possibly          |
| `affirmancy.grammar_examples`                  | no violation found up to Fourth Normal Form | none           | none                |
| `affirmancy.grammars`                          | no violation found up to Fourth Normal Form | none           | 1 possibly          |
| `affirmancy.grammatical_aspect_examples`       | no violation found up to Fourth Normal Form | none           | none                |
| `affirmancy.grammatical_aspects`               | no violation found up to Fifth Normal Form  | none           | none                |
| `affirmancy.grammatical_deixis`                | no violation found up to Fifth Normal Form  | none           | none                |
| `affirmancy.grammatical_deixis_examples`       | no violation found up to Fourth Normal Form | none           | none                |
| `affirmancy.grammatical_form_examples`         | no violation found up to Fourth Normal Form | none           | none                |
| `affirmancy.grammatical_forms`                 | no violation found up to Fifth Normal Form  | none           | none                |
| `affirmancy.grammatical_mood_examples`         | no violation found up to Fourth Normal Form | none           | none                |
| `affirmancy.grammatical_moods`                 | no violation found up to Fifth Normal Form  | none           | none                |
| `affirmancy.grammatical_number_examples`       | no violation found up to Fourth Normal Form | none           | none                |
| `affirmancy.grammatical_numbers`               | no violation found up to Fifth Normal Form  | none           | none                |
| `affirmancy.grammatical_person_examples`       | no violation found up to Fourth Normal Form | none           | none                |
| `affirmancy.grammatical_persons`               | no violation found up to Fifth Normal Form  | none           | none                |
| `affirmancy.grammatical_polarities`            | no violation found up to Fifth Normal Form  | none           | none                |
| `affirmancy.grammatical_polarity_examples`     | no violation found up to Fourth Normal Form | none           | none                |
| `affirmancy.grammatical_tense_examples`        | no violation found up to Fourth Normal Form | none           | none                |
| `affirmancy.grammatical_tenses`                | no violation found up to Fifth Normal Form  | none           | none                |
| `affirmancy.grammatical_voice_examples`        | no violation found up to Fourth Normal Form | none           | none                |
| `affirmancy.grammatical_voices`                | no violation found up to Fifth Normal Form  | none           | none                |
| `affirmancy.guidonian_hand_position_syllables` | no violation found up to Fifth Normal Form  | none           | none                |
| `affirmancy.guidonian_hand_positions`          | no violation found up to Fifth Normal Form  | none           | 1 possibly          |
| `affirmancy.hand_fingers`                      | not judged, no dependency was decided       | none confirmed | none                |
| `affirmancy.hebrew_letter_classes`             | not judged, no dependency was decided       | none confirmed | none                |
| `affirmancy.hexachords`                        | not judged, no dependency was decided       | none confirmed | none                |
| `affirmancy.kabbalah_worlds`                   | not judged, no dependency was decided       | none confirmed | none                |
| `affirmancy.metals`                            | not judged, no dependency was decided       | none confirmed | none                |
| `affirmancy.modalities`                        | not judged, no dependency was decided       | none confirmed | none                |
| `affirmancy.numbers`                           | not judged, no dependency was decided       | none confirmed | none                |
| `affirmancy.palm_lines`                        | no violation found up to Fifth Normal Form  | none           | none                |
| `affirmancy.playing_card_suits`                | not judged, no dependency was decided       | none confirmed | 2 possibly          |
| `affirmancy.polarities`                        | not judged, no dependency was decided       | none confirmed | none                |
| `affirmancy.rune_aetts`                        | not judged, no dependency was decided       | none confirmed | none                |
| `affirmancy.runes`                             | no violation found up to Fifth Normal Form  | none           | none                |
| `affirmancy.seasons`                           | not judged, no dependency was decided       | none confirmed | none                |
| `affirmancy.sefirahs`                          | no violation found up to Fifth Normal Form  | none           | 1 possibly          |
| `affirmancy.sins`                              | not judged, no dependency was decided       | none confirmed | 1 possibly          |
| `affirmancy.solfeggios`                        | no violation found up to Fifth Normal Form  | none           | none                |
| `affirmancy.time_of_days`                      | not judged, no dependency was decided       | none confirmed | none                |
| `affirmancy.virtues`                           | not judged, no dependency was decided       | none confirmed | none                |
| `affirmancy.affirmations`                      | not judged, it holds no rows                | not tested     | none                |

## `affirmancy.pitches`

Fully denormalized:

| Repeated fact                                    | How much  |
| ------------------------------------------------ | --------- |
| `letter` follows from `pitch_class`              | 120 times |
| `pitch_class` follows from `letter` and `symbol` | 48 times  |
| `symbol` follows from `pitch_class`              | 48 times  |

## `affirmancy.tarot_cards`

Fully denormalized:

| Repeated fact                                                                                                                                                                                                                                                                               | How much       |
| ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------- |
| `latin_name` follows from `card_rank_id` through `latin_name` of `affirmancy.card_ranks` (and the other way around)                                                                                                                                                                         | 56 times       |
| `element_id` follows from each of: `astrology_sign_decan_id` through `sign_id` of `affirmancy.astrology_sign_decans` and `element_id` of `affirmancy.astrology_signs`; `hebrew_letter_id` through `sign_id` of `affirmancy.hebrew_letters` and `element_id` of `affirmancy.astrology_signs` | up to 36 times |
| `polarity_id` follows from each of: `astrology_sign_decan_id` through `sign_id` of `affirmancy.astrology_sign_decans` and `polarity_id` of `affirmancy.astrology_signs`; `sign_id` through `polarity_id` of `affirmancy.astrology_signs`                                                    | up to 36 times |
| `modality_id` follows from each of: `hebrew_letter_id` through `sign_id` of `affirmancy.hebrew_letters` and `modality_id` of `affirmancy.astrology_signs`; `sign_id` through `modality_id` of `affirmancy.astrology_signs`                                                                  | up to 20 times |

Possibly denormalized:

| Repeated fact                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                        | How much    |
| ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------- |
| `element_id` may follow from `hebrew_letter_id` through `element_id` of `affirmancy.hebrew_letters`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                  | not counted |
| `planet_id` may follow from any of: `astrology_sign_decan_id` through `planet_id` of `affirmancy.astrology_sign_decans`; `astrology_sign_decan_id` through `sign_id` of `affirmancy.astrology_sign_decans` and `detriment_planet_id` of `affirmancy.astrology_signs`; `astrology_sign_decan_id` through `sign_id` of `affirmancy.astrology_sign_decans` and `domicile_planet_id` of `affirmancy.astrology_signs`; `astrology_sign_decan_id` through `sign_id` of `affirmancy.astrology_sign_decans` and `exaltation_planet_id` of `affirmancy.astrology_signs`; `astrology_sign_decan_id` through `sign_id` of `affirmancy.astrology_sign_decans` and `fall_planet_id` of `affirmancy.astrology_signs`; `hebrew_letter_id` through `planet_id` of `affirmancy.hebrew_letters`; `hebrew_letter_id` through `sign_id` of `affirmancy.hebrew_letters` and `detriment_planet_id` of `affirmancy.astrology_signs`; `hebrew_letter_id` through `sign_id` of `affirmancy.hebrew_letters` and `domicile_planet_id` of `affirmancy.astrology_signs`; `hebrew_letter_id` through `sign_id` of `affirmancy.hebrew_letters` and `exaltation_planet_id` of `affirmancy.astrology_signs`; `hebrew_letter_id` through `sign_id` of `affirmancy.hebrew_letters` and `fall_planet_id` of `affirmancy.astrology_signs` | not counted |
| `sign_id` may follow from any of: `astrology_sign_decan_id` through `sign_id` of `affirmancy.astrology_sign_decans`; `hebrew_letter_id` through `sign_id` of `affirmancy.hebrew_letters`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             | not counted |
| `symbol` may follow from any of: `astrology_sign_decan_id` through `symbol` of `affirmancy.astrology_sign_decans`; `card_rank_id` through `symbol` of `affirmancy.card_ranks`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                        | not counted |

## `affirmancy.lenormand_cards`

Fully denormalized:

| Repeated fact                                                                                                                                                                      | How much |
| ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------- |
| `element_id` follows from `playing_card_suit_id` through `tarot_suit_id` of `affirmancy.playing_card_suits` and `element_id` of `affirmancy.card_suits` (and the other way around) | 38 times |
| `modality_id` follows from `sign_id` through `modality_id` of `affirmancy.astrology_signs`                                                                                         | 37 times |
| `planet_id` follows from `sign_id` through `domicile_planet_id` of `affirmancy.astrology_signs`                                                                                    | 34 times |
| `sign_id` follows from `modality_id` and `planet_id`                                                                                                                               | 23 times |

## `affirmancy.hebrew_letters`

Fully denormalized:

| Repeated fact                                                | How much |
| ------------------------------------------------------------ | -------- |
| `class_id` follows from `governs` (and the other way around) | 19 times |

Possibly denormalized:

| Repeated fact                                                                                                                                                                                                                                                                                                                     | How much    |
| --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------- |
| `element_id` may follow from `sign_id` through `element_id` of `affirmancy.astrology_signs`                                                                                                                                                                                                                                       | not counted |
| `planet_id` may follow from any of: `sign_id` through `detriment_planet_id` of `affirmancy.astrology_signs`; `sign_id` through `domicile_planet_id` of `affirmancy.astrology_signs`; `sign_id` through `exaltation_planet_id` of `affirmancy.astrology_signs`; `sign_id` through `fall_planet_id` of `affirmancy.astrology_signs` | not counted |

## `affirmancy.hand_phalanxes`

Fully denormalized:

| Repeated fact                                                   | How much |
| --------------------------------------------------------------- | -------- |
| `finger_id` follows from `planet_id` (and the other way around) | 10 times |

Possibly denormalized:

| Repeated fact                                                                      | How much    |
| ---------------------------------------------------------------------------------- | ----------- |
| `symbol` may follow from `finger_id` through `symbol` of `affirmancy.hand_fingers` | not counted |

## `affirmancy.astrology_planets`

Fully denormalized:

| Repeated fact                                                            | How much |
| ------------------------------------------------------------------------ | -------- |
| `symbol` follows from `metal_id` through `symbol` of `affirmancy.metals` | 7 times  |

## `affirmancy.weekdays`

Fully denormalized:

| Repeated fact                                                                        | How much |
| ------------------------------------------------------------------------------------ | -------- |
| `symbol` follows from `planet_id` through `symbol` of `affirmancy.astrology_planets` | 7 times  |

## `affirmancy.hand_regions`

Fully denormalized:

| Repeated fact                                                                        | How much |
| ------------------------------------------------------------------------------------ | -------- |
| `symbol` follows from `planet_id` through `symbol` of `affirmancy.astrology_planets` | 6 times  |

## `affirmancy.angelic_choirs`

Possibly denormalized:

| Repeated fact                                                                                             | How much    |
| --------------------------------------------------------------------------------------------------------- | ----------- |
| `symbol` may follow from `angelic_choir_sphere_id` through `symbol` of `affirmancy.angelic_choir_spheres` | not counted |

## `affirmancy.astrology_sign_decans`

Possibly denormalized:

| Repeated fact                                                                                   | How much    |
| ----------------------------------------------------------------------------------------------- | ----------- |
| `symbol` may follow from `astrology_decan_id` through `symbol` of `affirmancy.astrology_decans` | not counted |

## `affirmancy.card_ranks`

Possibly denormalized:

| Repeated fact                                                                   | How much    |
| ------------------------------------------------------------------------------- | ----------- |
| `symbol` may follow from `sefirah_id` through `symbol` of `affirmancy.sefirahs` | not counted |

## `affirmancy.chakras`

Possibly denormalized:

| Repeated fact                                                                                                                                   | How much    |
| ----------------------------------------------------------------------------------------------------------------------------------------------- | ----------- |
| `symbol` may follow from any of: `color_id` through `symbol` of `affirmancy.colors`; `solfeggio_id` through `symbol` of `affirmancy.solfeggios` | not counted |

## `affirmancy.element_compositions`

Possibly denormalized:

| Repeated fact                                                                             | How much    |
| ----------------------------------------------------------------------------------------- | ----------- |
| `operator_id` may follow from `element_id` through `operator_id` of `affirmancy.elements` | not counted |

## `affirmancy.gemstones`

Possibly denormalized:

| Repeated fact                                                               | How much    |
| --------------------------------------------------------------------------- | ----------- |
| `symbol` may follow from `color_id` through `symbol` of `affirmancy.colors` | not counted |

## `affirmancy.grammars`

Possibly denormalized:

| Repeated fact                                                                        | How much    |
| ------------------------------------------------------------------------------------ | ----------- |
| `note` may follow from `deixis_id` through `note` of `affirmancy.grammatical_deixis` | not counted |

## `affirmancy.guidonian_hand_positions`

Possibly denormalized:

| Repeated fact                                                                                                                                           | How much    |
| ------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------- |
| `symbol` may follow from any of: `hand_phalanx_id` through `symbol` of `affirmancy.hand_phalanxes`; `pitch_id` through `symbol` of `affirmancy.pitches` | not counted |

## `affirmancy.playing_card_suits`

Possibly denormalized:

| Repeated fact                                                                        | How much    |
| ------------------------------------------------------------------------------------ | ----------- |
| `note` may follow from `tarot_suit_id` through `note` of `affirmancy.card_suits`     | not counted |
| `symbol` may follow from `tarot_suit_id` through `symbol` of `affirmancy.card_suits` | not counted |

## `affirmancy.sefirahs`

Possibly denormalized:

| Repeated fact                                                                                                                                                                                          | How much    |
| ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ----------- |
| `symbol` may follow from any of: `chakra_id` through `symbol` of `affirmancy.chakras`; `color_id` through `symbol` of `affirmancy.colors`; `world_id` through `symbol` of `affirmancy.kabbalah_worlds` | not counted |

## `affirmancy.sins`

Possibly denormalized:

| Repeated fact                                                                 | How much    |
| ----------------------------------------------------------------------------- | ----------- |
| `symbol` may follow from `virtue_id` through `symbol` of `affirmancy.virtues` | not counted |

## Not tested

- it holds no rows: `affirmancy.affirmations`
- parts of a key of 3 or more columns, since the key has more than 6 columns: `affirmancy.grammars` (`aspect_id`, `deixis_id`, `form_id`, `mood_id`, `number_id`, `person_id`, `polarity_id`, `tense_id`, `voice_id`)
