import {
  NUMBER_RULE,
  PLAIN_IDENTIFIER,
} from "./modules/scanner/scanner.constants";

import type { LexicalLanguage } from "./modules/scanner/scanner.types";

// 🔐 Private Constants

/** Skip `#rrggbb` colors and `url(…)` bodies. CSS has no keys. */
const CSS_LANGUAGE: LexicalLanguage = {
  extensions: [".css"],
  identifier: /-{0,2}[\p{L}_][\p{L}\p{N}_-]*/uy,
  keys: [],
  rules: [
    { kind: "comment", pattern: /\/\*[\s\S]*?(?:\*\/|$)/y },
    { kind: "comment", pattern: /url\([ \t]*(?!["' \t)])[^)\n]*\)?/iy },
    {
      kind: "comment",
      pattern:
        /#(?:[0-9a-fA-F]{8}|[0-9a-fA-F]{6}|[0-9a-fA-F]{4}|[0-9a-fA-F]{3})(?![\p{L}\p{N}_-])/uy,
    },
    { kind: "string", pattern: /"((?:\\.|[^"\\\n])*)"?/y },
    { kind: "string", pattern: /'((?:\\.|[^'\\\n])*)'?/y },
    NUMBER_RULE,
  ],
};

/** HCL comments, strings, here-documents; quoted keys and labels are names. */
const HCL_LANGUAGE: LexicalLanguage = {
  extensions: [".hcl", ".tf", ".tfvars"],
  identifier: /[\p{L}_][\p{L}\p{N}_-]*/uy,
  keys: [
    { after: /[ \t]*=(?![=>])/y },
    {
      after: /[ \t]*[{"]/y,
      before: /^[ \t]*[\p{L}_][\p{L}\p{N}_-]*(?:[ \t]+"[^"\n]*")*[ \t]*$/u,
    },
  ],
  rules: [
    { kind: "comment", pattern: /#[^\n]*/y },
    { kind: "comment", pattern: /\/\/[^\n]*/y },
    { kind: "comment", pattern: /\/\*[\s\S]*?(?:\*\/|$)/y },
    {
      kind: "comment",
      pattern:
        /<<-?([\p{L}_][\p{L}\p{N}_]*)[^\n]*(?:[\s\S]*?\n[ \t]*\1[ \t]*(?=\n|$)|[\s\S]*)/uy,
    },
    { kind: "string", pattern: /"((?:\\.|[^"\\\n])*)"?/y },
    NUMBER_RULE,
  ],
};

/** JSONC comments; strings before a colon are keys. */
const JSON_LANGUAGE: LexicalLanguage = {
  extensions: [".json", ".jsonc"],
  keys: [{ after: /\s*:/y }],
  rules: [
    { kind: "comment", pattern: /\/\/[^\n]*/y },
    { kind: "comment", pattern: /\/\*[\s\S]*?(?:\*\/|$)/y },
    { kind: "string", pattern: /"((?:\\.|[^"\\\n])*)"?/y },
  ],
};

/** Strings before a colon are keys; compared strings are values. */
const PYTHON_LANGUAGE: LexicalLanguage = {
  extensions: [".py", ".pyi"],
  identifier: PLAIN_IDENTIFIER,
  keys: [
    {
      after: /:/y,
      before: /^(?!.*(?:\b(?:if|elif|while|case|assert)\b|[=!]=))/,
    },
  ],
  rules: [
    { kind: "comment", pattern: /#[^\n]*/y },
    {
      kind: "comment",
      pattern: /(?:[rR][bBfF]|[bBfF][rR]|[rRbBuUfF])(?=["'])/y,
    },
    {
      kind: "string",
      pattern: /"""((?:\\[\s\S]|[^\\])*?)(?:"""|$)/y,
    },
    {
      kind: "string",
      pattern: /'''((?:\\[\s\S]|[^\\])*?)(?:'''|$)/y,
    },
    { kind: "string", pattern: /"((?:\\.|[^"\\\n])*)"?/y },
    { kind: "string", pattern: /'((?:\\.|[^'\\\n])*)'?/y },
    NUMBER_RULE,
  ],
};

/** `#` comments only at word start; keys precede `]=`. */
const SHELL_LANGUAGE: LexicalLanguage = {
  extensions: [".bash", ".ksh", ".sh", ".zsh"],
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

/** Quoted names are identifiers; SQL strings are never keys. */
const SQL_LANGUAGE: LexicalLanguage = {
  extensions: [".sql"],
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

/** `#` comments; quoted strings before `=` or `.` are keys. */
const TOML_LANGUAGE: LexicalLanguage = {
  extensions: [".toml"],
  identifier: /[\p{L}_][\p{L}\p{N}_-]*/uy,
  keys: [
    { after: /[ \t]*[=.]/y },
    {
      after: /[ \t]*(?:\.|\]\]?)/y,
      before: /^[ \t]*\[\[?[ \t]*(?:[\p{L}\p{N}_-]+[ \t]*\.[ \t]*)*$/u,
    },
  ],
  rules: [
    { kind: "comment", pattern: /#[^\n]*/y },
    { kind: "string", pattern: /"""((?:\\[\s\S]|[^\\])*?)(?:"""|$)/y },
    { kind: "string", pattern: /'''([\s\S]*?)(?:'''|$)/y },
    { kind: "string", pattern: /"((?:\\.|[^"\\\n])*)"?/y },
    { kind: "string", pattern: /'([^'\n]*)'?/y },
    NUMBER_RULE,
  ],
};

// 🔑 Public Constants

/** Every language the lexical scanner reads. */
export const LEXICAL_LANGUAGES: readonly LexicalLanguage[] = [
  CSS_LANGUAGE,
  HCL_LANGUAGE,
  JSON_LANGUAGE,
  PYTHON_LANGUAGE,
  SHELL_LANGUAGE,
  SQL_LANGUAGE,
  TOML_LANGUAGE,
];
