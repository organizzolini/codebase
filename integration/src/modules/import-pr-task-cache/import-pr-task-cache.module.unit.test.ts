import { describe, expect, it } from "vitest";

import { LoggerModule } from "@codebase/observability";
import { ProcessesModule } from "@codebase/processes";
import { expectModuleImports } from "@codebase/testing/nestjs";

import { TaskDatabaseModule } from "../task-database/task-database.module";

import { ImportPrTaskCacheCommand } from "./import-pr-task-cache.command";
import { ImportPrTaskCacheModule } from "./import-pr-task-cache.module";
import { ImportPrTaskCacheService } from "./import-pr-task-cache.service";

describe(ImportPrTaskCacheModule, () => {
  it("registers expected imports and providers", () => {
    expect.hasAssertions();

    const providers = Reflect.getMetadata(
      "providers",
      ImportPrTaskCacheModule,
    ) as undefined | unknown[];

    expectModuleImports(
      ImportPrTaskCacheModule,
      LoggerModule,
      ProcessesModule,
      TaskDatabaseModule,
    );

    expect(providers).toContain(ImportPrTaskCacheCommand);
    expect(providers).toContain(ImportPrTaskCacheService);
  });
});
