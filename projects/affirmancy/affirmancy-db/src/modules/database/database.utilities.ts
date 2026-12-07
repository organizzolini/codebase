import { TITLE_CASE_MINOR_WORDS } from "./database.constants";

// 🌎 Public Functions

/** Turns a name into its kebab-case slug: ASCII, lower case, hyphen separated. */
export function slugify(name: string): string {
  return name
    .normalize("NFD")
    .replaceAll(/\p{Diacritic}/gu, "")
    .toLowerCase()
    .replaceAll(/[^a-z0-9]+/gu, "-")
    .replaceAll(/^-+|-+$/gu, "");
}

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
