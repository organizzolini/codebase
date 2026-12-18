// 🔐 Private Constants

// 🔑 Public Constants

/** The kinds of morpheme that attach to a base. */
export const AFFIX_KINDS = ["prefix", "suffix"] as const;

/** Parts of speech that name an affix, never a base. */
export const AFFIX_PARTS_OF_SPEECH: readonly string[] = [
  "circumfix",
  "infix",
  "interfix",
  "prefix",
  "suffix",
];

/** Candidates written per statement. */
export const BATCH_SIZE = 1000;

/** Marks a survey's parameters as a phonotactic survey's. */
export const SURVEY_MARKER = "phonotactic";

/** Marks a survey's parameters as a semantic survey's. */
export const SEMANTIC_SURVEY_MARKER = "semantic";

// $1 is the survey's parameters; its natural key makes the key order irrelevant.
/** The survey for the parameters, created once and touched on a rerun. */
export const SURVEY_SQL = `
  insert into surveys (kind, parameters)
  values ('morphological', $1::jsonb)
  on conflict on constraint surveys_kind_parameters
  do update set updated_at = now()
  returning id`;
