import { describe, expect, it } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { buildProcessesTestingModule } from "../../../testing/fake-processes/fake-processes.utilities";
import { ExecutionService } from "../execution/execution.service";

import { HelmService } from "./helm.service";

describe(HelmService, () => {
  it("resolves with its dependencies", async () => {
    expect.hasAssertions();

    const { instance } = await buildTestingModule(HelmService, {
      mocks: [ExecutionService],
    });

    expect(instance).toBeInstanceOf(HelmService);
  });

  describe("lint", () => {
    it("lints the chart strictly, streaming the output", async () => {
      expect.hasAssertions();

      const { fake, instance } = await buildProcessesTestingModule(HelmService);

      instance.lint(["chart", "--values", "v.yaml"]);

      expect(fake.commands).toStrictEqual([
        "helm lint --strict chart --values v.yaml",
      ]);
      expect(fake.calls[0]?.options).toStrictEqual({ output: "inherit" });
    });
  });

  describe("template", () => {
    it("writes the rendered release to the file", async () => {
      expect.hasAssertions();

      const { fake, instance } = await buildProcessesTestingModule(HelmService);

      instance.template("api", ["chart"], "out.yaml");

      expect(fake.commands).toStrictEqual(["helm template api chart"]);
      expect(fake.calls[0]?.options).toStrictEqual({
        output: { file: "out.yaml" },
      });
    });
  });
});
