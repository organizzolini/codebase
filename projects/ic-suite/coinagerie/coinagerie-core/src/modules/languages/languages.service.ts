import path from "node:path";

import { Injectable } from "@nestjs/common";

import { LexicalLanguagesService } from "./modules/lexical-languages/lexical-languages.service";
import { TypescriptService } from "./modules/typescript/typescript.service";
import { YamlService } from "./modules/yaml/yaml.service";

import type { Language, Tokenizer } from "./languages.types";

/**
 * Chooses the tokenizer for a file by its extension.
 *
 * The registry every language joins: a new one is a grammar the lexical
 * scanner reads, or a module with a tokenizer injected here. Nothing outside
 * this package changes.
 */
@Injectable()
export class LanguagesService {
  // 🏗 Dependency Injection

  constructor(
    private readonly lexicalLanguagesService: LexicalLanguagesService,
    typescriptService: TypescriptService,
    yamlService: YamlService,
  ) {
    const languages: Language[] = [typescriptService, yamlService];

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
    const extension = path.extname(filePath).toLowerCase();

    return (
      this.tokenizers.get(extension) ??
      this.lexicalLanguagesService.tokenizerFor(extension)
    );
  }
}
