# Normalization

Written by the `postgresql-normalization` command, so do not edit it by hand.

It lists where tables repeat facts. A normal form is a ceiling, not a certificate: no violation was found up to it. Counts are rounded to two digits.

What is listed under low confidence rests on free text or on empty strings. It counts toward neither the repeated cells nor the normal form.

## Summary

| Table                                          | Normal form                           | Repeated cells | Findings                 |
| ---------------------------------------------- | ------------------------------------- | -------------- | ------------------------ |
| `affirmancy.pitches`                           | no violation found up to 2NF          | 210 (9%)       | 2 confirmed              |
| `affirmancy.tarot_cards`                       | no violation found up to 2NF          | 150 (8%)       | 4 confirmed, 4 suspected |
| `affirmancy.lenormand_cards`                   | no violation found up to 2NF          | 130 (15%)      | 4 confirmed              |
| `affirmancy.hebrew_letters`                    | no violation found up to 2NF          | 19 (5%)        | 1 confirmed, 2 suspected |
| `affirmancy.hand_phalanxes`                    | no violation found up to 1NF          | 10 (4%)        | 1 confirmed, 1 suspected |
| `affirmancy.astrology_planets`                 | not judged, no dependency was decided | 7 (6%)         | 1 confirmed              |
| `affirmancy.weekdays`                          | not judged, no dependency was decided | 7 (8%)         | 1 confirmed              |
| `affirmancy.hand_regions`                      | not judged, no dependency was decided | 6 (6%)         | 1 confirmed              |
| `affirmancy.angelic_choir_spheres`             | not judged, no dependency was decided | none confirmed | none                     |
| `affirmancy.angelic_choirs`                    | no violation found up to 4NF          | none           | 1 suspected              |
| `affirmancy.aspect_classes`                    | not judged, no dependency was decided | none confirmed | none                     |
| `affirmancy.astrology_aspects`                 | no violation found up to 4NF          | none           | none                     |
| `affirmancy.astrology_asteroids`               | not judged, no dependency was decided | none confirmed | none                     |
| `affirmancy.astrology_decans`                  | not judged, no dependency was decided | none confirmed | none                     |
| `affirmancy.astrology_houses`                  | not judged, no dependency was decided | none confirmed | none                     |
| `affirmancy.astrology_nodes`                   | not judged, no dependency was decided | none confirmed | none                     |
| `affirmancy.astrology_sign_decans`             | no violation found up to 4NF          | none           | 1 suspected              |
| `affirmancy.astrology_signs`                   | no violation found up to 4NF          | none           | none                     |
| `affirmancy.body_regions`                      | not judged, no dependency was decided | none confirmed | none                     |
| `affirmancy.card_decks`                        | not judged, no dependency was decided | none confirmed | none                     |
| `affirmancy.card_ranks`                        | no violation found up to 4NF          | none           | 1 suspected              |
| `affirmancy.card_suits`                        | not judged, no dependency was decided | none confirmed | none                     |
| `affirmancy.chakras`                           | not judged, no dependency was decided | none confirmed | 1 suspected              |
| `affirmancy.colors`                            | not judged, no dependency was decided | none confirmed | none                     |
| `affirmancy.directions`                        | not judged, no dependency was decided | none confirmed | none                     |
| `affirmancy.element_compositions`              | no violation found up to 4NF          | none           | 1 suspected              |
| `affirmancy.element_operators`                 | not judged, no dependency was decided | none confirmed | none                     |
| `affirmancy.elements`                          | not judged, no dependency was decided | none confirmed | none                     |
| `affirmancy.gemstones`                         | no violation found up to 4NF          | none           | 1 suspected              |
| `affirmancy.grammar_examples`                  | no violation found up to 4NF          | none           | none                     |
| `affirmancy.grammars`                          | no violation found up to 4NF          | none           | 1 suspected              |
| `affirmancy.grammatical_aspect_examples`       | no violation found up to 4NF          | none           | none                     |
| `affirmancy.grammatical_aspects`               | no violation found up to 4NF          | none           | none                     |
| `affirmancy.grammatical_deixis`                | no violation found up to 4NF          | none           | none                     |
| `affirmancy.grammatical_deixis_examples`       | no violation found up to 4NF          | none           | none                     |
| `affirmancy.grammatical_form_examples`         | no violation found up to 4NF          | none           | none                     |
| `affirmancy.grammatical_forms`                 | no violation found up to 4NF          | none           | none                     |
| `affirmancy.grammatical_mood_examples`         | no violation found up to 4NF          | none           | none                     |
| `affirmancy.grammatical_moods`                 | no violation found up to 4NF          | none           | none                     |
| `affirmancy.grammatical_number_examples`       | no violation found up to 4NF          | none           | none                     |
| `affirmancy.grammatical_numbers`               | no violation found up to 4NF          | none           | none                     |
| `affirmancy.grammatical_person_examples`       | no violation found up to 4NF          | none           | none                     |
| `affirmancy.grammatical_persons`               | no violation found up to 4NF          | none           | none                     |
| `affirmancy.grammatical_polarities`            | no violation found up to 4NF          | none           | none                     |
| `affirmancy.grammatical_polarity_examples`     | no violation found up to 4NF          | none           | none                     |
| `affirmancy.grammatical_tense_examples`        | no violation found up to 4NF          | none           | none                     |
| `affirmancy.grammatical_tenses`                | no violation found up to 4NF          | none           | none                     |
| `affirmancy.grammatical_voice_examples`        | no violation found up to 4NF          | none           | none                     |
| `affirmancy.grammatical_voices`                | no violation found up to 4NF          | none           | none                     |
| `affirmancy.guidonian_hand_position_syllables` | no violation found up to 4NF          | none           | none                     |
| `affirmancy.guidonian_hand_positions`          | no violation found up to 4NF          | none           | 1 suspected              |
| `affirmancy.hand_fingers`                      | not judged, no dependency was decided | none confirmed | none                     |
| `affirmancy.hebrew_letter_classes`             | not judged, no dependency was decided | none confirmed | none                     |
| `affirmancy.hexachords`                        | not judged, no dependency was decided | none confirmed | none                     |
| `affirmancy.kabbalah_worlds`                   | not judged, no dependency was decided | none confirmed | none                     |
| `affirmancy.metals`                            | not judged, no dependency was decided | none confirmed | none                     |
| `affirmancy.modalities`                        | not judged, no dependency was decided | none confirmed | none                     |
| `affirmancy.numbers`                           | not judged, no dependency was decided | none confirmed | none                     |
| `affirmancy.palm_lines`                        | no violation found up to 4NF          | none           | none                     |
| `affirmancy.playing_card_suits`                | not judged, no dependency was decided | none confirmed | 2 suspected              |
| `affirmancy.polarities`                        | not judged, no dependency was decided | none confirmed | none                     |
| `affirmancy.rune_aetts`                        | not judged, no dependency was decided | none confirmed | none                     |
| `affirmancy.runes`                             | no violation found up to 4NF          | none           | none                     |
| `affirmancy.seasons`                           | not judged, no dependency was decided | none confirmed | none                     |
| `affirmancy.sefirahs`                          | no violation found up to 4NF          | none           | 1 suspected              |
| `affirmancy.sins`                              | not judged, no dependency was decided | none confirmed | 1 suspected              |
| `affirmancy.solfeggios`                        | no violation found up to 4NF          | none           | none                     |
| `affirmancy.time_of_days`                      | not judged, no dependency was decided | none confirmed | none                     |
| `affirmancy.virtues`                           | not judged, no dependency was decided | none confirmed | none                     |
| `affirmancy.affirmations`                      | not judged, it holds no rows          | not tested     | none                     |

