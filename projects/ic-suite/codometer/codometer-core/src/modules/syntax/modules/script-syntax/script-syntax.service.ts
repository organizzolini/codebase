import path from "node:path";

import { Injectable } from "@nestjs/common";
import { parseSync } from "oxc-parser";

import {
  SCRIPT_PARSER_OPTIONS,
  ScriptSyntaxError,
} from "./script-syntax.constants";

import type { Program } from "oxc-parser";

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

  // 🌎 Public Methods

  /** The tree of a source. Throws `ScriptSyntaxError` naming the line. */
  parse(filePath: string, source: string): Program {
    const options = SCRIPT_PARSER_OPTIONS.get(path.extname(filePath));
    // `oxc-parser` reports what it cannot read instead of throwing.
    const { errors, program } = parseSync(filePath, source, options);
    const [error] = errors;

    if (error !== undefined) {
      const offset = error.labels[0]?.start ?? 0;
      throw new ScriptSyntaxError(error.message, source, offset);
    }

    return program;
  }
}
