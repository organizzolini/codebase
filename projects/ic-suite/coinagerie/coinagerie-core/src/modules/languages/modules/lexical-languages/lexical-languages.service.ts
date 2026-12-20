import { Injectable } from "@nestjs/common";

import { CssService } from "./modules/css/css.service";
import { HclService } from "./modules/hcl/hcl.service";
import { JsonService } from "./modules/json/json.service";
import { PythonService } from "./modules/python/python.service";
import { ShellService } from "./modules/shell/shell.service";
import { SqlService } from "./modules/sql/sql.service";
import { TomlService } from "./modules/toml/toml.service";

import type { Language, Tokenizer } from "../../languages.types";

/**
 * Chooses the tokenizer for a file whose language is read by the lexical
 * scanner.
 */
@Injectable()
export class LexicalLanguagesService {
  // 🏗 Dependency Injection

  constructor(
    cssService: CssService,
    hclService: HclService,
    jsonService: JsonService,
    pythonService: PythonService,
    shellService: ShellService,
    sqlService: SqlService,
    tomlService: TomlService,
  ) {
    const languages: Language[] = [
      cssService,
      hclService,
      jsonService,
      pythonService,
      shellService,
      sqlService,
      tomlService,
    ];

    for (const language of languages) {
      for (const extension of language.extensions) {
        this.tokenizers.set(extension, (content, filePath) =>
          language.tokenize(content, filePath),
        );
      }
    }
  }

  // 🔐 Private Fields

  /** Each lowercase extension, with its leading dot, to its tokenizer. */
  private readonly tokenizers = new Map<string, Tokenizer>();

  // 🔑 Public Fields

  // 🔏 Private Methods

  // 🌎 Public Methods

  /**
   * The lexical tokenizer for a lowercase extension, or `undefined` when none
   * claims it.
   */
  tokenizerFor(extension: string): Tokenizer | undefined {
    return this.tokenizers.get(extension);
  }
}
