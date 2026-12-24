/**
 * Hand-made Wiktionary HTML in the shape the parsers read, for tests that
 * ingest stored pages.
 */

/** One lexeme section: a part of speech, its headword line and meaning. */
export interface WiktionarySection {
  forms?: readonly [singular: string, plural: string];
  /** A second principal part. */
  genitive?: string;
  heading?: string;
  headword: string;
  meaning: string;
  /** A meaning of its own, listed before `meaning`. */
  otherMeaning?: string;
  /** Words the meaning refers to, as in "alternative spelling of". */
  reference?: string;
}

/** The stored HTML of a page holding `sections`. */
export function wiktionaryHtml(
  word: string,
  ...sections: WiktionarySection[]
): string {
  return `<div class="${word}">${sections.map((each) => section(each)).join("")}</div>`;
}

/** A four-row inflection table under its heading. */
function formTable([singular, plural]: readonly [string, string]): string {
  return [
    heading(4, "Declension"),
    "<p>Third declension.</p>",
    '<div><table class="inflection-table">',
    "<tr><th></th><th>Singular</th><th>Plural</th></tr>",
    `<tr><th>Nominative</th><td><span class="Latn" lang="la">${singular}</span></td>`,
    `<td><span class="Latn" lang="la">${plural}</span></td></tr>`,
    "</table></div>",
  ].join("");
}

/** A section heading as Wiktionary wraps it. */
function heading(level: 3 | 4, text: string): string {
  const tag = `h${level.toString()}`;
  return `<div class="mw-heading mw-heading${level.toString()}"><${tag}>${text}</${tag}></div>`;
}

/** One lexeme: its heading, headword line, meaning and forms. */
function section({
  forms,
  genitive,
  heading: partOfSpeech = "Noun",
  headword,
  meaning,
  otherMeaning,
  reference,
}: WiktionarySection): string {
  const link = reference
    ? ` <span class="form-of-definition-link"><a>${reference}</a></span>`
    : "";
  return [
    heading(3, partOfSpeech),
    `<p><strong class="Latn headword" lang="la">${headword}</strong>`,
    ' <span class="gender">m</span>',
    genitive ? ` <i>genitive</i> <b class="Latn">${genitive}</b>` : "",
    "</p>",
    `<ol>${otherMeaning ? `<li>${otherMeaning}</li>` : ""}<li>${meaning}${link}</li></ol>`,
    forms ? formTable(forms) : "",
  ].join("");
}
