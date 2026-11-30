import fs from "node:fs";
import path from "node:path";

import { ConfigService } from "@nestjs/config";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { createTemporaryDirectory, writeFileTree } from "@codebase/testing";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { TEMPORARY_ROOT } from "../../../testing/mocks";
import { MainTipService } from "../main-tip/main-tip.service";
import { ProcessRunnerService } from "../process-runner/process-runner.service";
import { TagPackagesService } from "../tag-packages/tag-packages.service";

import { ImageBuildFilesService } from "./modules/image-build-files/image-build-files.service";
import { VersionPackagesService } from "./version-packages.service";

describe(VersionPackagesService, () => {
  const moduleOptions = {
    mocks: [
      ConfigService,
      ImageBuildFilesService,
      MainTipService,
      ProcessRunnerService,
      TagPackagesService,
    ],
  };

  /** Builds the service with a release that exits with `releaseStatus`. */
  const build = async (
    releaseStatus: number,
  ): Promise<{
    imageBuildFiles: ImageBuildFilesService;
    service: VersionPackagesService;
  }> => {
    const { instance, module } = await buildTestingModule(
      VersionPackagesService,
      moduleOptions,
    );
    const configuration = module.get(ConfigService);
    const mainTip = module.get(MainTipService);
    const processRunner = module.get(ProcessRunnerService);

    vi.mocked(configuration.get).mockReturnValue("value");
    vi.mocked(mainTip.head).mockReturnValue("abc");
    vi.mocked(mainTip.hasMovedFrom).mockReturnValue(false);
    vi.mocked(processRunner.capture).mockReturnValue({
      status: 0,
      stderr: "",
      stdout: "",
    });
    vi.mocked(processRunner.stream).mockReturnValue(releaseStatus);
    vi.mocked(module.get(TagPackagesService).run).mockResolvedValue(0);

    return {
      imageBuildFiles: module.get(ImageBuildFilesService),
      service: instance,
    };
  };

  beforeEach(() => {
    const workspace = createTemporaryDirectory("workspace", TEMPORARY_ROOT);

    vi.spyOn(process, "cwd").mockReturnValue(workspace);
    writeFileTree(workspace, { ".nxignore": "dist/\n" });
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("resolves with its dependencies", async () => {
    expect.hasAssertions();

    const { instance } = await buildTestingModule(
      VersionPackagesService,
      moduleOptions,
    );

    expect(instance).toBeInstanceOf(VersionPackagesService);
  });

  it("bumps the images whose build files changed after a successful release", async () => {
    expect.hasAssertions();

    const { imageBuildFiles, service } = await build(0);

    await expect(service.run()).resolves.toBe(0);
    expect(imageBuildFiles.run).toHaveBeenCalledExactlyOnceWith();
  });

  it("bumps no image when the release failed, and returns its status", async () => {
    expect.hasAssertions();

    const { imageBuildFiles, service } = await build(3);

    await expect(service.run()).resolves.toBe(3);
    expect(imageBuildFiles.run).not.toHaveBeenCalled();
  });

  it("restores .nxignore after the release", async () => {
    expect.hasAssertions();

    const { service } = await build(0);

    await service.run();

    expect(fs.readFileSync(path.join(process.cwd(), ".nxignore"), "utf8")).toBe(
      "dist/\n",
    );
  });
});
