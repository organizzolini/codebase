# Normalization

Written by the `postgresql-normalization` command, so do not edit it by hand.

It lists where tables repeat facts. A normal form is a ceiling, not a certificate: no violation was found up to it. Counts are rounded to two digits.

## Summary

| Table                                          | Normal form                  | Repeated cells | Findings                   |
| ---------------------------------------------- | ---------------------------- | -------------- | -------------------------- |
| `affirmancy.affirmations`                      | not judged, it holds no rows | not tested     | none                       |
| `affirmancy.angelic_choir_spheres`             | no violation found up to 4NF | none           | none                       |
| `affirmancy.angelic_choirs`                    | no violation found up to 4NF | none           | 1 suspected                |
| `affirmancy.aspect_classes`                    | no violation found up to 4NF | none           | none                       |
| `affirmancy.astrology_aspects`                 | no violation found up to 4NF | none           | none                       |
| `affirmancy.astrology_asteroids`               | no violation found up to 4NF | none           | none                       |
| `affirmancy.astrology_decans`                  | no violation found up to 4NF | none           | none                       |
| `affirmancy.astrology_houses`                  | no violation found up to 4NF | none           | none                       |
| `affirmancy.astrology_nodes`                   | no violation found up to 4NF | none           | none                       |
| `affirmancy.astrology_planets`                 | no violation found up to 4NF | 7 (6%)         | 1 confirmed, 1 almost true |
| `affirmancy.astrology_sign_decans`             | no violation found up to 4NF | none           | 1 suspected                |
| `affirmancy.astrology_signs`                   | no violation found up to 4NF | none           | 1 suspected                |
| `affirmancy.body_regions`                      | no violation found up to 4NF | 12 (9%)        | 1 confirmed                |
| `affirmancy.card_decks`                        | no violation found up to 4NF | none           | none                       |
| `affirmancy.card_ranks`                        | no violation found up to 4NF | none           | 1 suspected                |
| `affirmancy.card_suits`                        | no violation found up to 4NF | none           | none                       |
| `affirmancy.chakras`                           | no violation found up to 4NF | 7 (6%)         | 1 confirmed, 2 suspected   |
| `affirmancy.colors`                            | no violation found up to 4NF | none           | none                       |
| `affirmancy.directions`                        | no violation found up to 4NF | none           | none                       |
| `affirmancy.element_compositions`              | no violation found up to 4NF | none           | 1 suspected                |
| `affirmancy.element_operators`                 | no violation found up to 4NF | none           | none                       |
| `affirmancy.elements`                          | no violation found up to 4NF | none           | none                       |
| `affirmancy.gemstones`                         | no violation found up to 4NF | none           | 1 suspected                |
| `affirmancy.grammar_examples`                  | no violation found up to 4NF | none           | none                       |
| `affirmancy.grammars`                          | no violation found up to 4NF | none           | 2 suspected                |
| `affirmancy.grammatical_aspect_examples`       | no violation found up to 4NF | none           | none                       |
| `affirmancy.grammatical_aspects`               | no violation found up to 4NF | none           | none                       |
| `affirmancy.grammatical_deixis`                | no violation found up to 4NF | none           | none                       |
| `affirmancy.grammatical_deixis_examples`       | no violation found up to 4NF | none           | none                       |
| `affirmancy.grammatical_form_examples`         | no violation found up to 4NF | none           | none                       |
| `affirmancy.grammatical_forms`                 | no violation found up to 4NF | none           | none                       |
| `affirmancy.grammatical_mood_examples`         | no violation found up to 4NF | none           | none                       |
| `affirmancy.grammatical_moods`                 | no violation found up to 4NF | none           | none                       |
| `affirmancy.grammatical_number_examples`       | no violation found up to 4NF | none           | none                       |
| `affirmancy.grammatical_numbers`               | no violation found up to 4NF | none           | none                       |
| `affirmancy.grammatical_person_examples`       | no violation found up to 4NF | none           | none                       |
| `affirmancy.grammatical_persons`               | no violation found up to 4NF | none           | none                       |
| `affirmancy.grammatical_polarities`            | no violation found up to 4NF | none           | none                       |
| `affirmancy.grammatical_polarity_examples`     | no violation found up to 4NF | none           | none                       |
| `affirmancy.grammatical_tense_examples`        | no violation found up to 4NF | none           | none                       |
| `affirmancy.grammatical_tenses`                | no violation found up to 4NF | none           | none                       |
| `affirmancy.grammatical_voice_examples`        | no violation found up to 4NF | none           | none                       |
| `affirmancy.grammatical_voices`                | no violation found up to 4NF | none           | none                       |
| `affirmancy.guidonian_hand_position_syllables` | no violation found up to 4NF | none           | none                       |
| `affirmancy.guidonian_hand_positions`          | no violation found up to 4NF | none           | 2 suspected                |
| `affirmancy.hand_fingers`                      | no violation found up to 4NF | none           | none                       |
| `affirmancy.hand_phalanxes`                    | no violation found up to 1NF | 10 (4%)        | 2 confirmed, 1 suspected   |
| `affirmancy.hand_regions`                      | no violation found up to 4NF | 6 (6%)         | 1 confirmed                |
| `affirmancy.hebrew_letter_classes`             | no violation found up to 4NF | none           | none                       |
| `affirmancy.hebrew_letters`                    | no violation found up to 2NF | 19 (5%)        | 2 confirmed, 5 suspected   |
| `affirmancy.hexachords`                        | no violation found up to 4NF | none           | none                       |
| `affirmancy.kabbalah_worlds`                   | no violation found up to 4NF | none           | none                       |
| `affirmancy.lenormand_cards`                   | no violation found up to 2NF | 170 (20%)      | 8 confirmed                |
| `affirmancy.metals`                            | no violation found up to 4NF | none           | none                       |
| `affirmancy.modalities`                        | no violation found up to 4NF | none           | none                       |
| `affirmancy.numbers`                           | no violation found up to 4NF | none           | none                       |
| `affirmancy.palm_lines`                        | no violation found up to 4NF | none           | none                       |
| `affirmancy.pitches`                           | no violation found up to 2NF | 210 (9%)       | 3 confirmed                |
| `affirmancy.playing_card_suits`                | no violation found up to 4NF | none           | 2 suspected                |
| `affirmancy.polarities`                        | no violation found up to 4NF | none           | none                       |
| `affirmancy.rune_aetts`                        | no violation found up to 4NF | none           | none                       |
| `affirmancy.runes`                             | no violation found up to 4NF | none           | none                       |
| `affirmancy.seasons`                           | no violation found up to 4NF | none           | none                       |
| `affirmancy.sefirahs`                          | no violation found up to 4NF | none           | 3 suspected                |
| `affirmancy.sins`                              | no violation found up to 4NF | 7 (8%)         | 1 confirmed, 1 suspected   |
| `affirmancy.solfeggios`                        | no violation found up to 4NF | none           | none                       |
| `affirmancy.tarot_cards`                       | no violation found up to 2NF | 150 (8%)       | 11 confirmed, 17 suspected |
| `affirmancy.time_of_days`                      | no violation found up to 4NF | none           | none                       |
| `affirmancy.virtues`                           | no violation found up to 4NF | none           | none                       |
| `affirmancy.weekdays`                          | no violation found up to 4NF | 7 (8%)         | 1 confirmed                |

