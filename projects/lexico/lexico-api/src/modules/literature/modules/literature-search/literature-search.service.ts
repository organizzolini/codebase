import { Inject, Injectable } from "@nestjs/common";

import { PaginationService } from "../../../pagination/pagination.service";
import { AuthorsService } from "../authors/authors.service";
import { LinesService } from "../lines/lines.service";
import { TextsService } from "../texts/texts.service";

import type { Connection } from "@codebase/interface";
import type { Author, Line, Text } from "@codebase/lexico-db";

/** Aggregates author, text, and line search hits for a single literature query. */
@Injectable()
export class LiteratureSearchService {
  // 🏗 Dependency Injection

  public constructor(
    @Inject(AuthorsService)
    private readonly authorsService: AuthorsService,
    @Inject(LinesService)
    private readonly linesService: LinesService,
    @Inject(PaginationService)
    private readonly paginationService: PaginationService,
    @Inject(TextsService)
    private readonly textsService: TextsService,
  ) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  // 🌎 Public Methods

  /** Aggregates author, text, and line search hits into a single response. */
  public async searchLiterature(
    query: string,
    authorId?: null | string,
  ): Promise<{
    authors: Connection<Author>;
    lines: Connection<Line>;
    texts: Connection<Text>;
  }> {
    const clean = query.trim();
    const authors =
      clean.length === 0
        ? this.paginationService.createEmptyConnection<Author>()
        : await this.authorsService.searchAuthors(clean);
    const texts =
      clean.length === 0
        ? this.paginationService.createEmptyConnection<Text>()
        : await this.textsService.searchTexts(clean, authorId);
    const lines =
      clean.length === 0
        ? this.paginationService.createEmptyConnection<Line>()
        : await this.linesService.searchLines(clean);

    return { authors, lines, texts };
  }
}
