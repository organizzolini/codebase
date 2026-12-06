import { Module } from "@nestjs/common";
import { getDataSourceToken, getRepositoryToken } from "@nestjs/typeorm";

import { GraphRepositoryService } from "./graph-repository.service";
import { createGraphRepository } from "./graph-repository.utilities";

import type { GraphEntity } from "../render/modules/render-entities/render-entities.types";
import type { DynamicModule } from "@nestjs/common";
import type { DataSource } from "typeorm";

/**
 * Provides each `@Graph` node entity's repository under the token
 * `@InjectRepository(Entity)` reads, with the walks added:
 *
 * ```ts
 * GraphRepositoryModule.forFeature([Tag])
 * ```
 *
 * Use it in place of `TypeOrmModule.forFeature` for those entities.
 */
@Module({
  controllers: [],
  exports: [GraphRepositoryService],
  imports: [],
  providers: [GraphRepositoryService],
})
export class GraphRepositoryModule {
  /** Provides and exports a graph repository for each of `entities`. */
  static forFeature(entities: readonly GraphEntity[]): DynamicModule {
    const providers = entities.map((entity) => ({
      inject: [getDataSourceToken()],
      provide: getRepositoryToken(entity),
      useFactory: (dataSource: DataSource) =>
        createGraphRepository(dataSource, entity),
    }));

    return {
      exports: providers.map(({ provide }) => provide),
      module: GraphRepositoryModule,
      providers,
    };
  }
}
