// 🔐 Private Constants

// 🔑 Public Constants

/** The note under the title: it is generated, not hand-edited. */
export const DICTIONARY_NOTE =
  "Generated from the recorded coinages by the render-dictionary command. Do not edit it by hand; record or revise a coinage and render again.";

/** The attribution and the pointer to the license record. */
export const DICTIONARY_LICENSE_LINE =
  "Contains text adapted from Wiktionary, licensed CC BY-SA 4.0; see [LICENSE.md](LICENSE.md).";

/** What an empty dictionary says in place of entries. */
export const EMPTY_DICTIONARY_LINE = "No coinages have been recorded yet.";

/** Every coinage with its candidate and word, except a semantic cell's. */
export const COINAGES_SQL = `
  select c.id as "candidateId", c.form, k.definition
    from coinages k
    join candidates c on c.id = k.candidate_id
   where not exists (select 1 from semantic_cells s where s.candidate_id = c.id)`;
