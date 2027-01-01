import path from "node:path";

import semanticRelease from "semantic-release";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { ExecutionService } from "@codebase/processes";
import { createTemporaryDirectory, writeFileTree } from "@codebase/testing";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { TEMPORARY_ROOT } from "../../../../../testing/mocks";

import { RELEASE_CONFIGURATION_PATH } from "./semantic-release.constants";
import { SemanticReleaseService } from "./semantic-release.service";

vi.mock("semantic-release", () => ({
  default: vi.fn<() => Promise<false>>(),
}));

const CONFIGURATION = `module.exports = {
  branches: ["main"],
  plugins: [
    "@semantic-release/commit-analyzer",
    ["@semantic-release/release-notes-generator", { preset: "angular" }],
  ],
  repositoryUrl: "https://example.com/codebase.git",
  tagFormat: "v\${version}",
};
`;

describe(SemanticReleaseService, () => {
  const release = vi.mocked(semanticRelease);
  let workspace: string;

  /** Builds the service, over a workspace holding `configuration`. */
  const buildService = async (): Promise<SemanticReleaseService> => {
    const { instance } = await buildTestingModule(SemanticReleaseService, {
      providers: [ExecutionService],
    });

    return instance;
  };

  beforeEach(() => {
    release.mockReset();
    release.mockResolvedValue(false);
    workspace = createTemporaryDirectory("workspace", TEMPORARY_ROOT);
    writeFileTree(workspace, { [RELEASE_CONFIGURATION_PATH]: CONFIGURATION });
    vi.spyOn(process, "cwd").mockReturnValue(workspace);
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(SemanticReleaseService, {
      providers: [ExecutionService],
    });

    expect(instance).toBeInstanceOf(SemanticReleaseService);
  });

  it("asks for a dry run over the repository's own configuration", async () => {
    expect.hasAssertions();

    const service = await buildService();

    await service.readNextRelease();

    const [options, environment] = release.mock.calls[0] ?? [];

    expect(options).toStrictEqual({
      branches: ["main"],
      dryRun: true,
      plugins: [
        "@semantic-release/commit-analyzer",
        ["@semantic-release/release-notes-generator", { preset: "angular" }],
      ],
      repositoryUrl: "https://example.com/codebase.git",
      tagFormat: "v${version}",
    });
    expect(environment).toMatchObject({
      cwd: workspace,
      env: {
        GIT_CONFIG_KEY_0: `url.${workspace}.insteadOf`,
        GIT_CONFIG_VALUE_0: "https://example.com/codebase.git",
      },
    });
  });

  it("returns the next version and its notes", async () => {
    expect.hasAssertions();

    release.mockResolvedValue({
      commits: [],
      lastRelease: {
        channels: [],
        gitHead: "a",
        gitTag: "v1.0.0",
        name: "v1.0.0",
        version: "1.0.0",
      },
      nextRelease: {
        channel: "latest",
        gitHead: "b",
        gitTag: "v1.1.0",
        name: "v1.1.0",
        notes: "## 1.1.0",
        type: "minor",
        version: "1.1.0",
      },
      releases: [],
    });

    const service = await buildService();

    await expect(service.readNextRelease()).resolves.toStrictEqual({
      notes: "## 1.1.0",
      version: "1.1.0",
    });
  });

  it("returns nothing when no commit asks for a release", async () => {
    expect.hasAssertions();

    const service = await buildService();

    await expect(service.readNextRelease()).resolves.toBeUndefined();
  });

  it("throws what semantic-release threw", async () => {
    expect.hasAssertions();

    release.mockRejectedValue(new Error("no tags"));

    const service = await buildService();

    await expect(service.readNextRelease()).rejects.toThrow("no tags");
  });

  it("lists every failure an aggregate gathers", async () => {
    expect.hasAssertions();

    release.mockRejectedValue(
      new AggregateError(
        [new Error("no token"), new Error("no rules")],
        "release failed",
      ),
    );

    const service = await buildService();

    await expect(service.readNextRelease()).rejects.toThrow(
      "no token\nno rules",
    );
  });

  it("throws when the configuration is missing", async () => {
    expect.hasAssertions();

    vi.spyOn(process, "cwd").mockReturnValue(path.join(workspace, "elsewhere"));

    const service = await buildService();

    await expect(service.readNextRelease()).rejects.toThrow(
      "release.config.cjs",
    );
    expect(release).not.toHaveBeenCalled();
  });

  it("throws when the configuration names no plugins", async () => {
    expect.hasAssertions();

    writeFileTree(workspace, {
      [RELEASE_CONFIGURATION_PATH]: 'module.exports = { branches: ["main"] };',
    });

    const service = await buildService();

    await expect(service.readNextRelease()).rejects.toThrow("plugins");
    expect(release).not.toHaveBeenCalled();
  });
});
