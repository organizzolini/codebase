import { Module } from "@nestjs/common";
import { getDataSourceToken, getRepositoryToken } from "@nestjs/typeorm";

import { GraphRepository } from "./graph-repository.entities";

import type { GraphEntity } from "../render/modules/render-entities/render-entities.types";
import type { DynamicModule } from "@nestjs/common";
import type { DataSource } from "typeorm";

/**
 * Provides each `@Graph` node entity's `GraphRepository` under the token
 * `@InjectRepository(Entity)` reads:
 *
 * ```ts
 * GraphRepositoryModule.forFeature([Tag])
 * ```
 *
 * Use it in place of `TypeOrmModule.forFeature` for those entities.
 */
@Module({
  controllers: [],
  exports: [],
  imports: [],
  providers: [],
})
export class GraphRepositoryModule {
  /** Provides and exports a graph repository for each of `entities`. */
  static forFeature(entities: readonly GraphEntity[]): DynamicModule {
    const providers = entities.map((entity) => ({
      inject: [getDataSourceToken()],
      provide: getRepositoryToken(entity),
      useFactory: (dataSource: DataSource) =>
        new GraphRepository(entity, dataSource.manager),
    }));

    return {
      exports: providers.map(({ provide }) => provide),
      module: GraphRepositoryModule,
      providers,
    };
  }
}