## `affirmancy.pitches`

Confirmed:

- `letter` and `symbol` follow from `pitch_class`, so `letter` repeats 120 times and `symbol` repeats 48 times.
- `pitch_class` follows from `letter` and `symbol`, so it repeats 48 times.

## `affirmancy.tarot_cards`

Confirmed:

- `latin_name` follows from `card_rank_id` through `latin_name` of `affirmancy.card_ranks` (and the other way around), so it repeats 56 times.
- `element_id` follows from each of these, so it repeats up to 36 times:
  - `astrology_sign_decan_id` through `sign_id` of `affirmancy.astrology_sign_decans` and `element_id` of `affirmancy.astrology_signs`
  - `hebrew_letter_id` through `sign_id` of `affirmancy.hebrew_letters` and `element_id` of `affirmancy.astrology_signs`
- `polarity_id` follows from each of these, so it repeats up to 36 times:
  - `astrology_sign_decan_id` through `sign_id` of `affirmancy.astrology_sign_decans` and `polarity_id` of `affirmancy.astrology_signs`
  - `sign_id` through `polarity_id` of `affirmancy.astrology_signs`
- `modality_id` follows from each of these, so it repeats up to 20 times:
  - `sign_id` through `modality_id` of `affirmancy.astrology_signs`
  - `hebrew_letter_id` through `sign_id` of `affirmancy.hebrew_letters` and `modality_id` of `affirmancy.astrology_signs`

