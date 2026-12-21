import { Inject, Injectable } from "@nestjs/common";

import { LiteratureSearchService } from "./modules/literature-search/literature-search.service";

import type { Connection } from "@codebase/interface";
import type { Author, Line, Text } from "@codebase/lexico-db";

/**
 * Service for the literature search across authors, texts, and lines.
 */
@Injectable()
export class LiteratureService {
  // 🏗 Dependency Injection

  public constructor(
    @Inject(LiteratureSearchService)
    private readonly literatureSearchService: LiteratureSearchService,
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
    return this.literatureSearchService.searchLiterature(query, authorId);
  }
}
