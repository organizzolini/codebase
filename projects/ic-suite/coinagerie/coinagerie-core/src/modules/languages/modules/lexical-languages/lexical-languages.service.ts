import { Injectable } from "@nestjs/common";

import { LEXICAL_LANGUAGES } from "./lexical-languages.constants";
import { ScannerService } from "./modules/scanner/scanner.service";

import type { Tokenizer } from "../../languages.types";

/**
 * Chooses the tokenizer for a file whose language is read by the lexical
 * scanner.
 */
@Injectable()
export class LexicalLanguagesService {
  // 🏗 Dependency Injection

  constructor(scannerService: ScannerService) {
    for (const language of LEXICAL_LANGUAGES) {
      for (const extension of language.extensions) {
        this.tokenizers.set(extension, (content) =>
          scannerService.scan(content, language),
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
