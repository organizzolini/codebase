import { InstanceDiscoveryModule } from "@conformetry/core";
import { beforeAll, describe, expect, it } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { PatternsService } from "./patterns.service";

describe(PatternsService, () => {
  let service: PatternsService;

  beforeAll(async () => {
    ({ instance: service } = await buildTestingModule(PatternsService, {
      imports: [InstanceDiscoveryModule],
    }));
  });

  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(PatternsService, {
      imports: [InstanceDiscoveryModule],
    });

    expect(instance).toBeInstanceOf(PatternsService);
  });

  describe("assertDirectoryAllowed", () => {
    const allowedDirectories = { enforced: true, patterns: ["src/widgets/*"] };

    it("admits a directory a pattern matches and any when unenforced", () => {
      service.assertDirectoryAllowed({
        allowedDirectories,
        directory: "/w/src/widgets/a",
        generatorName: "widget",
        workspaceRoot: "/w",
      });
      service.assertDirectoryAllowed({
        allowedDirectories: { enforced: false, patterns: [] },
        directory: "/w/elsewhere",
        generatorName: "widget",
        workspaceRoot: "/w",
      });

      expect(true).toBe(true);
    });

    it("refuses a directory no pattern matches", () => {
      expect(() => {
        service.assertDirectoryAllowed({
          allowedDirectories,
          directory: "/w/elsewhere",
          generatorName: "widget",
          workspaceRoot: "/w",
        });
      }).toThrow("Allowed directories: src/widgets/*");
    });

    it("matches ** as any number of folders", () => {
      service.assertDirectoryAllowed({
        allowedDirectories: { enforced: true, patterns: ["src/**/hooks"] },
        directory: "/w/src/a/b/hooks",
        generatorName: "widget",
        workspaceRoot: "/w",
      });

      expect(true).toBe(true);
    });
  });
});
