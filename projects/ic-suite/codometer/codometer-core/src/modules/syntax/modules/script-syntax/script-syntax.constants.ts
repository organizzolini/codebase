import type { ParserOptions } from "oxc-parser";

// 🔐 Private Constants

// 🔑 Public Constants

/** What `oxc-parser` cannot infer from a name: JSX and CommonJS. */
export const SCRIPT_PARSER_OPTIONS: ReadonlyMap<string, ParserOptions> =
  new Map([
    [".cjs", { lang: "jsx", sourceType: "commonjs" }],
    [".js", { lang: "jsx" }],
    [".mjs", { lang: "jsx" }],
  ]);

/** A source that is not a script, naming the line at fault. */
export class ScriptSyntaxError extends Error {
  constructor(problem: string, source: string, offset: number) {
    super(`${problem} on line ${source.slice(0, offset).split("\n").length}`);
    this.name = "ScriptSyntaxError";
  }
}
