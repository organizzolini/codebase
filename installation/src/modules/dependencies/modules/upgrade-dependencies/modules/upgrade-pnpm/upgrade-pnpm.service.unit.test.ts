import { beforeAll, beforeEach, describe, expect, it, vi } from "vitest";

import { ExecutionService } from "@codebase/processes";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { PackageManifestService } from "../package-manifest/package-manifest.service";

import { UpgradePnpmService } from "./upgrade-pnpm.service";

describe(UpgradePnpmService, () => {
  const moduleOptions = {
    mocks: [PackageManifestService, ExecutionService],
  };
  let service: UpgradePnpmService;
  let packageManifest: PackageManifestService;
  let execution: ExecutionService;

  beforeAll(async () => {
    const { module } = await buildTestingModule(
      UpgradePnpmService,
      moduleOptions,
    );

    service = await module.resolve(UpgradePnpmService);
    packageManifest = await module.resolve(PackageManifestService);
    execution = await module.resolve(ExecutionService);
    // The words of a failure are pure, so the mock answers with the real ones.
    vi.mocked(execution.stderrOf).mockImplementation((result) =>
      new ExecutionService().stderrOf(result),
    );
  });

  beforeEach(() => {
    vi.mocked(packageManifest.replace).mockReset();
    vi.mocked(execution.execute).mockReset();
  });

  it("resolves with its dependencies", async () => {
    expect.hasAssertions();

    const { instance } = await buildTestingModule(
      UpgradePnpmService,
      moduleOptions,
    );

    expect(instance).toBeInstanceOf(UpgradePnpmService);
  });

  it("pins the newest release once pnpm will switch to it", () => {
    expect.hasAssertions();

    vi.mocked(execution.execute)
      .mockReturnValueOnce({
        status: 0,
        stderr: "",
        stdout: "12.15.0\n",
        timedOut: false,
      })
      .mockReturnValueOnce({
        status: 0,
        stderr: "",
        stdout: "12.15.0\n",
        timedOut: false,
      });

    expect(service.upgrade()).toBe("pnpm 12.15.0");
    expect(packageManifest.replace).toHaveBeenCalledWith(
      "packageManager",
      "pnpm@12.15.0",
    );
  });

  it("throws when the newest release cannot be found", () => {
    expect.hasAssertions();

    vi.mocked(execution.execute).mockReturnValueOnce({
      status: 1,
      stderr: "offline",
      stdout: "",
      timedOut: false,
    });

    expect(() => service.upgrade()).toThrow("offline");
    expect(packageManifest.replace).not.toHaveBeenCalled();
  });

  it("throws when what it printed is not a version", () => {
    expect.hasAssertions();

    vi.mocked(execution.execute).mockReturnValueOnce({
      status: 0,
      stderr: "",
      stdout: "not a version",
      timedOut: false,
    });

    expect(() => service.upgrade()).toThrow("not a version");
  });

  it("throws when pnpm will not switch to the release", () => {
    expect.hasAssertions();

    vi.mocked(execution.execute)
      .mockReturnValueOnce({
        status: 0,
        stderr: "",
        stdout: "12.15.0",
        timedOut: false,
      })
      .mockReturnValueOnce({
        status: 1,
        stderr: "too new",
        stdout: "",
        timedOut: false,
      });

    expect(() => service.upgrade()).toThrow("too new");
  });

  it("names why pnpm never ran when it prints nothing", () => {
    expect.hasAssertions();

    vi.mocked(execution.execute).mockReturnValueOnce({
      failure: { code: "ENOENT", message: "spawnSync pnpm ENOENT" },
      status: 1,
      stderr: "",
      stdout: "",
      timedOut: false,
    });

    expect(() => service.upgrade()).toThrow("spawnSync pnpm ENOENT");
  });
});
