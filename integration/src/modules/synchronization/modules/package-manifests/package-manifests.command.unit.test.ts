import {
  afterEach,
  beforeAll,
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from "vitest";

import { expectLoggerContext } from "@codebase/observability/testing";
import { expectProcessExitOne } from "@codebase/testing";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { SynchronizationService } from "../../synchronization.service";

import { PackageManifestsCommand } from "./package-manifests.command";
import { PackageManifestsService } from "./package-manifests.service";

import type { PackageManifestsSummary } from "./package-manifests.types";
import type { BuiltTestingModule } from "@codebase/testing/nestjs";
import type { DeepMocked } from "@golevelup/ts-vitest";

const moduleOptions = {
  mocks: [PackageManifestsService],
  providers: [SynchronizationService],
};

describe(PackageManifestsCommand, () => {
  let command: PackageManifestsCommand;
  let logger: BuiltTestingModule<unknown>["logger"];

  let packageManifestsService: DeepMocked<PackageManifestsService>;

  beforeAll(async () => {
    const built = await buildTestingModule(
      PackageManifestsCommand,
      moduleOptions,
    );

    command = built.instance;
    logger = built.logger;
    packageManifestsService = built.mock(PackageManifestsService);
  });

  beforeEach(() => {
    vi.clearAllMocks();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("resolves with its dependencies", async () => {
    expect.hasAssertions();

    const { instance } = await buildTestingModule(
      PackageManifestsCommand,
      moduleOptions,
    );

    expect(instance).toBeInstanceOf(PackageManifestsCommand);
  });

  it("names its write target as the fix", () => {
    expect(command.fixCommand).toBe(
      "pnpm exec nx run integration:package-manifests:write",
    );
  });

  it("sets logger context", async () => {
    expect.hasAssertions();

    await expectLoggerContext(PackageManifestsCommand, moduleOptions);
  });

  it("should have correct synchronizationLabel", () => {
    expect(command.synchronizationLabel).toBe("package-manifests");
  });

  describe("run", () => {
    it("runs synchronize with resolved mode", async () => {
      const syncSpy = vi.spyOn(command, "synchronize").mockResolvedValue(true);
      await command.run(["check"]);

      expect(syncSpy).toHaveBeenCalledWith("check");
    });

    it("exits process with 1 when synchronize returns false", async () => {
      vi.spyOn(command, "synchronize").mockResolvedValue(false);

      await expect(
        expectProcessExitOne(async () => {
          await command.run(["check"]);
        }),
      ).resolves.toBeUndefined();
    });
  });

  describe("synchronize", () => {
    it("returns true in check mode when all packages are synchronized", async () => {
      const summary: PackageManifestsSummary = {
        checkedCount: 37,
        failedProjects: [],
        isSynchronized: true,
        succeededProjects: [],
      };
      vi.mocked(packageManifestsService.checkAll).mockReturnValue(summary);

      const result = await command.synchronize("check");

      expect(result).toBe(true);
      expect(logger.info).toHaveBeenCalledWith(
        expect.stringContaining("Verified"),
        undefined,
        expect.objectContaining({ checkedCount: 37 }),
      );
    });

    it("returns false in check mode when packages are out of sync", async () => {
      const summary: PackageManifestsSummary = {
        checkedCount: 37,
        failedProjects: [
          {
            differences: ['license: expected "MIT", received "undefined"'],
            isSynchronized: false,
            packageName: "@conformetry/interface",
            projectPath: "projects/ic-suite/conformetry/conformetry-interface",
          },
        ],
        isSynchronized: false,
        succeededProjects: [],
      };
      vi.mocked(packageManifestsService.checkAll).mockReturnValue(summary);

      const result = await command.synchronize("check");

      expect(result).toBe(false);
      expect(logger.info).toHaveBeenCalledWith(
        expect.stringContaining("Detected"),
        undefined,
        expect.objectContaining({ failedCount: 1 }),
      );
    });

    it("returns true in write mode and invokes writeAll", async () => {
      const result = await command.synchronize("write");

      expect(result).toBe(true);
      expect(packageManifestsService.writeAll).toHaveBeenCalledWith(
        process.cwd(),
      );
    });

    it("catches errors and returns false", async () => {
      vi.mocked(packageManifestsService.checkAll).mockImplementation(() => {
        throw new Error("File read error");
      });

      const result = await command.synchronize("check");

      expect(result).toBe(false);
      expect(logger.error).toHaveBeenCalledWith(
        expect.stringContaining("Failed"),
        expect.stringContaining("File read error"),
      );
    });

    it("handles thrown service errors and returns false", async () => {
      vi.mocked(packageManifestsService.checkAll).mockImplementation(() => {
        throw new Error("boom");
      });

      const result = await command.synchronize("check");

      expect(result).toBe(false);
      expect(logger.error).toHaveBeenCalledWith(
        "💥 Failed synchronizing package manifest metadata",
        expect.stringContaining("boom"),
      );
    });

    it("handles non-Error exceptions and returns false", async () => {
      vi.mocked(packageManifestsService.checkAll).mockImplementation(() => {
        // eslint-disable-next-line @typescript-eslint/only-throw-error
        throw "not an error object";
      });

      const result = await command.synchronize("check");

      expect(result).toBe(false);
      expect(logger.error).toHaveBeenCalledWith(
        "💥 Failed synchronizing package manifest metadata",
        "not an error object",
      );
    });
  });
});
