import path from "node:path";

import { beforeEach, describe, expect, it, vi } from "vitest";

import { ExecutionService } from "@codebase/processes";
import { buildProcessesTestingModule } from "@codebase/processes/testing";
import { buildTestingModule } from "@codebase/testing/nestjs";

import {
  FROZEN_INSTALL_ARGUMENTS,
  PACKAGE_MANAGER_BINARY,
} from "./lockfile.constants";
import { LockfileService } from "./lockfile.service";

/** The candidate pnpm beside the Node running this suite. */
const nodeAdjacentPnpm = path.join(
  path.dirname(process.execPath),
  PACKAGE_MANAGER_BINARY,
);

/** The line a frozen install runs as, for the given pnpm. */
const frozenInstall = (executable: string): string =>
  [executable, ...FROZEN_INSTALL_ARGUMENTS].join(" ");

/** A pnpm that never started, as `spawnSync` reports a missing executable. */
const NEVER_STARTED = {
  failure: { code: "ENOENT", message: "spawnSync pnpm ENOENT" },
  status: 1,
} as const;

describe(LockfileService, () => {
  let built: Awaited<ReturnType<typeof buildProcessesTestingModule>>;
  let service: LockfileService;

  beforeEach(async () => {
    const processes = await buildProcessesTestingModule(LockfileService);

    built = processes;
    service = processes.instance;
  });

  it("resolves with its dependencies", async () => {
    expect.hasAssertions();

    const { instance } = await buildTestingModule(LockfileService, {
      mocks: [ExecutionService],
    });

    expect(instance).toBeInstanceOf(LockfileService);
  });

  describe("checkLockfile", () => {
    it("runs the frozen install through pnpm on the path", () => {
      expect.hasAssertions();

      built.fake.script([PACKAGE_MANAGER_BINARY, ...FROZEN_INSTALL_ARGUMENTS], {
        stdout: "Already up to date",
      });

      expect(service.checkLockfile()).toStrictEqual({
        available: true,
        output: "Already up to date",
        succeeded: true,
      });
      expect(built.fake.commands).toStrictEqual([
        frozenInstall(PACKAGE_MANAGER_BINARY),
      ]);
    });

    it("resolves against the lockfile without writing node_modules", () => {
      expect.hasAssertions();

      service.checkLockfile();

      expect(built.fake.commands).toStrictEqual([
        "pnpm install --frozen-lockfile --lockfile-only",
      ]);
    });

    it("runs it with no options, as a plain capture", () => {
      expect.hasAssertions();

      const execute = vi.spyOn(built.fake.execution, "execute");

      service.checkLockfile();

      expect(execute).toHaveBeenCalledExactlyOnceWith([
        PACKAGE_MANAGER_BINARY,
        ...FROZEN_INSTALL_ARGUMENTS,
      ]);
    });

    it("merges both streams into the reported output", () => {
      expect.hasAssertions();

      built.fake.script([PACKAGE_MANAGER_BINARY, ...FROZEN_INSTALL_ARGUMENTS], {
        status: 1,
        stderr: "specifiers do not match\n",
        stdout: "Scope: all\n",
      });

      expect(service.checkLockfile()).toStrictEqual({
        available: true,
        output: "Scope: all\nspecifiers do not match",
        succeeded: false,
      });
    });

    it("counts a pnpm stopped by a signal as run, and failed", () => {
      expect.hasAssertions();

      built.fake.script([PACKAGE_MANAGER_BINARY, ...FROZEN_INSTALL_ARGUMENTS], {
        failure: { message: "terminated by signal SIGKILL" },
        status: 1,
      });

      expect(service.checkLockfile()).toStrictEqual({
        available: true,
        output: "",
        succeeded: false,
      });
      expect(built.fake.commands).toHaveLength(1);
    });

    it("falls back to the pnpm beside the running Node", () => {
      expect.hasAssertions();

      built.fake.script(
        [PACKAGE_MANAGER_BINARY, ...FROZEN_INSTALL_ARGUMENTS],
        NEVER_STARTED,
      );
      built.fake.script([nodeAdjacentPnpm, ...FROZEN_INSTALL_ARGUMENTS], {
        stdout: "Already up to date",
      });

      expect(service.checkLockfile()).toStrictEqual({
        available: true,
        output: "Already up to date",
        succeeded: true,
      });
      expect(built.fake.commands).toStrictEqual([
        frozenInstall(PACKAGE_MANAGER_BINARY),
        frozenInstall(nodeAdjacentPnpm),
      ]);
    });

    it("reports pnpm as unavailable when neither candidate runs", () => {
      expect.hasAssertions();

      built.fake.script(
        [PACKAGE_MANAGER_BINARY, ...FROZEN_INSTALL_ARGUMENTS],
        NEVER_STARTED,
      );
      built.fake.script(
        [nodeAdjacentPnpm, ...FROZEN_INSTALL_ARGUMENTS],
        NEVER_STARTED,
      );

      expect(service.checkLockfile()).toStrictEqual({
        available: false,
        output: "",
        succeeded: false,
      });
      expect(built.fake.commands).toHaveLength(2);
    });
  });
});
