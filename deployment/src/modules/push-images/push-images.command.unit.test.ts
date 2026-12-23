import fs from "node:fs";
import path from "node:path";

import { ConfigService } from "@nestjs/config";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { expectLoggerContext } from "@codebase/observability/testing";
import { ExecutionService } from "@codebase/processes";
import { buildProcessesTestingModule } from "@codebase/processes/testing";
import {
  createTemporaryDirectory,
  failed,
  succeeded,
  writeFileTree,
} from "@codebase/testing";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { scriptCommands, TEMPORARY_ROOT } from "../../../testing/mocks";
import { MainTipService } from "../main-tip/main-tip.service";

import { ImageInputsService } from "./modules/image-inputs/image-inputs.service";
import { PushImagesCommand } from "./push-images.command";
import { PushImagesService } from "./push-images.service";

const API_VALUES =
  "projects/caelundas/caelundas-api/infrastructure/helm-values.yaml";

const CLI_VALUES =
  "projects/caelundas/caelundas-cli/infrastructure/helm-values.yaml";

const WEB_VALUES =
  "projects/caelundas/caelundas-web/infrastructure/helm-values.yaml";

describe(PushImagesCommand, () => {
  let workspace: string;

  const moduleOptions = {
    mocks: [PushImagesService],
    providers: [ExecutionService],
  };
  const originalExitCode = process.exitCode;

  /** Runs the command over a full or empty registry, pushes exiting `pushStatus`. */
  const runCommand = async (
    pushStatus = 0,
    registryHolds = true,
  ): Promise<void> => {
    const answer = registryHolds ? succeeded() : failed();
    const script = Object.fromEntries(
      ["caelundas-api:0.0.4", "caelundas-cli:1.2.3", "caelundas-web:0.1.0"].map(
        (image) => [
          `docker buildx imagetools inspect ghcr.io/organizzolini/${image}`,
          answer,
        ],
      ),
    );

    const { fake, module } = await buildProcessesTestingModule(
      PushImagesCommand,
      {
        providers: [
          ImageInputsService,
          MainTipService,
          PushImagesService,
          { provide: ConfigService, useValue: new ConfigService() },
        ],
      },
    );

    scriptCommands(fake, {
      ...script,
      "pnpm exec nx run *": { status: pushStatus },
    });

    const subject = await module.resolve(PushImagesCommand);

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
      "projects/caelundas/caelundas-api/project.json":
        '{"tags": ["container:image"]}',
      "projects/caelundas/caelundas-cli/package.json": '{"version":"1.2.3"}',
      "projects/caelundas/caelundas-cli/project.json":
        '{"tags": ["container:image"]}',
      "projects/caelundas/caelundas-web/package.json": '{"version":"0.1.0"}',
      "projects/caelundas/caelundas-web/project.json":
        '{"tags": ["container:image"]}',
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
      PushImagesCommand,
      moduleOptions,
    );

    expect(instance).toBeInstanceOf(PushImagesCommand);
  });

  it("sets logger context", async () => {
    expect.hasAssertions();

    await expectLoggerContext(PushImagesCommand, moduleOptions);
  });

  it("tags every image with its own version and exits 0", async () => {
    expect.hasAssertions();

    await runCommand();

    expect(fs.readFileSync(path.join(workspace, CLI_VALUES), "utf8")).toBe(
      "image:\n  repository: ghcr.io/organizzolini/caelundas-cli\n  tag: 1.2.3\n",
    );
    expect(process.exitCode).toBe(0);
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

  it("exits with the push's code when a push fails", async () => {
    expect.hasAssertions();

    await runCommand(2, false);

    expect(process.exitCode).toBe(2);
  });
});
