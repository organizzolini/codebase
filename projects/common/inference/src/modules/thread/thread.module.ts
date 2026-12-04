import { Module } from "@nestjs/common";

import { CHECKPOINTER_OPTIONS } from "../checkpointer/checkpointer.constants";
import { CheckpointerService } from "../checkpointer/checkpointer.service";

import { ThreadService } from "./thread.service";

import type { CheckpointerModuleOptions } from "../checkpointer/checkpointer.types";
import type { DynamicModule } from "@nestjs/common";

/**
 * Reads the threads an application's graphs saved:
 *
 * ```ts
 * ThreadModule.forRoot({ project: "affirmancy" })
 * ```
 *
 * It keeps a `CheckpointerService` of its own, connected to the same project
 * as the one the graphs save with, so importing it needs no other module.
 */
@Module({
  controllers: [],
  exports: [ThreadService],
  imports: [],
  providers: [CheckpointerService, ThreadService],
})
export class ThreadModule {
  /** Connects the thread reader as `options.project`. */
  static forRoot(options: CheckpointerModuleOptions): DynamicModule {
    return {
      module: ThreadModule,
      providers: [{ provide: CHECKPOINTER_OPTIONS, useValue: options }],
    };
  }
}
