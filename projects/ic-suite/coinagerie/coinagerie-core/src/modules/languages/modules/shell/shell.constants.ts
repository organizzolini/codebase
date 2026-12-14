import { NUMBER_RULE, PLAIN_IDENTIFIER } from "../scanner/scanner.constants";

import type { LexicalGrammar } from "../scanner/scanner.types";

// 🔐 Private Constants

// 🔑 Public Constants

/** The extensions shell scripts are written with. */
export const SHELL_EXTENSIONS: readonly string[] = [
  ".bash",
  ".ksh",
  ".sh",
  ".zsh",
];

/** `#` comments only at word start; keys precede `]=`. */
export const SHELL_GRAMMAR: LexicalGrammar = {
  identifier: PLAIN_IDENTIFIER,
  keys: [{ after: /\]=/y }],
  rules: [
    { kind: "comment", pattern: /\\[\s\S]/y },
    { kind: "comment", pattern: /(?<=^|[\s;&|()])#[^\n]*/y },
    {
      kind: "comment",
      pattern:
        /(?<!<)<<(?!<)-?[ \t]*(['"]?)([\p{L}_][\p{L}\p{N}_]*)\1[^\n]*(?:[\s\S]*?\n[ \t]*\2[ \t]*(?=\n|$))/uy,
    },
    { kind: "string", pattern: /\$'((?:\\[\s\S]|[^'\\])*)'?/y },
    { kind: "string", pattern: /'([^']*)'?/y },
    { kind: "string", pattern: /"((?:\\[\s\S]|[^"\\])*)"?/y },
    NUMBER_RULE,
  ],
};
