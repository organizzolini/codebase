import fs from "node:fs";
import path from "node:path";

import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { ExecutionService, SupervisorService } from "@codebase/processes";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { enterWorkspace } from "../../../../../../../testing/environment";
import { createFakeMachine } from "../../../../../../../testing/fake-machine";
import { captureReport } from "../../../../../../../testing/report";
import { createTemporaryWorkspace } from "../../../../../../../testing/temporary-workspace";

import {
  LOCK_WAIT_ATTEMPTS,
  PROCESS_QUERY_TIMEOUT,
} from "./local-services-lock.constants";
import { LocalServicesLockService } from "./local-services-lock.service";

import type {
  FakeMachine,
  FakeMachineRecord,
} from "../../../../../../../testing/fake-machine";
import type { TemporaryWorkspace } from "../../../../../../../testing/temporary-workspace";

// Each attempt reads the lock from disk, so the real wait's thousands are slow.
vi.mock("./local-services-lock.constants", async (importOriginal) => ({
  ...(await importOriginal<Record<string, unknown>>()),
  LOCK_WAIT_ATTEMPTS: 3,
}));

/** A process id above any the kernel hands out. */
const GONE_PROCESS = 99_999_999;

const WAITING = expect.stringMatching(
  /^⏳ Another run is starting local services\. Waiting for it\.\.\. Its logs are .+\/\.local\/state\/local-services\.log \(a session hook's run\) and .+\/\.local\/state\/postgres-image-build\.log \(an image build\)\.$/u,
) as unknown;

/** A process that runs on every machine and is not this one. */
const OTHER_PROCESS = 1;

/** When the fake `ps` says this process started. */
const STARTED = "Wed Dec 23 20:00:00 2026";

/** The command that reads a process's start time. */
const startTimeOf = (pid: number): string => `ps -o lstart= -p ${String(pid)}`;

const OWN_START = startTimeOf(process.pid);

describe(LocalServicesLockService, () => {
  let workspace: TemporaryWorkspace;
  let report: string[];
  let lockPath: string;

  const createService = async (
    machine: FakeMachine = {},
  ): Promise<{
    fake: FakeMachineRecord;
    subject: LocalServicesLockService;
  }> => {
    const fake = createFakeMachine({
      ...machine,
      responses: {
        [OWN_START]: { stdout: `${STARTED}\n` },
        ...machine.responses,
      },
    });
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
      mocks: [ExecutionService, SupervisorService],
    });

    expect(instance).toBeInstanceOf(LocalServicesLockService);
  });

  it("runs the task and releases the lock", async () => {
    expect.hasAssertions();

    const { subject } = await createService();
    const task = vi.fn<() => Promise<void>>();

    await subject.hold(task);
    await subject.hold(task);

    expect(task).toHaveBeenCalledTimes(2);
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
    const next = vi.fn<() => Promise<void>>();
    await subject.hold(next);

    expect(next).toHaveBeenCalledTimes(1);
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
    ["a process that is gone", `${String(GONE_PROCESS)} ${STARTED}`, STARTED],
    ["a reused process id", `1 ${STARTED}`, "Wed Dec 23 21:00:00 2026"],
    ["a release", "", ""],
    ["a claim that names no process", `0 ${STARTED}`, STARTED],
  ])("takes over a lock left by %s", async (_name, owner, started) => {
    expect.hasAssertions();

    const { subject } = await createService({
      responses: { [startTimeOf(OTHER_PROCESS)]: { stdout: started } },
    });
    leaveLock(owner);
    const task = vi.fn<() => Promise<void>>();

    await subject.hold(task);

    expect(task).toHaveBeenCalledTimes(1);
    expect(report).toStrictEqual([]);
  });

  it.each([
    ["is missing", `1 ${STARTED}`, { status: 1 }],
    ["runs out of time", `1 ${STARTED}`, { status: 1, timedOut: true }],
    ["prints nothing", `1 ${STARTED}`, {}],
    ["was unreadable when it claimed", "1 ", { stdout: STARTED }],
  ])(
    "leaves a living holder its lock when ps %s",
    async (_case, owner, answer) => {
      expect.hasAssertions();

      const { subject } = await createService({
        responses: { [startTimeOf(OTHER_PROCESS)]: answer },
      });
      leaveLock(owner);
      const task = vi.fn<() => Promise<void>>();

      await subject.hold(task);

      expect(task).not.toHaveBeenCalled();
      expect(report).toHaveLength(2);
    },
  );

  it("counts a process it may not signal as living", async () => {
    expect.hasAssertions();

    vi.spyOn(process, "kill").mockImplementation(() => {
      throw Object.assign(new Error("not permitted"), { code: "EPERM" });
    });
    const { subject } = await createService({
      responses: { [startTimeOf(OTHER_PROCESS)]: { stdout: STARTED } },
    });
    leaveLock(`1 ${STARTED}`);
    const task = vi.fn<() => Promise<void>>();

    await subject.hold(task);

    expect(task).not.toHaveBeenCalled();
  });

  it("reads a start time the same way in every locale and time zone", async () => {
    expect.hasAssertions();

    const { fake, subject } = await createService();

    await subject.hold(async () => {
      await Promise.resolve();
    });

    expect(fake.options.get(OWN_START)).toStrictEqual({
      env: { LC_ALL: "C", TZ: "UTC" },
      timeout: PROCESS_QUERY_TIMEOUT,
    });
  });

  it("gives up on a holder that outlasts any run, and says what holds it", async () => {
    expect.hasAssertions();

    const { fake, subject } = await createService({
      responses: { [startTimeOf(OTHER_PROCESS)]: { stdout: STARTED } },
    });
    leaveLock(`1 ${STARTED}`);
    const task = vi.fn<() => Promise<void>>();

    await expect(subject.hold(task)).resolves.toBeUndefined();

    expect(task).not.toHaveBeenCalled();
    expect(
      fake.commands.filter((command) => command === "sleep 1"),
    ).toHaveLength(LOCK_WAIT_ATTEMPTS);
    expect(report).toStrictEqual([
      WAITING,
      `⚠️  Process 1 still holds ${path.join(lockPath, "1")}, so local services were not started.`,
    ]);
  });

  it("lets only one of two takers win a stale lock", async () => {
    expect.hasAssertions();

    const { subject } = await createService();
    leaveLock(`${String(GONE_PROCESS)} ${STARTED}`);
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
    leaveLock(`${String(GONE_PROCESS)} ${STARTED}`);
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
