import { describe, expect, it } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { InstanceDiscoveryDirectoriesService } from "./instance-discovery-directories.service";

describe(InstanceDiscoveryDirectoriesService, () => {
  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(
      InstanceDiscoveryDirectoriesService,
    );

    expect(instance).toBeInstanceOf(InstanceDiscoveryDirectoriesService);
  });

  describe("matchesDirectoryPattern", () => {
    it("lets a wildcard stand for exactly one folder", async () => {
      const { instance: service } = await buildTestingModule(
        InstanceDiscoveryDirectoriesService,
      );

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

    it("lets a double wildcard stand for any number of folders, none included", async () => {
      const { instance: service } = await buildTestingModule(
        InstanceDiscoveryDirectoriesService,
      );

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

    it("matches a literal pattern only against itself", async () => {
      const { instance: service } = await buildTestingModule(
        InstanceDiscoveryDirectoriesService,
      );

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

    it("treats regular-expression characters in a segment literally", async () => {
      const { instance: service } = await buildTestingModule(
        InstanceDiscoveryDirectoriesService,
      );

      expect(
        service.matchesDirectoryPattern({
          directory: "projectsX",
          pattern: "projects.",
        }),
      ).toBe(false);
    });
  });

  describe("staticDirectoryPrefix", () => {
    it("stops at the first wildcard segment", async () => {
      const { instance: service } = await buildTestingModule(
        InstanceDiscoveryDirectoriesService,
      );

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
      async (pattern, expected) => {
        const { instance: service } = await buildTestingModule(
          InstanceDiscoveryDirectoriesService,
        );

        expect(service.staticDirectoryPrefix(pattern)).toBe(expected);
      },
    );
  });
});
