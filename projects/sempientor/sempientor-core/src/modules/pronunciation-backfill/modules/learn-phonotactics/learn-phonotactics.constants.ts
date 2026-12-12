import { z } from "zod";

import { syllableSlot } from "@codebase/sempientor-db";

// 🔐 Private Constants

// 🔑 Public Constants

/** Stands before a syllable's first segment in a biphone. */
export const SYLLABLE_START = "^";

/** Stands after a syllable's last segment in a biphone. */
export const SYLLABLE_END = "$";

/** Transcriptions read per page, so a large lexicon is never held whole. */
export const PAGE_SIZE = 10_000;

/** What a learning run is told; each field defaults. */
export const learnPhonotacticsInputSchema = z.strictObject({
  pageSize: z.number().int().min(1).default(PAGE_SIZE),
});

/** Stress marks and syllable dots, which split a transcription into syllables. */
export const SYLLABLE_BREAKS = /[ˈˌ.]+/u;

/** A transcription holds letters and combining marks, nothing optional, partial or spaced. */
export const TRANSCRIPTION_CHARACTERS = /^[\p{L}\p{M}.]+$/u;

/** Non-syllabic and tie-bar marks, dropped so a glide or affricate reads plain. */
export const DROPPED_MARKS = /[\u032F\u0361]/gu;

/** The syllabic marks, which make a consonant a nucleus. */
export const SYLLABIC_MARKS = /[\u0329\u030D]/u;

/** The IPA vowel letters, which carry a syllable's nucleus. */
export const VOWELS: ReadonlySet<string> = new Set(
  "a ɑ ɒ æ ɐ ɔ ə ɘ ɚ ɛ ɜ ɝ ɞ e ɤ ø ɵ œ ɶ i ɨ ɪ ɯ o ɷ u ʉ ʊ ʌ y ʏ".split(" "),
);

/** Separates the parts of a count's key; no segment contains it. */
export const KEY_SEPARATOR = "\t";

/** The syllable slots, in the order rows are written. */
export const SLOTS = Object.values(syllableSlot);

/** The stop that, before the key, joins it into one affricate segment. */
export const AFFRICATES: Readonly<Record<string, string>> = {
  ʃ: "t",
  ʒ: "d",
};

/** The language whose word rows the statistics are learned from. */
export const LEARN_LANGUAGE = "en";

// $1 is the language, $2 the last transcription of the previous page, $3 the page size.
// Each distinct lemma counts once per transcription, ignoring case and part of speech.
/** One page of distinct phonemic transcriptions with how many words carry each. */
export const TRANSCRIPTIONS_SQL = `
  select p.ipa, count(distinct lower(w.lemma))::int as words
    from pronunciations p
    join words w on w.id = p.word_id
   where w.language = $1 and p.ipa > $2 and p.ipa like '/%/'
   group by p.ipa
   order by p.ipa
   limit $3`;

// $1 to $5 are the slots, indexes, segments, counts and probabilities of every row.
/** Writes segment rows, touching only those whose numbers changed, and counts them. */
export const SEGMENTS_UPSERT_SQL = `
  with changed as (
    insert into phonotactic_segments
           (slot, slot_index, segment, occurrences, probability)
    select * from unnest(
           $1::syllable_slot[], $2::smallint[], $3::text[], $4::bigint[],
           $5::float8[])
    on conflict on constraint phonotactic_segments_slot_index_segment
    do update set occurrences = excluded.occurrences,
                  probability = excluded.probability, updated_at = now()
     where (phonotactic_segments.occurrences, phonotactic_segments.probability)
           is distinct from (excluded.occurrences, excluded.probability)
    returning 1)
  select count(*)::int as count from changed`;

// $1 to $3 are the slots, indexes and segments the run learned.
/** Removes segment rows the corpus no longer supports, and counts them. */
export const SEGMENTS_DELETE_SQL = `
  with changed as (
    delete from phonotactic_segments s
     where not exists (
           select 1
             from unnest($1::syllable_slot[], $2::smallint[], $3::text[])
                  as k (slot, slot_index, segment)
            where k.slot = s.slot and k.slot_index = s.slot_index
              and k.segment = s.segment)
    returning 1)
  select count(*)::int as count from changed`;

// $1 to $4 are the preceding segments, following ones, counts and probabilities.
/** Writes biphone rows, touching only those whose numbers changed, and counts them. */
export const BIPHONES_UPSERT_SQL = `
  with changed as (
    insert into phonotactic_biphones
           (preceding, following, occurrences, probability)
    select * from unnest($1::text[], $2::text[], $3::bigint[], $4::float8[])
    on conflict on constraint phonotactic_biphones_preceding_following
    do update set occurrences = excluded.occurrences,
                  probability = excluded.probability, updated_at = now()
     where (phonotactic_biphones.occurrences, phonotactic_biphones.probability)
           is distinct from (excluded.occurrences, excluded.probability)
    returning 1)
  select count(*)::int as count from changed`;

// $1 and $2 are the preceding and following segments the run learned.
/** Removes biphone rows the corpus no longer supports, and counts them. */
export const BIPHONES_DELETE_SQL = `
  with changed as (
    delete from phonotactic_biphones b
     where not exists (
           select 1
             from unnest($1::text[], $2::text[]) as k (preceding, following)
            where k.preceding = b.preceding and k.following = b.following)
    returning 1)
  select count(*)::int as count from changed`;
