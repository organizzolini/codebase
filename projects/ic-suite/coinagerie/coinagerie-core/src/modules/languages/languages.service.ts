import path from "node:path";

import { Injectable } from "@nestjs/common";

import { CssService } from "./modules/css/css.service";
import { HclService } from "./modules/hcl/hcl.service";
import { JsonService } from "./modules/json/json.service";
import { PythonService } from "./modules/python/python.service";
import { ShellService } from "./modules/shell/shell.service";
import { SqlService } from "./modules/sql/sql.service";
import { TomlService } from "./modules/toml/toml.service";
import { TypescriptService } from "./modules/typescript/typescript.service";
import { YamlService } from "./modules/yaml/yaml.service";

import type { Language, Tokenizer } from "./languages.types";

/**
 * Chooses the tokenizer for a file by its extension.
 *
 * The registry every language joins: a new language is a module with a
 * tokenizer, injected here and mapped to its extensions, and nothing outside
 * this package changes.
 */
@Injectable()
export class LanguagesService {
  // 🏗 Dependency Injection

  constructor(
    typescriptService: TypescriptService,
    pythonService: PythonService,
    sqlService: SqlService,
    shellService: ShellService,
    cssService: CssService,
    hclService: HclService,
    tomlService: TomlService,
    jsonService: JsonService,
    yamlService: YamlService,
  ) {
    const languages: Language[] = [
      typescriptService,
      pythonService,
      sqlService,
      shellService,
      cssService,
      hclService,
      tomlService,
      jsonService,
      yamlService,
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
   * The tokenizer for a file, or `undefined` when none claims it. Such a file still contributes its path's words.
   */
  tokenizerFor(filePath: string): Tokenizer | undefined {
    return this.tokenizers.get(path.extname(filePath).toLowerCase());
  }
}
