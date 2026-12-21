import { Inject, Injectable } from "@nestjs/common";

import { GraphqlServerService } from "@codebase/interface";

import { LiteratureMappingService } from "../../../literature-mapping/literature-mapping.service";
import { LiteratureRelationsLoader } from "../../../literature-relations/literature-relations.loader";

import type { TextType } from "../text-queries/text-queries.entities";

/** Resolves a text's ancestor chain and previous and next sibling texts. */
@Injectable()
export class TextsNavigationService {
  // 🏗 Dependency Injection

  public constructor(
    @Inject(LiteratureRelationsLoader)
    private readonly literatureRelationsLoader: LiteratureRelationsLoader,
    @Inject(LiteratureMappingService)
    private readonly mappingService: LiteratureMappingService,
    @Inject(GraphqlServerService)
    private readonly graphqlServerService: GraphqlServerService,
  ) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  // 🌎 Public Methods

  /** Resolves a text's ancestors, root first: empty for a top-level text. */
  public async findAncestors(textId: string): Promise<TextType[]> {
    const ancestors =
      await this.literatureRelationsLoader.ancestorsByText.load(textId);
    return ancestors.map((ancestor) =>
      this.mappingService.toTextType(ancestor),
    );
  }

  /** Resolves a text's next sibling under the same parent, or null. */
  public async findNextText(textId: string): Promise<null | TextType> {
    const { next } =
      await this.literatureRelationsLoader.siblingsByText.load(textId);
    return (
      this.graphqlServerService.mapNullableRelation(next, (value) =>
        this.mappingService.toTextType(value),
      ) ?? null
    );
  }

  /** Resolves a text's previous sibling under the same parent, or null. */
  public async findPreviousText(textId: string): Promise<null | TextType> {
    const { previous } =
      await this.literatureRelationsLoader.siblingsByText.load(textId);
    return (
      this.graphqlServerService.mapNullableRelation(previous, (value) =>
        this.mappingService.toTextType(value),
      ) ?? null
    );
  }
}
