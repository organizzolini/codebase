import { Module } from "@nestjs/common";

import { CHECKPOINTER_OPTIONS } from "./checkpointer.constants";
import { CheckpointerService } from "./checkpointer.service";

import type { CheckpointerModuleOptions } from "./checkpointer.types";
import type { DynamicModule } from "@nestjs/common";

/**
 * Gives an application the LangGraph Postgres checkpointer its graphs save
 * their threads with:
 *
 * ```ts
 * CheckpointerModule.forRoot({ project: "affirmancy" })
 * ```
 *
 * Global, so the graph modules of the application find the checkpointer, and
 * its options, without importing it. Reads `<PROJECT>_POSTGRES_*`, so
 * `ConfigModule` must be global.
 */
@Module({
  controllers: [],
  exports: [CheckpointerService],
  imports: [],
  providers: [CheckpointerService],
})
export class CheckpointerModule {
  /** Connects the importing application as `options.project`. */
  static forRoot(options: CheckpointerModuleOptions): DynamicModule {
    return {
      exports: [CHECKPOINTER_OPTIONS],
      global: true,
      module: CheckpointerModule,
      providers: [{ provide: CHECKPOINTER_OPTIONS, useValue: options }],
    };
  }
}
