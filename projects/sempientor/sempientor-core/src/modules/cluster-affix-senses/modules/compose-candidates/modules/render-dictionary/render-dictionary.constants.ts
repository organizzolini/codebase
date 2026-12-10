// 🔐 Private Constants

// 🔑 Public Constants

/** Root glosses shown for a root part. */
export const ROOT_GLOSS_LIMIT = 3;

/** The note under the title: it is generated, not hand-edited. */
export const DICTIONARY_NOTE =
  "Generated from the recorded coinages by the render-dictionary command. Do not edit it by hand; record or revise a coinage and render again.";

/** What an empty dictionary says in place of entries. */
export const EMPTY_DICTIONARY_LINE = "No coinages have been recorded yet.";

// Ordered in the database's byte collation so the order never follows a locale.
/** Every coinage with its definition and the parts that compose its form. */
export const DICTIONARY_ENTRIES_SQL = `
  select c.form, k.definition,
         coalesce((select json_agg(json_build_object(
                     'definition', s.definition,
                     'form', m.form,
                     'glosses', array(
                       select g.gloss
                         from words w
                         join senses g on g.word_id = w.id
                        where m.kind = 'root' and w.language = m.language
                          and lower(w.lemma) = m.form
                        order by w.part_of_speech, g.position, g.gloss
                        limit ${ROOT_GLOSS_LIMIT}),
                     'kind', m.kind::text)
                     order by p.position)
                     from candidate_parts p
                     join morphemes m on m.id = p.morpheme_id
                     left join morpheme_senses s on s.id = p.sense_id
                    where p.candidate_id = c.id), '[]'::json) as parts
    from coinages k
    join candidates c on c.id = k.candidate_id
   order by c.form collate "C", k.definition collate "C", k.id`;
