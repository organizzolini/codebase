// Loaded here so that a cold import on a busy runner is not charged to the
// first test's timeout. `vi.resetModules` leaves installed packages loaded.
import "@nestjs/common";
import "@nestjs/config";
import "@nestjs/core";
import "zod";
import { createMock } from "@golevelup/ts-vitest";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import type { CopyDataModule } from "../src/modules/helm-releases/modules/cluster-jobs/modules/copy-data/copy-data.module";
import type { GrowVolumeModule } from "../src/modules/helm-releases/modules/cluster-jobs/modules/grow-volume/grow-volume.module";
import type { IngestDataModule } from "../src/modules/helm-releases/modules/cluster-jobs/modules/ingest-data/ingest-data.module";
import type { HelmLintModule } from "../src/modules/helm-releases/modules/helm-lint/helm-lint.module";
import type { HelmRenderModule } from "../src/modules/helm-releases/modules/helm-render/helm-render.module";
import type { LandCommitModule } from "../src/modules/land-commit/land-commit.module";
import type { PushImagesModule } from "../src/modules/push-images/push-images.module";
import type { LinkPackagesModule } from "../src/modules/release-group/modules/link-packages/link-packages.module";
import type { PublishPackagesModule } from "../src/modules/release-group/modules/publish-packages/publish-packages.module";
import type { TagCodebaseModule } from "../src/modules/tag-codebase/tag-codebase.module";
import type { TagPackagesModule } from "../src/modules/tag-packages/tag-packages.module";
import type { VersionPackagesModule } from "../src/modules/version-packages/version-packages.module";
import type { LoggerService } from "@codebase/observability";

type CommandFactoryRun = (
  module: unknown,
  options: {
    bufferLogs: boolean;
    logger: unknown;
    serviceErrorHandler?: (error: Error) => void;
  },
) => Promise<void>;

const run = vi.fn<CommandFactoryRun>().mockResolvedValue(undefined);
const loggerServiceMock = createMock<LoggerService>();
const tagCodebaseModuleMock = createMock<TagCodebaseModule>();
const versionPackagesModuleMock = createMock<VersionPackagesModule>();
const pushImagesModuleMock = createMock<PushImagesModule>();
const tagPackagesModuleMock = createMock<TagPackagesModule>();
const publishPackagesModuleMock = createMock<PublishPackagesModule>();
const helmLintModuleMock = createMock<HelmLintModule>();
const helmRenderModuleMock = createMock<HelmRenderModule>();
const ingestDataModuleMock = createMock<IngestDataModule>();
const growVolumeModuleMock = createMock<GrowVolumeModule>();
const copyDataModuleMock = createMock<CopyDataModule>();
const landCommitModuleMock = createMock<LandCommitModule>();
const linkPackagesModuleMock = createMock<LinkPackagesModule>();

vi.mock("nest-commander", () => ({
  CommandFactory: {
    run,
  },
  CommandRunner: class CommandRunner {
    public async run(): Promise<void> {
      await Promise.resolve();
    }
  },
}));

vi.mock("@codebase/observability", () => ({
  // `deployment.module` imports `LoggerModule` from the same specifier, so the mock
  // has to stand in for the whole package, not just the service.
  LoggerModule: function LoggerModule() {},
  LoggerService: function LoggerService() {
    return loggerServiceMock;
  },
}));

// Mocked so that bootstrapping never reaches the real commands, which extend a
// `nest-commander` class this suite has replaced.

vi.mock("../src/modules/tag-codebase/tag-codebase.module", () => ({
  TagCodebaseModule: function TagCodebaseModule() {
    return tagCodebaseModuleMock;
  },
}));

vi.mock(
  "../src/modules/helm-releases/modules/helm-lint/helm-lint.module",
  () => ({
    HelmLintModule: function HelmLintModule() {
      return helmLintModuleMock;
    },
  }),
);

vi.mock(
  "../src/modules/helm-releases/modules/cluster-jobs/modules/ingest-data/ingest-data.module",
  () => ({
    IngestDataModule: function IngestDataModule() {
      return ingestDataModuleMock;
    },
  }),
);

vi.mock(
  "../src/modules/helm-releases/modules/cluster-jobs/modules/grow-volume/grow-volume.module",
  () => ({
    GrowVolumeModule: function GrowVolumeModule() {
      return growVolumeModuleMock;
    },
  }),
);

vi.mock(
  "../src/modules/helm-releases/modules/cluster-jobs/modules/copy-data/copy-data.module",
  () => ({
    CopyDataModule: function CopyDataModule() {
      return copyDataModuleMock;
    },
  }),
);

vi.mock(
  "../src/modules/helm-releases/modules/helm-render/helm-render.module",
  () => ({
    HelmRenderModule: function HelmRenderModule() {
      return helmRenderModuleMock;
    },
  }),
);

vi.mock(
  "../src/modules/release-group/modules/link-packages/link-packages.module",
  () => ({
    LinkPackagesModule: function LinkPackagesModule() {
      return linkPackagesModuleMock;
    },
  }),
);

vi.mock(
  "../src/modules/release-group/modules/publish-packages/publish-packages.module",
  () => ({
    PublishPackagesModule: function PublishPackagesModule() {
      return publishPackagesModuleMock;
    },
  }),
);

vi.mock("../src/modules/land-commit/land-commit.module", () => ({
  LandCommitModule: function LandCommitModule() {
    return landCommitModuleMock;
  },
}));

vi.mock("../src/modules/push-images/push-images.module", () => ({
  PushImagesModule: function PushImagesModule() {
    return pushImagesModuleMock;
  },
}));

vi.mock("../src/modules/tag-packages/tag-packages.module", () => ({
  TagPackagesModule: function TagPackagesModule() {
    return tagPackagesModuleMock;
  },
}));

vi.mock("../src/modules/version-packages/version-packages.module", () => ({
  VersionPackagesModule: function VersionPackagesModule() {
    return versionPackagesModuleMock;
  },
}));

describe("main bootstrap", () => {
  const originalExitCode = process.exitCode;

  beforeEach(() => {
    run.mockClear();
    loggerServiceMock.setContext.mockClear();
    loggerServiceMock.error.mockClear();
    process.exitCode = undefined;
    vi.resetModules();
  });

  afterEach(() => {
    process.exitCode = originalExitCode;
  });

  it("runs the command factory with a configured logger", async () => {
    expect.hasAssertions();

    await import("../src/deployment.main");

    expect(loggerServiceMock.setContext).toHaveBeenCalledWith("CommandFactory");
    expect(run).toHaveBeenCalledTimes(1);

    const firstCall = run.mock.calls[0];

    expect(firstCall).toBeDefined();
    expect(firstCall?.[1]).toStrictEqual(
      expect.objectContaining({ bufferLogs: true }),
    );
  });

  it("exits non-zero and logs when a command throws", async () => {
    expect.hasAssertions();

    await import("../src/deployment.main");

    const serviceErrorHandler = run.mock.calls[0]?.[1].serviceErrorHandler;

    if (serviceErrorHandler === undefined) {
      throw new Error("serviceErrorHandler is undefined");
    }

    const error = new Error("💥 command exploded");
    serviceErrorHandler(error);

    expect(process.exitCode).toBe(1);
    expect(loggerServiceMock.error).toHaveBeenCalledWith(
      error.message,
      error.stack,
    );
  });
});
