import { Inject, Injectable } from "@nestjs/common";

import { QueriesService } from "../../../queries/queries.service";
import { AttributesService } from "../attributes/attributes.service";

import type { QueryRequest } from "../../../queries/queries.types";
import type { GraphQLData, QueryInput } from "@codebase/interface";

/**
 * Checks a dictionary query against its attributes.
 */
@Injectable()
export class DictionaryRequestsService {
  // 🏗 Dependency Injection

  public constructor(
    @Inject(AttributesService)
    private readonly attributesService: AttributesService,
    @Inject(QueriesService)
    private readonly queriesService: QueriesService,
  ) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  // 🌎 Public Methods

  /**
   * The query's page, filter, grouping, path and sorts.
   * @throws a GraphQL error: NOT_FOUND for an unknown slug, BAD_USER_INPUT for an invalid query.
   */
  public read(input: GraphQLData<QueryInput>): QueryRequest {
    return this.queriesService.read(
      input,
      this.attributesService.findAll().attributes,
      ["relevance"],
    );
  }
}
