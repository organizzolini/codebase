import { beforeAll, describe, expect, it } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { PatternsService } from "./patterns.service";

describe(PatternsService, () => {
  let service: PatternsService;

  beforeAll(async () => {
    ({ instance: service } = await buildTestingModule(PatternsService));
  });

  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(PatternsService);

    expect(instance).toBeInstanceOf(PatternsService);
  });

  describe("matchesDirectoryPattern", () => {
    it("lets a wildcard stand for exactly one folder", () => {
      expect(
        service.matchesDirectoryPattern({
          directory: "projects/caelundas",
          pattern: "projects/*",
        }),
      ).toBe(true);
      expect(
        service.matchesDirectoryPattern({
          directory: "projects/a/b",
          pattern: "projects/*",
        }),
      ).toBe(false);
    });

    it("lets a double wildcard stand for any number of folders, none included", () => {
      for (const directory of [
        "projects",
        "projects/caelundas",
        "projects/ic-suite/conformetry",
      ]) {
        expect(
          service.matchesDirectoryPattern({
            directory,
            pattern: "projects/**",
          }),
        ).toBe(true);
      }

      expect(
        service.matchesDirectoryPattern({
          directory: "packages",
          pattern: "projects/**",
        }),
      ).toBe(false);
    });

    it("matches a literal pattern only against itself", () => {
      expect(
        service.matchesDirectoryPattern({
          directory: "projects",
          pattern: "projects",
        }),
      ).toBe(true);
      expect(
        service.matchesDirectoryPattern({
          directory: "packages",
          pattern: "projects",
        }),
      ).toBe(false);
    });

    it("treats regular-expression characters in a segment literally", () => {
      expect(
        service.matchesDirectoryPattern({
          directory: "projectsX",
          pattern: "projects.",
        }),
      ).toBe(false);
    });
  });

  describe("staticDirectoryPrefix", () => {
    it("stops at the first wildcard segment", () => {
      expect(service.staticDirectoryPrefix("projects/*/*")).toBe("projects");
      expect(service.staticDirectoryPrefix("projects")).toBe("projects");
    });

    it.each([
      ["src/hooks/use-+([a-z0-9-])", "src/hooks"],
      ["src/components/!(ui)/index.ts", "src/components"],
      ["src/@(a|b)/*", "src"],
      ["src/*(a)/x", "src"],
      ["src/?(a)/x", "src"],
      ["src/[ab]/x", "src"],
      ["src/a?/x", "src"],
    ])(
      "stops %s at its first glob segment, extended globs included",
      (pattern, expected) => {
        expect(service.staticDirectoryPrefix(pattern)).toBe(expected);
      },
    );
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
  });

  it("matches * as part of one folder and ** as any number", () => {
    expect(
      service.matchesDirectoryPattern({
        directory: "src/a/b/hooks",
        pattern: "src/**/hooks",
      }),
    ).toBe(true);
  });
});