Suspected:

- `element_id` may follow from `hebrew_letter_id` through `element_id` of `affirmancy.hebrew_letters`.
- `planet_id` may follow from any of these:
  - `astrology_sign_decan_id` through `planet_id` of `affirmancy.astrology_sign_decans`
  - `astrology_sign_decan_id` through `sign_id` of `affirmancy.astrology_sign_decans` and `detriment_planet_id` of `affirmancy.astrology_signs`
  - `astrology_sign_decan_id` through `sign_id` of `affirmancy.astrology_sign_decans` and `domicile_planet_id` of `affirmancy.astrology_signs`
  - `astrology_sign_decan_id` through `sign_id` of `affirmancy.astrology_sign_decans` and `exaltation_planet_id` of `affirmancy.astrology_signs`
  - `astrology_sign_decan_id` through `sign_id` of `affirmancy.astrology_sign_decans` and `fall_planet_id` of `affirmancy.astrology_signs`
  - `hebrew_letter_id` through `planet_id` of `affirmancy.hebrew_letters`
  - `hebrew_letter_id` through `sign_id` of `affirmancy.hebrew_letters` and `detriment_planet_id` of `affirmancy.astrology_signs`
  - `hebrew_letter_id` through `sign_id` of `affirmancy.hebrew_letters` and `domicile_planet_id` of `affirmancy.astrology_signs`
  - `hebrew_letter_id` through `sign_id` of `affirmancy.hebrew_letters` and `exaltation_planet_id` of `affirmancy.astrology_signs`
  - `hebrew_letter_id` through `sign_id` of `affirmancy.hebrew_letters` and `fall_planet_id` of `affirmancy.astrology_signs`
- `sign_id` may follow from any of these:
  - `astrology_sign_decan_id` through `sign_id` of `affirmancy.astrology_sign_decans`
  - `hebrew_letter_id` through `sign_id` of `affirmancy.hebrew_letters`
- `symbol` may follow from any of these:
  - `astrology_sign_decan_id` through `symbol` of `affirmancy.astrology_sign_decans`
  - `card_rank_id` through `symbol` of `affirmancy.card_ranks`

## `affirmancy.lenormand_cards`

Confirmed:

- `element_id` follows from `playing_card_suit_id` through `tarot_suit_id` of `affirmancy.playing_card_suits` and `element_id` of `affirmancy.card_suits` (and the other way around), so it repeats 38 times.
- `modality_id` follows from `sign_id` through `modality_id` of `affirmancy.astrology_signs`, so it repeats 37 times.
- `planet_id` follows from `sign_id` through `domicile_planet_id` of `affirmancy.astrology_signs`, so it repeats 34 times.
- `sign_id` follows from `modality_id` and `planet_id`, so it repeats 23 times.

