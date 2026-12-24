import { Module } from "@nestjs/common";
import { getDataSourceToken, getRepositoryToken } from "@nestjs/typeorm";

import { GraphRepositoryService } from "./graph-repository.service";
import { GraphTreesModule } from "./modules/graph-trees/graph-trees.module";
import { GraphWalksModule } from "./modules/graph-walks/graph-walks.module";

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
  imports: [GraphTreesModule, GraphWalksModule],
  providers: [GraphRepositoryService],
})
export class GraphRepositoryModule {
  /** Provides and exports a graph repository for each of `entities`. */
  static forFeature(entities: readonly GraphEntity[]): DynamicModule {
    const providers = entities.map((entity) => ({
      inject: [GraphRepositoryService, getDataSourceToken()],
      provide: getRepositoryToken(entity),
      useFactory: (
        graphRepositoryService: GraphRepositoryService,
        dataSource: DataSource,
      ) => graphRepositoryService.create(dataSource, entity),
    }));

    return {
      exports: providers.map(({ provide }) => provide),
      module: GraphRepositoryModule,
      providers,
    };
  }
}