## `affirmancy.angelic_choirs`

Suspected:

- `symbol` may match `symbol` of the row of `affirmancy.angelic_choir_spheres` that `angelic_choir_sphere_id` leads to.

## `affirmancy.astrology_planets`

Confirmed:

- `symbol` matches `symbol` of the row of `affirmancy.metals` that `metal_id` leads to, so it repeats 7 times.

Almost true:

- `rank` matches `rank` of the row of `affirmancy.metals` that `metal_id` leads to, in 57% of the rows. It may keep an earlier value on purpose.

## `affirmancy.astrology_sign_decans`

Suspected:

- `symbol` may match `symbol` of the row of `affirmancy.astrology_decans` that `astrology_decan_id` leads to.

## `affirmancy.astrology_signs`

Suspected:

- `element_id → polarity_id`: `polarity_id` may follow from `element_id`.

## `affirmancy.body_regions`

Confirmed:

- `rank` matches `rank` of the row of `affirmancy.astrology_signs` that `sign_id` leads to, so it repeats 12 times.

## `affirmancy.card_ranks`

Suspected:

- `symbol` may match `symbol` of the row of `affirmancy.sefirahs` that `sefirah_id` leads to.

## `affirmancy.chakras`

Confirmed:

- `rank` matches `rank` of the row of `affirmancy.solfeggios` that `solfeggio_id` leads to, so it repeats 7 times.

