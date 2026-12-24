// 🔐 Private Constants

// 🔑 Public Constants

/** The next token; `unterminated` catches openers nothing closes. */
export const HCL_TOKEN_PATTERN =
  /(?<space>[^\S\n]+)|(?<comment>#.*|\/\/.*|\/\*[\s\S]*?\*\/)|(?<heredoc><<-?(?<marker>[A-Za-z_][\w-]*)\r?\n(?:[^\n]*\n)*?[^\S\n]*\k<marker>(?=[^\S\n]*(?:\n|$)))|(?<unterminated>\/\*|<<-?(?=[A-Za-z_]))|(?<quote>")|(?<word>[\p{L}\p{M}\p{N}_.-]+)|(?<punctuation>[!<=>]=|=>|[\s\S])/uy;

/** The token groups that are kept as they are read. */
export const HCL_TOKEN_KINDS = ["heredoc", "punctuation", "word"] as const;

/** The next piece inside a quoted string. */
export const HCL_STRING_PART_PATTERN =
  /\\.|\$\$\{|%%\{|(?<open>[$%]\{)|(?<close>")|(?<newline>\n)|[\s\S]/y;

/** The next piece inside a `${ }` or `%{ }` template. */
export const HCL_TEMPLATE_PART_PATTERN =
  /#[^\n]*|\/\/[^\n]*|\/\*[\s\S]*?\*\/|(?<quote>")|(?<open>\{)|(?<close>\})|[\s\S]/y;

/** The closer each bracket that spans lines waits for. */
export const HCL_BRACKET_CLOSERS = new Map([
  ["(", ")"],
  ["[", "]"],
  ["{", "}"],
]);

/** The closing half of each bracket. */
export const HCL_CLOSING_BRACKETS = new Set(HCL_BRACKET_CLOSERS.values());

/** The keys holding each node's children, for a tree walker. */
export const HCL_VISITOR_KEYS = {
  Attribute: [],
  Block: ["body"],
  File: ["body"],
} satisfies Record<string, string[]>;

/** A source that is not HCL, naming the line at fault. */
export class HclSyntaxError extends Error {
  constructor(problem: string, source: string, offset: number) {
    super(`${problem} on line ${source.slice(0, offset).split("\n").length}`);
    this.name = "HclSyntaxError";
  }
}
