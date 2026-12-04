import { describe, expect, it } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { buildProcessesTestingModule } from "../../../testing/fake-processes/fake-processes.utilities";
import { ExecutionService } from "../execution/execution.service";

import { GithubService } from "./github.service";

describe(GithubService, () => {
  it("resolves with its dependencies", async () => {
    expect.hasAssertions();

    const { instance } = await buildTestingModule(GithubService, {
      mocks: [ExecutionService],
    });

    expect(instance).toBeInstanceOf(GithubService);
  });

  describe("downloadRunArtifact", () => {
    it("downloads the named artifact into the directory", async () => {
      expect.hasAssertions();

      const { fake, instance } =
        await buildProcessesTestingModule(GithubService);

      instance.downloadRunArtifact("42", "baseline", "dist/out");

      expect(fake.commands).toStrictEqual([
        "gh run download 42 --name=baseline --dir=dist/out",
      ]);
    });
  });
});