Suspected:

- `symbol` may match `symbol` of the row of `affirmancy.colors` that `color_id` leads to.
- `symbol` may match `symbol` of the row of `affirmancy.solfeggios` that `solfeggio_id` leads to.

## `affirmancy.element_compositions`

Suspected:

- `operator_id` may lead to the same row of `affirmancy.element_operators` as `element_id` through `operator_id` of `affirmancy.elements`.

## `affirmancy.gemstones`

Suspected:

- `symbol` may match `symbol` of the row of `affirmancy.colors` that `color_id` leads to.

## `affirmancy.grammars`

Suspected:

- `mood_id, number_id → person_id`: `person_id` may follow from `mood_id` and `number_id`.
- `note` may match `note` of the row of `affirmancy.grammatical_deixis` that `deixis_id` leads to.

## `affirmancy.guidonian_hand_positions`

Suspected:

- `symbol` may match `symbol` of the row of `affirmancy.hand_phalanxes` that `hand_phalanx_id` leads to.
- `symbol` may match `symbol` of the row of `affirmancy.pitches` that `pitch_id` leads to.

## `affirmancy.hand_phalanxes`

Confirmed:

- `finger_id → planet_id`: `planet_id` follows from `finger_id`, so it repeats 10 times.
- `planet_id → finger_id`: `finger_id` follows from `planet_id`. The repeats of `finger_id` are not counted, since those of the opposite finding already are.

Suspected:

- `symbol` may match `symbol` of the row of `affirmancy.hand_fingers` that `finger_id` leads to.

## `affirmancy.hand_regions`

Confirmed:

- `symbol` matches `symbol` of the row of `affirmancy.astrology_planets` that `planet_id` leads to, so it repeats 6 times.

## `affirmancy.hebrew_letters`

Confirmed:

- `class_id → governs`: `governs` follows from `class_id`, so it repeats 19 times.
- `governs → class_id`: `class_id` follows from `governs`. The repeats of `class_id` are not counted, since those of the opposite finding already are.

Suspected:

- `element_id` may lead to the same row of `affirmancy.elements` as `sign_id` through `element_id` of `affirmancy.astrology_signs`.
- `planet_id` may lead to the same row of `affirmancy.astrology_planets` as `sign_id` through `detriment_planet_id` of `affirmancy.astrology_signs`.
- `planet_id` may lead to the same row of `affirmancy.astrology_planets` as `sign_id` through `domicile_planet_id` of `affirmancy.astrology_signs`.
- `planet_id` may lead to the same row of `affirmancy.astrology_planets` as `sign_id` through `exaltation_planet_id` of `affirmancy.astrology_signs`.
- `planet_id` may lead to the same row of `affirmancy.astrology_planets` as `sign_id` through `fall_planet_id` of `affirmancy.astrology_signs`.

## `affirmancy.lenormand_cards`

Confirmed:

