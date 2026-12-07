import { Injectable } from "@nestjs/common";
import { ModuleRef as ModuleReference } from "@nestjs/core";
import { getDataSourceToken } from "@nestjs/typeorm";

import { createGraphRepository } from "./graph-repository.utilities";

import type { GraphRepository } from "./graph-repository.types";
import type { DataSource, EntityTarget, ObjectLiteral } from "typeorm";

/**
 * Builds the repository of a `@Graph` node entity on the application's data source, with the walks added.
 */
@Injectable()
export class GraphRepositoryService {
  // 🏗 Dependency Injection

  constructor(private readonly moduleReference: ModuleReference) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  // 🌎 Public Methods

  /** The repository of `entity` on the application's data source, with the walks added. */
  public create<Node extends ObjectLiteral>(
    entity: EntityTarget<Node>,
  ): GraphRepository<Node> {
    const dataSource = this.moduleReference.get<DataSource>(
      getDataSourceToken(),
      {
        strict: false,
      },
    );

    return createGraphRepository(dataSource, entity);
  }
}
