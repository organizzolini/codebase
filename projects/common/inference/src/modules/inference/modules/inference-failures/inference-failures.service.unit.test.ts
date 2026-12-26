import { beforeAll, describe, expect, it } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { InferenceFailuresService } from "./inference-failures.service";

describe(InferenceFailuresService, () => {
  let service: InferenceFailuresService;

  beforeAll(async () => {
    ({ instance: service } = await buildTestingModule(
      InferenceFailuresService,
    ));
  });

  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(InferenceFailuresService);

    expect(instance).toBeInstanceOf(InferenceFailuresService);
  });

  describe("isServerFailure", () => {
    it.each([
      [{ status: 503 }, true],
      [{ response: { status: 500 } }, true],
      [{ status: 429 }, false],
      [{ status: 400 }, false],
      [new Error("no status"), false],
      ["text", false],
      [null, false],
    ])("reads %j as %s", (error, expected) => {
      expect(service.isServerFailure(error)).toBe(expected);
    });
  });
});