- `element_id → playing_card_suit_id`: `playing_card_suit_id` follows from `element_id`, so it repeats 34 times.
- `modality_id, planet_id → sign_id`: `sign_id` follows from `modality_id` and `planet_id`, so it repeats 23 times.
- `playing_card_suit_id → element_id`: `element_id` follows from `playing_card_suit_id`. The repeats of `element_id` are not counted, since those of the opposite finding already are.
- `sign_id → modality_id`: `modality_id` follows from `sign_id`, so it repeats 25 times.
- `element_id` leads to the same row of `affirmancy.elements` as `playing_card_suit_id` through `tarot_suit_id` of `affirmancy.playing_card_suits` and `element_id` of `affirmancy.card_suits`, so it repeats 38 times.
- `modality_id` leads to the same row of `affirmancy.modalities` as `sign_id` through `modality_id` of `affirmancy.astrology_signs`, so it repeats 37 times.
- `planet_id` leads to the same row of `affirmancy.astrology_planets` as `sign_id` through `domicile_planet_id` of `affirmancy.astrology_signs`, so it repeats 34 times.
- `modality_id` matches `modality_id` of the row of `affirmancy.astrology_signs` that `sign_id` leads to, so it repeats 37 times.

## `affirmancy.pitches`

Confirmed:

- `letter, symbol → pitch_class`: `pitch_class` follows from `letter` and `symbol`, so it repeats 48 times.
- `pitch_class → letter, symbol`: `letter` and `symbol` follow from `pitch_class`, so `letter` repeats 120 times and `symbol` repeats 48 times.

## `affirmancy.playing_card_suits`

Suspected:

- `note` may match `note` of the row of `affirmancy.card_suits` that `tarot_suit_id` leads to.
- `symbol` may match `symbol` of the row of `affirmancy.card_suits` that `tarot_suit_id` leads to.

## `affirmancy.sefirahs`

Suspected:

- `symbol` may match `symbol` of the row of `affirmancy.chakras` that `chakra_id` leads to.
- `symbol` may match `symbol` of the row of `affirmancy.colors` that `color_id` leads to.
- `symbol` may match `symbol` of the row of `affirmancy.kabbalah_worlds` that `world_id` leads to.

## `affirmancy.sins`

Confirmed:

- `rank` matches `rank` of the row of `affirmancy.virtues` that `virtue_id` leads to, so it repeats 7 times.

Suspected:

- `symbol` may match `symbol` of the row of `affirmancy.virtues` that `virtue_id` leads to.

## `affirmancy.tarot_cards`

Confirmed:

- `card_rank_id → latin_name`: `latin_name` follows from `card_rank_id`, so it repeats 42 times.
- `latin_name → card_rank_id`: `card_rank_id` follows from `latin_name`. The repeats of `card_rank_id` are not counted, since those of the opposite finding already are.
- `element_id` leads to the same row of `affirmancy.elements` as `astrology_sign_decan_id` through `sign_id` of `affirmancy.astrology_sign_decans` and `element_id` of `affirmancy.astrology_signs`, so it repeats 36 times.
- `element_id` leads to the same row of `affirmancy.elements` as `hebrew_letter_id` through `sign_id` of `affirmancy.hebrew_letters` and `element_id` of `affirmancy.astrology_signs`, so it repeats 12 times.
- `modality_id` leads to the same row of `affirmancy.modalities` as `hebrew_letter_id` through `sign_id` of `affirmancy.hebrew_letters` and `modality_id` of `affirmancy.astrology_signs`, so it repeats 12 times.
- `modality_id` leads to the same row of `affirmancy.modalities` as `sign_id` through `modality_id` of `affirmancy.astrology_signs`, so it repeats 20 times.
- `polarity_id` leads to the same row of `affirmancy.polarities` as `astrology_sign_decan_id` through `sign_id` of `affirmancy.astrology_sign_decans` and `polarity_id` of `affirmancy.astrology_signs`, so it repeats 36 times.
- `polarity_id` leads to the same row of `affirmancy.polarities` as `sign_id` through `polarity_id` of `affirmancy.astrology_signs`, so it repeats 20 times.
- `latin_name` matches `latin_name` of the row of `affirmancy.card_ranks` that `card_rank_id` leads to, so it repeats 56 times.
- `modality_id` matches `modality_id` of the row of `affirmancy.astrology_signs` that `sign_id` leads to, so it repeats 20 times.
- `polarity_id` matches `polarity_id` of the row of `affirmancy.astrology_signs` that `sign_id` leads to, so it repeats 20 times.

