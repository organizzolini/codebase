import { beforeAll, beforeEach, describe, expect, it, vi } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { ReadmeProjectsService } from "../../readme-projects.service";

import { CatalogManifestsService } from "./catalog-manifests.service";

import type { PackageManifest } from "./catalog-manifests.types";

/** Paths the mocked workspace says exist. */
const existingPaths = new Set<string>();

/** Directory names the mocked workspace returns for a read, by scope path. */
const scopeChildren = new Map<string, string[]>();

/** Names the mocked workspace treats as files rather than directories. */
const fileNames = new Set<string>();

/** What the mocked workspace hands back for a manifest read. */
let manifestDocument = "{}";

vi.mock("node:fs", () => ({
  existsSync: vi.fn<(target: string) => boolean>((target: string) =>
    existingPaths.has(target),
  ),
  readdirSync: vi.fn<
    (target: string) => { isDirectory: () => boolean; name: string }[]
  >((target: string) =>
    (scopeChildren.get(target) ?? []).map((name) => ({
      isDirectory: () => !fileNames.has(name),
      name,
    })),
  ),
  readFileSync: vi.fn<(target: string) => string>(() => manifestDocument),
}));

const moduleOptions = { providers: [ReadmeProjectsService] };

describe(CatalogManifestsService, () => {
  let service: CatalogManifestsService;

  beforeAll(async () => {
    const built = await buildTestingModule(
      CatalogManifestsService,
      moduleOptions,
    );

    service = built.instance;
  });

  beforeEach(() => {
    vi.clearAllMocks();
    existingPaths.clear();
    scopeChildren.clear();
    fileNames.clear();
    manifestDocument = "{}";
  });

  it("resolves with its dependencies", async () => {
    expect.hasAssertions();

    const { instance } = await buildTestingModule(
      CatalogManifestsService,
      moduleOptions,
    );

    expect(instance).toBeInstanceOf(CatalogManifestsService);
  });

  describe("resolveWorkspaceManifestPaths", () => {
    it("always names the root manifest first", () => {
      expect.hasAssertions();
      expect(service.resolveWorkspaceManifestPaths("/workspace")).toStrictEqual(
        ["/workspace/package.json"],
      );
    });

    it("names a project that sits directly in the workspace root", () => {
      expect.hasAssertions();

      scopeChildren.set("/workspace", [
        "validation",
        "documentation",
        "scripts",
      ]);
      existingPaths.add("/workspace/validation/package.json");

      expect(service.resolveWorkspaceManifestPaths("/workspace")).toStrictEqual(
        ["/workspace/package.json", "/workspace/validation/package.json"],
      );
    });

    it("skips hidden, installed, and grouping directories at the root", () => {
      expect.hasAssertions();

      scopeChildren.set("/workspace", [".nx", "node_modules", "projects"]);
      existingPaths.add("/workspace/.nx/package.json");
      existingPaths.add("/workspace/node_modules/package.json");
      existingPaths.add("/workspace/projects/package.json");

      expect(service.resolveWorkspaceManifestPaths("/workspace")).toStrictEqual(
        ["/workspace/package.json"],
      );
    });

    it("skips a root entry that is not a directory", () => {
      expect.hasAssertions();

      scopeChildren.set("/workspace", ["README.md"]);
      fileNames.add("README.md");
      existingPaths.add("/workspace/README.md/package.json");

      expect(service.resolveWorkspaceManifestPaths("/workspace")).toStrictEqual(
        ["/workspace/package.json"],
      );
    });

    it("names every project manifest under every grouping folder", () => {
      expect.hasAssertions();

      existingPaths.add("/workspace/projects");
      scopeChildren.set("/workspace/projects", ["observability", "notes"]);
      existingPaths.add("/workspace/projects/observability/package.json");

      expect(service.resolveWorkspaceManifestPaths("/workspace")).toStrictEqual(
        [
          "/workspace/package.json",
          "/workspace/projects/observability/package.json",
        ],
      );
    });

    it("skips a scope child that is not a directory", () => {
      expect.hasAssertions();

      existingPaths.add("/workspace/projects");
      existingPaths.add("/workspace/projects/README.md/package.json");
      scopeChildren.set("/workspace/projects", ["README.md"]);
      fileNames.add("README.md");

      expect(service.resolveWorkspaceManifestPaths("/workspace")).toStrictEqual(
        ["/workspace/package.json"],
      );
    });

    it("finds a manifest nested under a grouping folder that has none of its own", () => {
      expect.hasAssertions();

      existingPaths.add("/workspace/projects");
      scopeChildren.set("/workspace/projects", ["ic-suite"]);
      scopeChildren.set("/workspace/projects/ic-suite", ["codometer"]);
      scopeChildren.set("/workspace/projects/ic-suite/codometer", [
        "codometer-cli",
      ]);
      existingPaths.add(
        "/workspace/projects/ic-suite/codometer/codometer-cli/package.json",
      );
      scopeChildren.set(
        "/workspace/projects/ic-suite/codometer/codometer-cli",
        ["src"],
      );

      expect(service.resolveWorkspaceManifestPaths("/workspace")).toStrictEqual(
        [
          "/workspace/package.json",
          "/workspace/projects/ic-suite/codometer/codometer-cli/package.json",
        ],
      );
    });

    it("does not descend into hidden or installed directories inside a project folder", () => {
      expect.hasAssertions();

      existingPaths.add("/workspace/projects");
      scopeChildren.set("/workspace/projects", ["affirmancy"]);
      scopeChildren.set("/workspace/projects/affirmancy", [
        ".venv",
        "node_modules",
        "affirmancy-cli",
      ]);
      scopeChildren.set("/workspace/projects/affirmancy/.venv", ["lib"]);
      existingPaths.add(
        "/workspace/projects/affirmancy/.venv/lib/package.json",
      );
      scopeChildren.set("/workspace/projects/affirmancy/node_modules", [
        "installed",
      ]);
      existingPaths.add(
        "/workspace/projects/affirmancy/node_modules/installed/package.json",
      );
      existingPaths.add(
        "/workspace/projects/affirmancy/affirmancy-cli/package.json",
      );

      expect(service.resolveWorkspaceManifestPaths("/workspace")).toStrictEqual(
        [
          "/workspace/package.json",
          "/workspace/projects/affirmancy/affirmancy-cli/package.json",
        ],
      );
    });
  });

  describe("readManifest", () => {
    it("parses the manifest it read", () => {
      expect.hasAssertions();

      manifestDocument = '{"name":"logger"}';

      expect(service.readManifest("/workspace/package.json")).toStrictEqual({
        name: "logger",
      });
    });
  });

  describe("validateManifestDependencies", () => {
    /** Every violation one manifest produces, at the workspace root. */
    const validate = (manifest: PackageManifest): string[] =>
      service.validateManifestDependencies(
        `${process.cwd()}/projects/observability/package.json`,
        manifest,
      );

    it("passes a manifest that pins everything correctly", () => {
      expect.hasAssertions();
      expect(
        validate({
          dependencies: {
            "@codebase/observability": "workspace:*",
            zod: "catalog:",
          },
        }),
      ).toStrictEqual([]);
    });

    it("passes an external dependency pinned to a named catalog", () => {
      expect.hasAssertions();
      expect(
        validate({ dependencies: { "@nestjs/core": "catalog:ic-suite" } }),
      ).toStrictEqual([]);
    });

    it("names an external dependency pinned to a range after catalog:", () => {
      expect.hasAssertions();
      expect(
        validate({ dependencies: { zod: "catalog:^3.0.0" } }),
      ).toStrictEqual([
        "projects/observability/package.json -> dependencies.zod must use catalog: (found catalog:^3.0.0)",
      ]);
    });

    it("names an external dependency pinned to a range", () => {
      expect.hasAssertions();
      expect(validate({ dependencies: { zod: "^3.0.0" } })).toStrictEqual([
        "projects/observability/package.json -> dependencies.zod must use catalog: (found ^3.0.0)",
      ]);
    });

    it("names an internal dependency pinned to a range", () => {
      expect.hasAssertions();
      expect(
        validate({ devDependencies: { "@codebase/observability": "^1.0.0" } }),
      ).toStrictEqual([
        "projects/observability/package.json -> devDependencies.@codebase/observability must use workspace:* (found ^1.0.0)",
      ]);
    });

    it.each([
      "@callidescope/input",
      "@codebase/observability",
      "@codometer/input",
      "@coinagerie/interface",
      "@conformetry/interface",
      "@jimmypaolini/anything",
    ])("treats %s as internal", (dependencyName) => {
      expect.hasAssertions();
      expect(
        validate({ dependencies: { [dependencyName]: "workspace:*" } }),
      ).toStrictEqual([]);
    });

    it("checks all four dependency sections at once", () => {
      expect.hasAssertions();
      expect(
        validate({
          dependencies: { one: "1.0.0" },
          devDependencies: { two: "2.0.0" },
          optionalDependencies: { four: "4.0.0" },
          peerDependencies: { three: "3.0.0" },
        }),
      ).toStrictEqual([
        "projects/observability/package.json -> dependencies.one must use catalog: (found 1.0.0)",
        "projects/observability/package.json -> devDependencies.two must use catalog: (found 2.0.0)",
        "projects/observability/package.json -> peerDependencies.three must use catalog: (found 3.0.0)",
        "projects/observability/package.json -> optionalDependencies.four must use catalog: (found 4.0.0)",
      ]);
    });

    it("passes a manifest with no dependency sections at all", () => {
      expect.hasAssertions();
      expect(validate({ name: "logger" })).toStrictEqual([]);
    });
  });
});
