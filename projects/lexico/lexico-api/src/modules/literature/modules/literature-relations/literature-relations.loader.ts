import { Inject, Injectable, Scope } from "@nestjs/common";
import DataLoader from "dataloader";

import { LOAD_CHUNK_SIZE } from "../../../pagination/pagination.constants";

import { LiteratureRelationsService } from "./literature-relations.service";
import { LiteratureRelationsPagingService } from "./modules/literature-relations-paging/literature-relations-paging.service";

import type { ConnectionRequest, TextSiblings } from "../../literature.types";
import type { Connection } from "@codebase/interface";
import type { Line, Text, Token } from "@codebase/lexico-db";

/**
 * Request-scoped DataLoaders for the relations under a page of authors, texts,
 * and lines. Loads in one tick share a batch, and each answer is cached for the
 * request, so no relation costs a statement per parent.
 */
@Injectable({ scope: Scope.REQUEST })
export class LiteratureRelationsLoader {
  // 🏗 Dependency Injection

  public constructor(
    @Inject(LiteratureRelationsService)
    private readonly literatureRelationsService: LiteratureRelationsService,
    @Inject(LiteratureRelationsPagingService)
    pagingService: LiteratureRelationsPagingService,
  ) {
    this.childTextsByParent = pagingService.createConnectionLoader<Text>(
      async (parentIds, pagination) =>
        this.literatureRelationsService.listChildTextsByParent(
          parentIds,
          pagination,
        ),
    );
    this.linesByText = pagingService.createConnectionLoader<Line>(
      async (textIds, pagination) =>
        this.literatureRelationsService.listLinesByText(textIds, pagination),
    );
    this.textsByAuthor = pagingService.createConnectionLoader<Text>(
      async (authorIds, pagination) =>
        this.literatureRelationsService.listTextsByAuthor(
          authorIds,
          pagination,
        ),
    );
    this.tokensByLine = pagingService.createConnectionLoader<Token>(
      async (lineIds, pagination) =>
        this.literatureRelationsService.listTokensByLine(lineIds, pagination),
    );
  }

  // 🔐 Private Fields

  // 🔑 Public Fields

  /** Finds a text's ancestors, root first: empty for a top-level text. */
  public readonly ancestorsByText = new DataLoader<string, Text[]>(
    async (textIds) => {
      const ancestors =
        await this.literatureRelationsService.findAncestorTexts(textIds);
      return textIds.map((textId) => ancestors.get(textId) ?? []);
    },
    { maxBatchSize: LOAD_CHUNK_SIZE },
  );

  /** Pages a text's child texts, in title order. */
  public readonly childTextsByParent: DataLoader<
    ConnectionRequest,
    Connection<Text>,
    string
  >;

  /** Pages a text's lines, in index order. */
  public readonly linesByText: DataLoader<
    ConnectionRequest,
    Connection<Line>,
    string
  >;

  /** Finds a text's parent text: null for a top-level or unknown text. */
  public readonly parentTextByText = new DataLoader<string, null | Text>(
    async (textIds) => {
      const parents =
        await this.literatureRelationsService.findParentTexts(textIds);
      return textIds.map((textId) => parents.get(textId) ?? null);
    },
    { maxBatchSize: LOAD_CHUNK_SIZE },
  );

  /** Finds a text's previous and next siblings: null at either end. */
  public readonly siblingsByText = new DataLoader<string, TextSiblings>(
    async (textIds) => {
      const siblings =
        await this.literatureRelationsService.findSiblingTexts(textIds);
      return textIds.map(
        (textId) => siblings.get(textId) ?? { next: null, previous: null },
      );
    },
    { maxBatchSize: LOAD_CHUNK_SIZE },
  );

  /** Pages an author's texts, in title order. */
  public readonly textsByAuthor: DataLoader<
    ConnectionRequest,
    Connection<Text>,
    string
  >;

  /** Pages a line's tokens, in index order, with each token's word. */
  public readonly tokensByLine: DataLoader<
    ConnectionRequest,
    Connection<Token>,
    string
  >;

  // 🔏 Private Methods

  // 🌎 Public Methods
}
