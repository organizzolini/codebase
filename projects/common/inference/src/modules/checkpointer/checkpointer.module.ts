import { Module } from "@nestjs/common";

import { CHECKPOINTER_OPTIONS } from "./checkpointer.constants";
import { CheckpointerService } from "./checkpointer.service";
import { ThreadHistoryService } from "./modules/thread-history/thread-history.service";

import type { CheckpointerModuleOptions } from "./checkpointer.types";
import type { DynamicModule } from "@nestjs/common";

/**
 * Gives an application the LangGraph Postgres checkpointer and the history of
 * the threads it saved:
 *
 * ```ts
 * CheckpointerModule.forRoot({ project: "affirmancy" })
 * ```
 *
 * Global, so the graph modules of the application find the checkpointer
 * without importing it. Reads `<PROJECT>_POSTGRES_*`, so `ConfigModule` must
 * be global.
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
      exports: [ThreadHistoryService],
      global: true,
      module: CheckpointerModule,
      providers: [
        { provide: CHECKPOINTER_OPTIONS, useValue: options },
        ThreadHistoryService,
      ],
    };
  }
}
