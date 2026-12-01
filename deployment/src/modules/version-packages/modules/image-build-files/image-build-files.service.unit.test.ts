import fs from "node:fs";
import path from "node:path";

import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import {
  createTemporaryDirectory,
  FakeProcessRunner,
  succeeded,
  writeFileTree,
} from "@codebase/testing";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { TEMPORARY_ROOT } from "../../../../../testing/mocks";
import { ProcessRunnerService } from "../../../process-runner/process-runner.service";
import { ReleaseGroupService } from "../../../release-group/release-group.service";

import { ImageBuildFilesService } from "./image-build-files.service";

import type { CapturedProcess } from "../../../process-runner/process-runner.types";
import type { ScriptedAnswer } from "@codebase/testing";

const API = { project: "caelundas-api", root: "projects/caelundas/api" };
const PACKAGE = { project: "codometer-core", root: "projects/ic-suite/core" };

const TAGS = "git tag --list caelundas-api@* --sort=-v:refname";
const LOG =
  "git log -1 --format=%H caelundas-api@0.0.4..HEAD -- infrastructure/docker/application";

describe(ImageBuildFilesService, () => {
  let reportLines: string[];
  let workspace: string;

  /** Builds the service over a scripted git and a two-member release group. */
  const createService = async (
    script: Record<string, ScriptedAnswer<CapturedProcess>>,
    version = "0.0.4",
  ): Promise<ImageBuildFilesService> => {
    const { module } = await buildTestingModule(ImageBuildFilesService, {
      providers: [
        {
          provide: ProcessRunnerService,
          useValue: new FakeProcessRunner(script),
        },
        {
          provide: ReleaseGroupService,
          useValue: {
            readGroup: (): unknown[] => [API, PACKAGE],
            readManifest: (root: string): { version: string } => ({
              version: root === API.root ? version : "1.0.0",
            }),
          },
        },
      ],
    });

    return module.resolve(ImageBuildFilesService);
  };

  beforeEach(() => {
    reportLines = [];
    workspace = createTemporaryDirectory("workspace", TEMPORARY_ROOT);
    vi.spyOn(process, "cwd").mockReturnValue(workspace);
    vi.spyOn(console, "info").mockImplementation((line: unknown): void => {
      reportLines.push(String(line));
    });
    writeFileTree(workspace, {
      [`${API.root}/infrastructure/docker-compose.yml`]: "services: {}\n",
      [`${API.root}/package.json`]:
        '{\n  "name": "api",\n  "version": "0.0.4"\n}\n',
      [`${PACKAGE.root}/package.json`]: '{ "version": "1.0.0" }\n',
    });
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("resolves with its dependencies", async () => {
    expect.hasAssertions();

    const { instance } = await buildTestingModule(ImageBuildFilesService, {
      mocks: [ProcessRunnerService, ReleaseGroupService],
    });

    expect(instance).toBeInstanceOf(ImageBuildFilesService);
  });

  it("patch-bumps an image whose shared build files changed, keeping the manifest's formatting", async () => {
    expect.hasAssertions();

    const service = await createService({
      [LOG]: succeeded("abc123\n"),
      [TAGS]: succeeded("caelundas-api@0.0.4\ncaelundas-api@0.0.3\n"),
    });

    expect(service.run()).toBe(1);
    expect(
      fs.readFileSync(path.join(workspace, API.root, "package.json"), "utf8"),
    ).toBe('{\n  "name": "api",\n  "version": "0.0.5"\n}\n');
    expect(reportLines).toStrictEqual([
      "🐳 caelundas-api 0.0.4 → 0.0.5: the image build files changed since caelundas-api@0.0.4",
    ]);
  });

  it("leaves an image alone when no commit touched the build files", async () => {
    expect.hasAssertions();

    const service = await createService({
      [LOG]: succeeded(""),
      [TAGS]: succeeded("caelundas-api@0.0.4\n"),
    });

    expect(service.run()).toBe(0);
  });

  it("leaves an image Nx already versioned past its last tag", async () => {
    expect.hasAssertions();

    const service = await createService(
      { [TAGS]: succeeded("caelundas-api@0.0.4\n") },
      "0.0.5",
    );

    expect(service.run()).toBe(0);
  });

  it("leaves a project that was never tagged", async () => {
    expect.hasAssertions();

    const service = await createService({ [TAGS]: succeeded("") });

    expect(service.run()).toBe(0);
  });

  it("leaves a package that builds no image", async () => {
    expect.hasAssertions();

    fs.rmSync(path.join(workspace, API.root, "infrastructure"), {
      recursive: true,
    });

    const service = await createService({
      [TAGS]: succeeded("caelundas-api@0.0.4\n"),
    });

    expect(service.run()).toBe(0);
  });

  it("fails when the manifest has no version line to rewrite", async () => {
    expect.hasAssertions();

    fs.writeFileSync(path.join(workspace, API.root, "package.json"), "{}\n");

    const service = await createService({
      [LOG]: succeeded("abc123\n"),
      [TAGS]: succeeded("caelundas-api@0.0.4\n"),
    });

    expect(() => service.run()).toThrow(
      "❌ Cannot find the version of caelundas-api to bump",
    );
  });
});
