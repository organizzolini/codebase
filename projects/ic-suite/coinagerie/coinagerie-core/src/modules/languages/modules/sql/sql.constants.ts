import { NUMBER_RULE } from "../scanner/scanner.constants";

import type { LexicalGrammar } from "../scanner/scanner.types";

// 🔐 Private Constants

// 🔑 Public Constants

/** The extensions SQL scripts are written with. */
export const SQL_EXTENSIONS: readonly string[] = [".sql"];

/** Quoted names are identifiers; SQL strings are never keys. */
export const SQL_GRAMMAR: LexicalGrammar = {
  identifier: /[\p{L}_][\p{L}\p{N}_$]*/uy,
  keys: [],
  rules: [
    { kind: "comment", pattern: /--[^\n]*/y },
    { kind: "comment", pattern: /\/\*[\s\S]*?(?:\*\/|$)/y },
    { kind: "comment", pattern: /[EeNnBbXx](?=')/y },
    {
      kind: "string",
      pattern: /\$([\p{L}_][\p{L}\p{N}_]*)?\$[\s\S]*?(?:\$\1\$|$)/uy,
    },
    { kind: "string", pattern: /'(?:[^']|'')*'?/y },
    { kind: "identifier", pattern: /"((?:[^"]|"")*)"?/y },
    { kind: "identifier", pattern: /`((?:[^`]|``)*)`?/y },
    NUMBER_RULE,
  ],
};