Suspected:

- `latin_name → hebrew_letter_id, symbol`: `hebrew_letter_id` and `symbol` may follow from `latin_name`.
- `element_id` may lead to the same row of `affirmancy.elements` as `hebrew_letter_id` through `element_id` of `affirmancy.hebrew_letters`.
- `planet_id` may lead to the same row of `affirmancy.astrology_planets` as `astrology_sign_decan_id` through `planet_id` of `affirmancy.astrology_sign_decans`.
- `planet_id` may lead to the same row of `affirmancy.astrology_planets` as `astrology_sign_decan_id` through `sign_id` of `affirmancy.astrology_sign_decans` and `detriment_planet_id` of `affirmancy.astrology_signs`.
- `planet_id` may lead to the same row of `affirmancy.astrology_planets` as `astrology_sign_decan_id` through `sign_id` of `affirmancy.astrology_sign_decans` and `domicile_planet_id` of `affirmancy.astrology_signs`.
- `planet_id` may lead to the same row of `affirmancy.astrology_planets` as `astrology_sign_decan_id` through `sign_id` of `affirmancy.astrology_sign_decans` and `exaltation_planet_id` of `affirmancy.astrology_signs`.
- `planet_id` may lead to the same row of `affirmancy.astrology_planets` as `astrology_sign_decan_id` through `sign_id` of `affirmancy.astrology_sign_decans` and `fall_planet_id` of `affirmancy.astrology_signs`.
- `planet_id` may lead to the same row of `affirmancy.astrology_planets` as `hebrew_letter_id` through `planet_id` of `affirmancy.hebrew_letters`.
- `planet_id` may lead to the same row of `affirmancy.astrology_planets` as `hebrew_letter_id` through `sign_id` of `affirmancy.hebrew_letters` and `detriment_planet_id` of `affirmancy.astrology_signs`.
- `planet_id` may lead to the same row of `affirmancy.astrology_planets` as `hebrew_letter_id` through `sign_id` of `affirmancy.hebrew_letters` and `domicile_planet_id` of `affirmancy.astrology_signs`.
- `planet_id` may lead to the same row of `affirmancy.astrology_planets` as `hebrew_letter_id` through `sign_id` of `affirmancy.hebrew_letters` and `exaltation_planet_id` of `affirmancy.astrology_signs`.
- `planet_id` may lead to the same row of `affirmancy.astrology_planets` as `hebrew_letter_id` through `sign_id` of `affirmancy.hebrew_letters` and `fall_planet_id` of `affirmancy.astrology_signs`.
- `sign_id` may lead to the same row of `affirmancy.astrology_signs` as `astrology_sign_decan_id` through `sign_id` of `affirmancy.astrology_sign_decans`.
- `sign_id` may lead to the same row of `affirmancy.astrology_signs` as `hebrew_letter_id` through `sign_id` of `affirmancy.hebrew_letters`.
- `symbol` may match `symbol` of the row of `affirmancy.astrology_sign_decans` that `astrology_sign_decan_id` leads to.
- `symbol` may match `symbol` of the row of `affirmancy.card_ranks` that `card_rank_id` leads to.

## `affirmancy.weekdays`

Confirmed:

- `symbol` matches `symbol` of the row of `affirmancy.astrology_planets` that `planet_id` leads to, so it repeats 7 times.

## Not tested

- it holds no rows: `affirmancy.affirmations`
- parts of a key of 3 or more columns, since the key has more than 6 columns: `affirmancy.grammars` (`aspect_id`, `deixis_id`, `form_id`, `mood_id`, `number_id`, `person_id`, `polarity_id`, `tense_id`, `voice_id`)
