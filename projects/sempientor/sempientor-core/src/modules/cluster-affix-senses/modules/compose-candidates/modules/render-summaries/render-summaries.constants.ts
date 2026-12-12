import type { SurveyState } from "./render-summaries.types";

// 🔐 Private Constants

// 🔑 Public Constants

/** The file that lists every survey summary. */
export const INDEX_FILE = "index.md";

/** The note under each title: it is generated, not hand-edited. */
export const SUMMARY_NOTE =
  "Generated from the recorded survey by the render-summaries command. Do not edit it by hand; run it again after the survey or its assays change.";

/** Where the summaries' source and license are recorded. */
export const SUMMARY_LICENSE_LINE =
  "Source and license: see [LICENSE.md](../LICENSE.md).";

/** What the index says when no survey is recorded. */
export const EMPTY_INDEX_LINE = "No surveys have been recorded yet.";

/** Base 36 digits of the parameter hash that name a file. */
export const SLUG_LENGTH = 13;

/** The most characters of parameters an index line shows. */
export const INDEX_PARAMETERS_LIMIT = 120;

/** What the meaning line says while form or attestation is unfinished. */
export const WAITING_LINE = "Waiting on form blocking and attestation.";

/** Why a phonotactic survey has no assay outcomes. */
export const PHONOTACTIC_ASSAYS_LINE =
  "Assays do not apply: a phonotactic survey lists sound sequences, and the form, attestation and meaning assays judge spellings.";

/** Why a semantic survey has no assay outcomes. */
export const SEMANTIC_ASSAYS_LINE =
  "Assays do not apply: a semantic survey lists empty cells of a reduced space of meanings, which have no spelling for the form, attestation and meaning assays to judge.";

// Meaning counts only candidates both earlier assays passed, as the pending query does; its verdict is the newest of any model, as the export reads it.
/** Each survey with its candidate counts, assay verdict counts and review counts. */
export const SURVEY_COUNTS_SQL = `
  with judged as (
    select c.survey_id, c.form_verdict, c.attestation_verdict,
           exists (select 1 from occupancies o where o.candidate_id = c.id) as occupied,
           v.verdict::text as meaning,
           coalesce(d.decision::text, case when k.id is not null then 'approved' end) as decision,
           k.id is not null as coined
      from candidates c
      left join review_decisions d on d.candidate_id = c.id
      left join coinages k on k.candidate_id = c.id
      left join lateral (
        select m.verdict from model_verdicts m
         where m.candidate_id = c.id and m.assay = 'meaning'
         order by m.created_at desc, m.id desc
         limit 1) v on true)
  select s.kind::text as kind, s.parameters,
         (select sc.cell -> 'grid'
            from semantic_cells sc
            join candidates g on g.id = sc.candidate_id
           where g.survey_id = s.id
           order by sc.created_at desc, sc.id desc
           limit 1) as grid,
         count(j.survey_id)::int as generated,
         count(*) filter (where j.occupied)::int as occupied,
         count(*) filter (where j.form_verdict = 'passed')::int as "formPassed",
         count(*) filter (where j.form_verdict = 'failed')::int as "formFailed",
         count(*) filter (where j.attestation_verdict = 'passed')::int as "attestationPassed",
         count(*) filter (where j.attestation_verdict = 'failed')::int as "attestationFailed",
         count(*) filter (where j.form_verdict = 'passed' and j.attestation_verdict = 'passed')::int as eligible,
         count(*) filter (where j.form_verdict = 'passed' and j.attestation_verdict = 'passed' and j.meaning = 'passed')::int as "meaningPassed",
         count(*) filter (where j.form_verdict = 'passed' and j.attestation_verdict = 'passed' and j.meaning = 'failed')::int as "meaningFailed",
         count(*) filter (where j.form_verdict = 'passed' and j.attestation_verdict = 'passed' and j.meaning = 'passed' and j.decision is null)::int as "awaitingReview",
         count(*) filter (where j.decision = 'approved')::int as approved,
         count(*) filter (where j.decision = 'rejected')::int as rejected,
         count(*) filter (where j.coined)::int as coinages
    from surveys s
    left join judged j on j.survey_id = s.id
   group by s.id`;

/** One line per state, for each summary and the index. */
export const STATE_LINES: Readonly<Record<SurveyState, string>> = {
  assayed: "Assayed: every assay has judged every candidate it could.",
  empty: "Found no candidates.",
  inapplicable: "Assays do not apply.",
  partial: "Partly assayed: some candidates still await an assay.",
  untried: "Not assayed: no assay has run on any candidate.",
};
