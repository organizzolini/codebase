import { ConfigService } from "@nestjs/config";
import { beforeAll, describe, expect, it } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { TaskDatabaseService } from "./task-database.service";

describe(TaskDatabaseService, () => {
  const moduleOptions = { mocks: [ConfigService] };
  let service: TaskDatabaseService;

  beforeAll(async () => {
    ({ instance: service } = await buildTestingModule(
      TaskDatabaseService,
      moduleOptions,
    ));
  });

  it("resolves with its dependencies", async () => {
    expect.hasAssertions();

    const { instance } = await buildTestingModule(
      TaskDatabaseService,
      moduleOptions,
    );

    expect(instance).toBeInstanceOf(TaskDatabaseService);
  });

  describe("schemaOf", () => {
    it("takes what follows the last -v of the name", () => {
      expect.hasAssertions();
      expect(service.schemaOf("/data/runner-vm-v3.db")).toBe("3.db");
    });

    it("ignores a -v in the directory", () => {
      expect.hasAssertions();
      expect(service.schemaOf("/data-v9/unversioned")).toBe("unversioned");
    });
  });
});
