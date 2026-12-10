// 🔐 Private Constants

// 🔑 Public Constants

/** The note under the title: it is generated, not hand-edited. */
export const DICTIONARY_NOTE =
  "Generated from the recorded coinages by the render-dictionary command. Do not edit it by hand; record or revise a coinage and render again.";

/** Where the dictionary's source and license are recorded. */
export const DICTIONARY_LICENSE_LINE =
  "Source and license: see [LICENSE.md](LICENSE.md).";

/** What an empty dictionary says in place of entries. */
export const EMPTY_DICTIONARY_LINE = "No coinages have been recorded yet.";

/** Every coinage with the candidate it records and the word it spells. */
export const COINAGES_SQL = `
  select c.id as "candidateId", c.form, k.definition
    from coinages k
    join candidates c on c.id = k.candidate_id`;
