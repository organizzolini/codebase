import fs from "node:fs";
import path from "node:path";

import { ConfigService } from "@nestjs/config";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { expectLoggerContext } from "@codebase/observability/testing";
import { createTemporaryDirectory, writeFileTree } from "@codebase/testing";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { TEMPORARY_ROOT } from "../../../testing/mocks";

import { TagImagesCommand } from "./tag-images.command";
import { TagImagesService } from "./tag-images.service";

const API_VALUES =
  "projects/caelundas/caelundas-api/infrastructure/helm-values.yaml";

const CLI_VALUES =
  "projects/caelundas/caelundas-cli/infrastructure/helm-values.yaml";

const WEB_VALUES =
  "projects/caelundas/caelundas-web/infrastructure/helm-values.yaml";

describe(TagImagesCommand, () => {
  let workspace: string;

  const moduleOptions = { mocks: [TagImagesService] };
  const originalExitCode = process.exitCode;

  /** Runs the command. */
  const runCommand = async (): Promise<void> => {
    const { module } = await buildTestingModule(TagImagesCommand, {
      providers: [
        TagImagesService,
        { provide: ConfigService, useValue: new ConfigService() },
      ],
    });
    const subject = await module.resolve(TagImagesCommand);

    await subject.run();
  };

  beforeEach(() => {
    process.exitCode = undefined;
    workspace = createTemporaryDirectory("workspace", TEMPORARY_ROOT);
    vi.spyOn(process, "cwd").mockReturnValue(workspace);
    writeFileTree(workspace, {
      [API_VALUES]:
        "image:\n  repository: ghcr.io/organizzolini/caelundas-api\n",
      [CLI_VALUES]:
        "image:\n  repository: ghcr.io/organizzolini/caelundas-cli\n",
      "projects/caelundas/caelundas-api/package.json": '{"version":"0.0.4"}',
      "projects/caelundas/caelundas-cli/package.json": '{"version":"1.2.3"}',
      "projects/caelundas/caelundas-web/package.json": '{"version":"0.1.0"}',
      [WEB_VALUES]:
        "image:\n  repository: ghcr.io/organizzolini/caelundas-web\n",
    });
    vi.spyOn(console, "info").mockReturnValue(undefined);
    vi.spyOn(console, "error").mockReturnValue(undefined);
  });

  afterEach(() => {
    process.exitCode = originalExitCode;
  });

  it("resolves with its dependencies", async () => {
    expect.hasAssertions();

    const { instance } = await buildTestingModule(
      TagImagesCommand,
      moduleOptions,
    );

    expect(instance).toBeInstanceOf(TagImagesCommand);
  });

  it("sets logger context", async () => {
    expect.hasAssertions();

    await expectLoggerContext(TagImagesCommand, moduleOptions);
  });

  it("tags every image with its own version and exits 0", async () => {
    expect.hasAssertions();

    await runCommand();

    expect(fs.readFileSync(path.join(workspace, CLI_VALUES), "utf8")).toBe(
      "image:\n  repository: ghcr.io/organizzolini/caelundas-cli\n  tag: 1.2.3\n",
    );
    expect(process.exitCode).toBeUndefined();
  });

  it("exits 1 and says why when a project has no release version", async () => {
    expect.hasAssertions();

    fs.writeFileSync(
      path.join(workspace, "projects/caelundas/caelundas-api/package.json"),
      "{}",
    );

    await runCommand();

    expect(console.error).toHaveBeenCalledExactlyOnceWith(
      `❌ "${API_VALUES}: undefined" is not a release version`,
    );
    expect(process.exitCode).toBe(1);
  });
});
