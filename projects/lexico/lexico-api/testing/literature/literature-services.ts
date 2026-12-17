import { GraphqlServerService } from "@codebase/interface";
import { Author, Line, Text, Token } from "@codebase/lexico-db";

import { LiteratureService } from "../../src/modules/literature/literature.service";
import { AuthorsService } from "../../src/modules/literature/modules/authors/authors.service";
import { LinesService } from "../../src/modules/literature/modules/lines/lines.service";
import { LiteratureRelationsPagingService } from "../../src/modules/literature/modules/literature-relations/literature-relations-paging.service";
import { LiteratureRelationsLoader } from "../../src/modules/literature/modules/literature-relations/literature-relations.loader";
import { LiteratureRelationsService } from "../../src/modules/literature/modules/literature-relations/literature-relations.service";
import { TextsService } from "../../src/modules/literature/modules/texts/texts.service";
import { TokensService } from "../../src/modules/literature/modules/tokens/tokens.service";
import { PaginationService } from "../../src/modules/pagination/pagination.service";

import type { DatabaseTestingModule } from "@codebase/persistence/testing";

/** The literature services a resolver is handed, over a real database. */
export interface LiteratureServices {
  readonly authors: AuthorsService;
  /** A fresh relations loader, standing in for one GraphQL request's. */
  readonly createLoader: () => LiteratureRelationsLoader;
  readonly lines: LinesService;
  readonly literature: LiteratureService;
  readonly texts: TextsService;
  readonly tokens: TokensService;
}

/**
 * Builds the literature services over a migrated test database's
 * repositories, the way the module wires them, without booting Nest.
 */
export function createLiteratureServices(
  database: DatabaseTestingModule,
): LiteratureServices {
  const paginationService = new PaginationService(new GraphqlServerService());
  const pagingService = new LiteratureRelationsPagingService(
    paginationService,
    new GraphqlServerService(),
  );
  const relations = new LiteratureRelationsService(
    database.repository(Line),
    database.repository(Text),
    database.repository(Token),
    pagingService,
  );

  const authors = new AuthorsService(
    database.repository(Author),
    paginationService,
  );
  const lines = new LinesService(database.repository(Line), paginationService);
  const texts = new TextsService(database.repository(Text), paginationService);

  return {
    authors,
    createLoader: () => new LiteratureRelationsLoader(relations, pagingService),
    lines,
    literature: new LiteratureService(authors, lines, paginationService, texts),
    texts,
    tokens: new TokensService(database.repository(Token), paginationService),
  };
}
