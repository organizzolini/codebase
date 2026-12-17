import { Inject, Injectable, Scope } from "@nestjs/common";
import DataLoader from "dataloader";

import { WordFormsService } from "../word-forms/word-forms.service";

import { WordLexemesService } from "./word-lexemes.service";

import type { Word } from "@codebase/lexico-db";

/**
 * Request-scoped DataLoaders resolving word-form and word-lexeme links to the
 * written word on their other side. Every `load` issued in the same tick
 * shares one query, and each link's word is cached for the rest of the
 * request.
 */
@Injectable({ scope: Scope.REQUEST })
export class WordLinkLoader {
  // 🏗 Dependency Injection

  public constructor(
    @Inject(WordFormsService)
    private readonly wordFormsService: WordFormsService,
    @Inject(WordLexemesService)
    private readonly wordLexemesService: WordLexemesService,
  ) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  public readonly byWordFormId = new DataLoader<string, Word>(
    async (wordFormIds) =>
      this.loadWords(
        wordFormIds,
        await this.wordFormsService.findWordFormsByIds([...wordFormIds]),
      ),
  );

  public readonly byWordLexemeId = new DataLoader<string, Word>(
    async (wordLexemeIds) =>
      this.loadWords(
        wordLexemeIds,
        await this.wordLexemesService.findWordLexemesByIds([...wordLexemeIds]),
      ),
  );

  // 🔏 Private Methods

  /**
   * Orders a batch's words by requested link ID, with an error for any link that no longer resolves.
   */
  private loadWords(
    linkIds: readonly string[],
    links: readonly { readonly id: string; readonly word: Word }[],
  ): (Error | Word)[] {
    const wordByLinkId = new Map(links.map((link) => [link.id, link.word]));

    return linkIds.map(
      (linkId) =>
        wordByLinkId.get(linkId) ?? new Error(`Link ${linkId} has no word`),
    );
  }

  // 🌎 Public Methods
}
