// 🔐 Private Constants

// 🔑 Public Constants

/** Words a title keeps lower case unless first or last. */
export const TITLE_CASE_MINOR_WORDS: ReadonlySet<string> = new Set([
  "a",
  "an",
  "and",
  "as",
  "at",
  "but",
  "by",
  "for",
  "in",
  "nor",
  "of",
  "on",
  "or",
  "the",
  "to",
  "up",
]);

// 🌎 Public Functions

/** Puts a name in Title Case, minor words lower except first and last; acronyms, numerals and proper nouns stay as given. */
export function toTitleCase(name: string): string {
  const words = name.split(" ");
  const lastWordIndex = words.length - 1;

  return words
    .map((word, wordIndex) => {
      const isEdgeWord = wordIndex === 0 || wordIndex === lastWordIndex;

      return !isEdgeWord && TITLE_CASE_MINOR_WORDS.has(word.toLowerCase())
        ? word.toLowerCase()
        : capitalizeWord(word);
    })
    .join(" ");
}

// 🔏 Private Functions

/** Capitalizes the first lower-case letter of each hyphen-joined part of a word. */
function capitalizeWord(word: string): string {
  return word
    .split("-")
    .map((part) =>
      part.replace(
        /^([^\p{L}\p{N}]*)(\p{Ll})/u,
        (_match, prefix: string, letter: string) =>
          `${prefix}${letter.toUpperCase()}`,
      ),
    )
    .join("-");
}
