import path from "node:path";

import { Injectable } from "@nestjs/common";
import { parseSync } from "oxc-parser";

import {
  AMBIGUOUS_SCRIPT_EXTENSIONS,
  COMMONJS_PARSER_OPTIONS,
  SCRIPT_PARSER_OPTIONS,
  ScriptSyntaxError,
} from "./script-syntax.constants";

import type { ParseResult, Program } from "oxc-parser";

/* v8 ignore start -- the decorator helper emits a branch no test can reach */
/**
 * Parses TypeScript and JavaScript, JSX included, into an ESTree program.
 */
@Injectable()
/* v8 ignore stop */
export class ScriptSyntaxService {
  // 🏗 Dependency Injection

  constructor() {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /** The parse of a source: a module, else CommonJS where a name allows. */
  private read(filePath: string, source: string): ParseResult {
    const extension = path.extname(filePath);
    const options = SCRIPT_PARSER_OPTIONS.get(extension);
    const result = parseSync(filePath, source, options);

    if (
      result.errors.length === 0 ||
      !AMBIGUOUS_SCRIPT_EXTENSIONS.has(extension)
    ) {
      return result;
    }

    const retried = parseSync(filePath, source, COMMONJS_PARSER_OPTIONS);

    return retried.errors.length === 0 ? retried : result;
  }

  // 🌎 Public Methods

  /** The tree of a source. Throws `ScriptSyntaxError` naming the line. */
  parse(filePath: string, source: string): Program {
    // `oxc-parser` reports what it cannot read instead of throwing.
    const { errors, program } = this.read(filePath, source);
    const [error] = errors;

    if (error !== undefined) {
      const offset = error.labels[0]?.start ?? 0;
      throw new ScriptSyntaxError(error.message, source, offset);
    }

    return program;
  }
}
