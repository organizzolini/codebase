import { describe, expect, it } from "vitest";

import { LoggerModule } from "@codebase/observability";
import { ProcessesModule } from "@codebase/processes";
import { expectModuleImports } from "@codebase/testing/nestjs";

import { BoundBaseToPushCommand } from "./bound-base-to-push.command";
import { BoundBaseToPushModule } from "./bound-base-to-push.module";
import { BoundBaseToPushService } from "./bound-base-to-push.service";

describe(BoundBaseToPushModule, () => {
  it("registers expected imports and providers", () => {
    expect.hasAssertions();

    const providers = Reflect.getMetadata(
      "providers",
      BoundBaseToPushModule,
    ) as undefined | unknown[];

    expectModuleImports(BoundBaseToPushModule, LoggerModule, ProcessesModule);

    expect(providers).toContain(BoundBaseToPushCommand);
    expect(providers).toContain(BoundBaseToPushService);
  });
});
