import type { SurveyState } from "./render-summaries.types";

// 🔐 Private Constants

// 🔑 Public Constants

/** The file that lists every survey summary. */
export const INDEX_FILE = "index.md";

/** The note under each title: it is generated, not hand-edited. */
export const SUMMARY_NOTE =
  "Generated from the recorded survey by the render-summaries command. Do not edit it by hand; run it again after the survey or its readings change.";

/** Where the summaries' source and license are recorded. */
export const SUMMARY_LICENSE_LINE =
  "Source and license: see [LICENSE.md](../LICENSE.md).";

/** What the index says when no survey is recorded. */
export const EMPTY_INDEX_LINE = "No surveys have been recorded yet.";

/** Base 36 digits of the parameter hash that name a file. */
export const SLUG_LENGTH = 13;

/** The most characters of parameters an index line shows. */
export const INDEX_PARAMETERS_LIMIT = 120;

/** What the summary says when a survey composed no readings. */
export const EMPTY_READINGS_LINE =
  "Found no readings: the survey composed none.";

// One row per survey, with the counts of its readings by flag, judgment and decision.
/** Each survey with its reading counts by flag, judgment and review decision. */
export const SURVEY_COUNTS_SQL = `
  select s.kind::text as kind, s.parameters,
         count(r.id)::int as generated,
         count(r.id) filter (where r.breaks_spelling)::int as "breaksSpelling",
         count(r.id) filter (where r.word_id is not null)::int as "existingWord",
         count(r.id) filter (where r.new_sense)::int as "newSense",
         count(r.id) filter (where r.part_of_speech_matches)::int as "partOfSpeechMatches",
         count(r.id) filter (where r.meaning_verdict is not null)::int as judged,
         count(r.id) filter (where r.review_decision = 'approved')::int as approved,
         count(r.id) filter (where r.review_decision = 'rejected')::int as rejected,
         count(r.id) filter (where r.review_decision is null)::int as "awaitingReview",
         count(r.id) filter (where r.review_decision = 'approved' and r.definition is null)::int as "awaitingDefinition",
         count(r.id) filter (where r.review_decision = 'approved' and r.definition is not null)::int as coinages
    from surveys s
    left join coinage_readings r on r.survey_id = s.id
   group by s.id`;

/** One line per state, for each summary and the index. */
export const STATE_LINES: Readonly<Record<SurveyState, string>> = {
  empty: "Found no readings.",
  judged: "Judged: every reading has a meaning judgment.",
  partial: "Partly judged: some readings await a meaning judgment.",
  untried: "Not judged: no reading has a meaning judgment.",
};
