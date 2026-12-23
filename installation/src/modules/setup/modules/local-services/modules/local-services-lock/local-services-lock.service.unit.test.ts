import fs from "node:fs";
import path from "node:path";

import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { SupervisorService } from "@codebase/processes";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { enterWorkspace } from "../../../../../../../testing/environment";
import { createFakeMachine } from "../../../../../../../testing/fake-machine";
import { captureReport } from "../../../../../../../testing/report";
import { createTemporaryWorkspace } from "../../../../../../../testing/temporary-workspace";

import { LocalServicesLockService } from "./local-services-lock.service";

import type { FakeMachineRecord } from "../../../../../../../testing/fake-machine";
import type { TemporaryWorkspace } from "../../../../../../../testing/temporary-workspace";

/** A process id above any the kernel hands out. */
const GONE_PROCESS = 99_999_999;

const WAITING = "⏳ Another run is starting local services. Waiting for it...";

describe(LocalServicesLockService, () => {
  let workspace: TemporaryWorkspace;
  let report: string[];
  let lockPath: string;

  const createService = async (): Promise<{
    fake: FakeMachineRecord;
    subject: LocalServicesLockService;
  }> => {
    const fake = createFakeMachine();
    const { module } = await buildTestingModule(LocalServicesLockService, {
      providers: [...fake.providers],
    });

    return { fake, subject: await module.resolve(LocalServicesLockService) };
  };

  /** Leaves a lock behind as another process would. */
  const leaveLock = (owner: string): void => {
    fs.mkdirSync(lockPath, { recursive: true });
    fs.writeFileSync(path.join(lockPath, "1"), owner);
  };

  beforeEach(() => {
    workspace = createTemporaryWorkspace();
    report = captureReport();
    enterWorkspace(workspace);
    lockPath = path.join(workspace.home, ".local/state/local-services.lock");
  });

  afterEach(() => {
    workspace.remove();
    vi.restoreAllMocks();
    vi.unstubAllEnvs();
  });

  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(LocalServicesLockService, {
      mocks: [SupervisorService],
    });

    expect(instance).toBeInstanceOf(LocalServicesLockService);
  });

  it("returns what the task returns and releases the lock", async () => {
    expect.hasAssertions();

    const { subject } = await createService();

    await expect(
      subject.hold(async () => await Promise.resolve("done")),
    ).resolves.toBe("done");
    await expect(
      subject.hold(async () => await Promise.resolve("again")),
    ).resolves.toBe("again");
    expect(report).toStrictEqual([]);
  });

  it("releases the lock when the task throws", async () => {
    expect.hasAssertions();

    const { subject } = await createService();

    await expect(
      subject.hold(async () => {
        await Promise.resolve();

        throw new Error("broken");
      }),
    ).rejects.toThrow("broken");
    await expect(
      subject.hold(async () => await Promise.resolve("next")),
    ).resolves.toBe("next");
    expect(report).toStrictEqual([]);
  });

  it("makes a second caller wait for the first", async () => {
    expect.hasAssertions();

    const { subject } = await createService();
    const events: string[] = [];
    const task = (name: string) => async (): Promise<void> => {
      events.push(`${name} starts`);
      await Promise.resolve();
      await Promise.resolve();
      events.push(`${name} ends`);
    };

    await Promise.all([
      subject.hold(task("first")),
      subject.hold(task("second")),
    ]);

    expect(events).toStrictEqual([
      "first starts",
      "first ends",
      "second starts",
      "second ends",
    ]);
    expect(report).toStrictEqual([WAITING]);
  });

  it.each([
    ["a process that is gone", `${String(GONE_PROCESS)} 1`],
    ["a process id that was reused", `${String(process.pid)} 1`],
    ["a release", ""],
  ])("takes over a lock left by %s", async (_name, owner) => {
    expect.hasAssertions();

    const { fake, subject } = await createService();
    leaveLock(owner);

    await subject.hold(async () => {});

    expect(fake.commands).toStrictEqual([]);
  });

  it("lets only one of two takers win a stale lock", async () => {
    expect.hasAssertions();

    const { subject } = await createService();
    leaveLock(`${String(GONE_PROCESS)} 1`);
    let holders = 0;
    let most = 0;
    const task = async (): Promise<void> => {
      holders += 1;
      most = Math.max(most, holders);
      await Promise.resolve();
      holders -= 1;
    };

    await Promise.all([subject.hold(task), subject.hold(task)]);

    expect(most).toBe(1);
  });

  it("backs off when another taker got there between its look and its claim", async () => {
    expect.hasAssertions();

    const { subject } = await createService();
    leaveLock(`${String(GONE_PROCESS)} 1`);
    const link = fs.linkSync.bind(fs);
    vi.spyOn(fs, "linkSync").mockImplementationOnce((from, to) => {
      // The winner claimed the next number, then the one after, and tidied up.
      fs.writeFileSync(path.join(lockPath, "3"), "");
      link(from, to);
    });

    await subject.hold(async () => {});

    expect(report).toStrictEqual([WAITING]);
    expect(fs.readdirSync(lockPath)).toStrictEqual(["4"]);
  });

  it("waits when another taker claims the same number first", async () => {
    expect.hasAssertions();

    const { subject } = await createService();
    const link = fs.linkSync.bind(fs);
    vi.spyOn(fs, "linkSync").mockImplementationOnce((from, to) => {
      // The other taker's claim appears first, and it then releases it.
      fs.writeFileSync(to, "");
      link(from, to);
    });

    await subject.hold(async () => {
      await Promise.resolve();
    });

    expect(report).toStrictEqual([WAITING]);
    expect(fs.readdirSync(lockPath)).toStrictEqual(["2"]);
  });
});
