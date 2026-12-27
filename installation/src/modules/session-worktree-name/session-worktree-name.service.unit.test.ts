import { createMock } from "@golevelup/ts-vitest";
import { beforeAll, describe, expect, it } from "vitest";

import { ExecutionService } from "@codebase/processes";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { SessionWorktreeNameService } from "./session-worktree-name.service";

const moduleOptions = {
  providers: [
    {
      provide: ExecutionService,
      useValue: createMock<ExecutionService>({
        execute: () => ({ status: 1, stderr: "", stdout: "", timedOut: false }),
      }),
    },
  ],
};

describe(SessionWorktreeNameService, () => {
  let service: SessionWorktreeNameService;

  beforeAll(async () => {
    const built = await buildTestingModule(
      SessionWorktreeNameService,
      moduleOptions,
    );

    service = built.instance;
  });

  it("resolves with its dependencies", async () => {
    expect.hasAssertions();

    const { instance } = await buildTestingModule(
      SessionWorktreeNameService,
      moduleOptions,
    );

    expect(instance).toBeInstanceOf(SessionWorktreeNameService);
  });

  it("finds nothing to judge without git", () => {
    expect(service.findViolations()).toStrictEqual([]);
  });
});
