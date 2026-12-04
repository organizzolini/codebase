import { Author, Line, Text, Token } from "@codebase/lexico-db";

import { LiteratureService } from "../src/modules/literature/literature.service";
import { LiteraturePaginationService } from "../src/modules/literature/modules/pagination/literature-pagination.service";
import { LiteratureRelationsPagingService } from "../src/modules/literature/modules/relations/literature-relations-paging.service";
import { LiteratureRelationsLoader } from "../src/modules/literature/modules/relations/literature-relations.loader";
import { LiteratureRelationsService } from "../src/modules/literature/modules/relations/literature-relations.service";

import type { DatabaseTestingModule } from "@codebase/persistence/testing";

/** The literature services a resolver is handed, over a real database. */
export interface LiteratureServices {
  /** A fresh relations loader, standing in for one GraphQL request's. */
  readonly createLoader: () => LiteratureRelationsLoader;
  readonly service: LiteratureService;
}

/**
 * Builds the literature services over a migrated test database's
 * repositories, the way the module wires them, without booting Nest.
 */
export function createLiteratureServices(
  database: DatabaseTestingModule,
): LiteratureServices {
  const paginationService = new LiteraturePaginationService();
  const pagingService = new LiteratureRelationsPagingService(paginationService);
  const relations = new LiteratureRelationsService(
    database.repository(Line),
    database.repository(Text),
    database.repository(Token),
    pagingService,
  );

  return {
    createLoader: () => new LiteratureRelationsLoader(relations, pagingService),
    service: new LiteratureService(
      database.repository(Author),
      database.repository(Line),
      database.repository(Text),
      database.repository(Token),
      paginationService,
    ),
  };
}
