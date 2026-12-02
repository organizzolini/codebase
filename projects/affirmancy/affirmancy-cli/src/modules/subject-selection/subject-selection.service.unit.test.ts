import { DataSource } from "typeorm";
import { describe, expect, it } from "vitest";

import { expectLoggerContext } from "@codebase/observability/testing";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { SubjectSelectionService } from "./subject-selection.service";

const moduleOptions = { mocks: [DataSource] };

/** What the service does with a database is the integration test's business; this proves it wires. */
describe(SubjectSelectionService, () => {
  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(
      SubjectSelectionService,
      moduleOptions,
    );

    expect(instance).toBeInstanceOf(SubjectSelectionService);
  });

  it("sets logger context", async () => {
    expect.hasAssertions();

    await expectLoggerContext(SubjectSelectionService, moduleOptions);
  });
});
