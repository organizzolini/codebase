import {
  FILE_BY_ATTRIBUTE_NAME,
  GLYPH_BY_ATTRIBUTE_NAME,
} from "../../../../attribute-lead-icons.constants";

// 🔐 Private Constants

/** What parts the words of a name, which a key hyphenates. */
const WORD_BREAK = / \/ | /gu;

// 🔑 Public Constants

/** What a column's id adds before the attribute's own. */
export const ROOT_PREFIX = /^attribute:/u;

/** The artwork by attribute key, each name written as its key. */
export const FILE_BY_ATTRIBUTE_KEY: Readonly<Record<string, string>> =
  Object.fromEntries(
    Object.entries(FILE_BY_ATTRIBUTE_NAME).map(([name, file]) => [
      name.toLowerCase().replaceAll(WORD_BREAK, "-"),
      file,
    ]),
  );

/** The symbol by attribute key, each name written as its key. */
export const GLYPH_BY_ATTRIBUTE_KEY: Readonly<Record<string, string>> =
  Object.fromEntries(
    Object.entries(GLYPH_BY_ATTRIBUTE_NAME).map(([name, glyph]) => [
      name.toLowerCase().replaceAll(WORD_BREAK, "-"),
      glyph,
    ]),
  );