## `affirmancy.hebrew_letters`

Confirmed:

- `governs` follows from `class_id` (and the other way around), so it repeats 19 times.

Suspected:

- `element_id` may follow from `sign_id` through `element_id` of `affirmancy.astrology_signs`.
- `planet_id` may follow from any of these:
  - `sign_id` through `detriment_planet_id` of `affirmancy.astrology_signs`
  - `sign_id` through `domicile_planet_id` of `affirmancy.astrology_signs`
  - `sign_id` through `exaltation_planet_id` of `affirmancy.astrology_signs`
  - `sign_id` through `fall_planet_id` of `affirmancy.astrology_signs`

## `affirmancy.hand_phalanxes`

Confirmed:

- `planet_id` follows from `finger_id` (and the other way around), so it repeats 10 times.

Suspected:

- `symbol` may follow from `finger_id` through `symbol` of `affirmancy.hand_fingers`.

## `affirmancy.astrology_planets`

Confirmed:

- `symbol` follows from `metal_id` through `symbol` of `affirmancy.metals`, so it repeats 7 times.

## `affirmancy.weekdays`

Confirmed:

- `symbol` follows from `planet_id` through `symbol` of `affirmancy.astrology_planets`, so it repeats 7 times.

## `affirmancy.hand_regions`

Confirmed:

- `symbol` follows from `planet_id` through `symbol` of `affirmancy.astrology_planets`, so it repeats 6 times.

## `affirmancy.angelic_choirs`

Suspected:

- `symbol` may follow from `angelic_choir_sphere_id` through `symbol` of `affirmancy.angelic_choir_spheres`.

## `affirmancy.astrology_sign_decans`

Suspected:

- `symbol` may follow from `astrology_decan_id` through `symbol` of `affirmancy.astrology_decans`.

## `affirmancy.card_ranks`

Suspected:

- `symbol` may follow from `sefirah_id` through `symbol` of `affirmancy.sefirahs`.

## `affirmancy.chakras`

Suspected:

- `symbol` may follow from any of these:
  - `color_id` through `symbol` of `affirmancy.colors`
  - `solfeggio_id` through `symbol` of `affirmancy.solfeggios`

## `affirmancy.element_compositions`

Suspected:

- `operator_id` may follow from `element_id` through `operator_id` of `affirmancy.elements`.

## `affirmancy.gemstones`

Suspected:

- `symbol` may follow from `color_id` through `symbol` of `affirmancy.colors`.

## `affirmancy.grammars`

Suspected:

- `note` may follow from `deixis_id` through `note` of `affirmancy.grammatical_deixis`.

## `affirmancy.guidonian_hand_positions`

Suspected:

- `symbol` may follow from any of these:
  - `hand_phalanx_id` through `symbol` of `affirmancy.hand_phalanxes`
  - `pitch_id` through `symbol` of `affirmancy.pitches`

## `affirmancy.playing_card_suits`

Suspected:

- `note` may follow from `tarot_suit_id` through `note` of `affirmancy.card_suits`.
- `symbol` may follow from `tarot_suit_id` through `symbol` of `affirmancy.card_suits`.

## `affirmancy.sefirahs`

Suspected:

- `symbol` may follow from any of these:
  - `chakra_id` through `symbol` of `affirmancy.chakras`
  - `color_id` through `symbol` of `affirmancy.colors`
  - `world_id` through `symbol` of `affirmancy.kabbalah_worlds`

## `affirmancy.sins`

Suspected:

- `symbol` may follow from `virtue_id` through `symbol` of `affirmancy.virtues`.

## Not tested

- it holds no rows: `affirmancy.affirmations`
- parts of a key of 3 or more columns, since the key has more than 6 columns: `affirmancy.grammars` (`aspect_id`, `deixis_id`, `form_id`, `mood_id`, `number_id`, `person_id`, `polarity_id`, `tense_id`, `voice_id`)
