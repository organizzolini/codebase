import fs from "node:fs";
import path from "node:path";

import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import {
  ExecutionService,
  LocatorService,
  NxService,
  SupervisorService,
} from "@codebase/processes";
import { nxCommandLine } from "@codebase/processes/testing";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { enterWorkspace } from "../../../../../testing/environment";
import { createFakeMachine } from "../../../../../testing/fake-machine";
import { captureReport } from "../../../../../testing/report";
import { createTemporaryWorkspace } from "../../../../../testing/temporary-workspace";

import {
  DOCKER_INFO_TIMEOUT,
  POSTGRES_UP_TIMEOUT,
} from "./local-services.constants";
import { LocalServicesService } from "./local-services.service";
import { LocalServicesLockService } from "./modules/local-services-lock/local-services-lock.service";
import { PostgresImageService } from "./modules/postgres-image/postgres-image.service";
import { PostgresRolesService } from "./modules/postgres-roles/postgres-roles.service";

import type {
  FakeMachine,
  FakeMachineRecord,
} from "../../../../../testing/fake-machine";
import type { TemporaryWorkspace } from "../../../../../testing/temporary-workspace";

const DOCKER_INFO = "docker info";
const POSTGRES_UP = nxCommandLine("run persistence:postgres:up");
const OWN_START = `ps -o lstart= -p ${String(process.pid)}`;
const IMAGE_CHECK = "docker image inspect persistence-postgres:local";
const ROLE_CHECK = [
  'docker exec postgres sh -c exec pg_isready -h 127.0.0.1 -U "$POSTGRES_USER" -d "$POSTGRES_DB"',
  "docker exec postgres printenv POSTGRES_PROJECTS",
  `docker exec postgres sh -c exec psql -v ON_ERROR_STOP=1 -U "$POSTGRES_USER" -d "$POSTGRES_DB" -tAc "SELECT project.rolname FROM pg_roles project JOIN pg_roles lake ON lake.rolname = 'ducklake_superuser' AND pg_has_role(project.oid, lake.oid, 'member')"`,
];

describe(LocalServicesService, () => {
  let workspace: TemporaryWorkspace;
  let report: string[];

  /** The commands run, leaving out the lock's own. */
  const withoutLock = (commands: string[]): string[] =>
    commands.filter((command) => command !== OWN_START);

  /** Builds the service over a fake machine. */
  const createService = async (
    machine: FakeMachine = {},
  ): Promise<{ fake: FakeMachineRecord; subject: LocalServicesService }> => {
    const fake = createFakeMachine({
      ...machine,
      // Lets one call see that the other still holds the lock.
      responses: { [OWN_START]: { stdout: "now" }, ...machine.responses },
    });
    const { module } = await buildTestingModule(LocalServicesService, {
      providers: [
        LocalServicesLockService,
        PostgresImageService,
        PostgresRolesService,
        ...fake.providers,
      ],
    });

    return { fake, subject: await module.resolve(LocalServicesService) };
  };

  beforeEach(() => {
    workspace = createTemporaryWorkspace();
    report = captureReport();
    enterWorkspace(workspace);
    vi.spyOn(process, "getuid").mockReturnValue(0);
  });

  afterEach(() => {
    workspace.remove();
    vi.restoreAllMocks();
    vi.unstubAllEnvs();
  });

  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(LocalServicesService, {
      mocks: [
        LocatorService,
        ExecutionService,
        SupervisorService,
        NxService,
        LocalServicesLockService,
        PostgresImageService,
        PostgresRolesService,
      ],
    });

    expect(instance).toBeInstanceOf(LocalServicesService);
  });

  it("leaves a daemon that already answers alone and starts Postgres", async () => {
    expect.hasAssertions();

    const { fake, subject } = await createService({ installed: ["dockerd"] });

    await expect(subject.startLocalServices()).resolves.toBe(true);

    expect(fake.detached).toStrictEqual([]);
    expect(withoutLock(fake.commands)).toStrictEqual([
      DOCKER_INFO,
      IMAGE_CHECK,
      POSTGRES_UP,
      ...ROLE_CHECK,
    ]);
    expect(report).toStrictEqual([
      "👍 A Docker daemon is already running.",
      "🐘 Starting Postgres...",
    ]);
  });

  it("starts a daemon when none answers and this is root", async () => {
    expect.hasAssertions();

    const logPath = path.join(workspace.home, ".local/state/dockerd.log");
    const { fake, subject } = await createService({
      installed: ["dockerd"],
      sequences: { [DOCKER_INFO]: [{ status: 1 }, { status: 1 }, {}] },
    });

    await subject.startLocalServices();

    expect(fake.detached).toStrictEqual([
      `sh -c exec dockerd > "${logPath}" 2>&1`,
    ]);
    expect(fs.existsSync(path.dirname(logPath))).toBe(true);
    expect(withoutLock(fake.commands)).toStrictEqual([
      DOCKER_INFO,
      DOCKER_INFO,
      "sleep 1",
      DOCKER_INFO,
      IMAGE_CHECK,
      POSTGRES_UP,
      ...ROLE_CHECK,
    ]);
    expect(report).toContain("✅ The Docker daemon is running.");
  });

  it("gives up on a daemon that never answers and skips Postgres", async () => {
    expect.hasAssertions();

    const { fake, subject } = await createService({
      installed: ["dockerd"],
      responses: { [DOCKER_INFO]: { status: 1 } },
    });

    await subject.startLocalServices();

    expect(fake.commands).not.toContain(POSTGRES_UP);
    expect(report).toContain(
      "⚠️  The Docker daemon did not start, so Postgres was not started.",
    );
  });

  it("does not start a daemon without root", async () => {
    expect.hasAssertions();

    vi.spyOn(process, "getuid").mockReturnValue(1000);

    const { fake, subject } = await createService({
      installed: ["dockerd"],
      responses: { [DOCKER_INFO]: { status: 1 } },
    });

    await subject.startLocalServices();

    expect(fake.detached).toStrictEqual([]);
    expect(report).toStrictEqual([
      "⚠️  No Docker daemon is reachable, so Postgres was not started.",
    ]);
  });

  it("does not start a daemon that is not installed", async () => {
    expect.hasAssertions();

    const { fake, subject } = await createService({
      responses: { [DOCKER_INFO]: { status: 1 } },
    });

    await subject.startLocalServices();

    expect(fake.detached).toStrictEqual([]);
    expect(report).toStrictEqual([
      "⚠️  No Docker daemon is reachable, so Postgres was not started.",
    ]);
  });

  it("warns, and does not fail, when Postgres does not start", async () => {
    expect.hasAssertions();

    const { subject } = await createService({
      responses: { [POSTGRES_UP]: { status: 1 } },
    });

    await expect(subject.startLocalServices()).resolves.toBe(false);
    expect(report).toContain(
      "⚠️  Postgres did not start. Retry with: pnpm exec nx run persistence:postgres:up",
    );
  });

  it("starts nothing, and says why, when the image cannot be pulled", async () => {
    expect.hasAssertions();

    vi.spyOn(PostgresImageService.prototype, "ensureImage").mockImplementation(
      () => {
        throw new Error("made-up pull failure");
      },
    );
    const { fake, subject } = await createService();

    await expect(subject.startLocalServices()).resolves.toBe(false);
    expect(fake.commands).not.toContain(POSTGRES_UP);
    expect(report.at(-1)).toBe(
      "⚠️  Local services did not start: made-up pull failure",
    );
  });

  it.each([
    ["no daemon can be started", { [DOCKER_INFO]: { status: 1 } }],
    [
      "the image is missing and does not build",
      { [IMAGE_CHECK]: { status: 1 }, "sh -c": { status: 1 } },
    ],
  ])("says Postgres was not started when %s", async (_name, responses) => {
    expect.hasAssertions();

    const { fake, subject } = await createService({ responses });
    vi.spyOn(PostgresImageService.prototype, "ensureImage").mockReturnValue(
      false,
    );

    await expect(subject.startLocalServices()).resolves.toBe(false);
    expect(fake.commands).not.toContain(POSTGRES_UP);
  });

  it("says Postgres was not started when the lock is never obtained", async () => {
    expect.hasAssertions();

    vi.spyOn(LocalServicesLockService.prototype, "hold").mockResolvedValue();
    const { fake, subject } = await createService();

    await expect(subject.startLocalServices()).resolves.toBe(false);
    expect(fake.commands).toStrictEqual([]);
  });

  it("counts Postgres as started when a role is missing", async () => {
    expect.hasAssertions();

    const { subject } = await createService({
      responses: { [ROLE_CHECK[1] ?? ""]: { stdout: "fixture" } },
    });

    await expect(subject.startLocalServices()).resolves.toBe(true);
    expect(report.at(-1)).toContain("not set up for fixture");
  });

  it("starts one daemon for two calls at once", async () => {
    expect.hasAssertions();

    const { fake, subject } = await createService({
      installed: ["dockerd"],
      sequences: { [DOCKER_INFO]: [{ status: 1 }, { status: 1 }, {}] },
    });

    await Promise.all([
      subject.startLocalServices(),
      subject.startLocalServices(),
    ]);

    expect(fake.detached).toHaveLength(1);
  });

  it("reports, and does not fail, when a step throws", async () => {
    expect.hasAssertions();

    // A file where the state folder belongs stops the lock from being taken.
    fs.writeFileSync(path.join(workspace.home, ".local"), "");
    const { fake, subject } = await createService();

    await expect(subject.startLocalServices()).resolves.toBe(false);
    expect(fake.commands).toStrictEqual([]);
    expect(report).toHaveLength(1);
    expect(report[0]).toMatch(/^⚠️ {2}Local services did not start: ENOTDIR/);
  });

  it("limits how long the daemon and Postgres commands may take", async () => {
    expect.hasAssertions();

    const { fake, subject } = await createService();

    await subject.startLocalServices();

    expect(fake.options.get(DOCKER_INFO)?.timeout).toBe(DOCKER_INFO_TIMEOUT);
    expect(fake.options.get(POSTGRES_UP)?.timeout).toBe(POSTGRES_UP_TIMEOUT);
  });

  it("deletes a login left behind, even when no daemon answers", async () => {
    expect.hasAssertions();

    const folder = path.join(
      workspace.home,
      ".local/state/local-services-docker",
    );
    fs.mkdirSync(folder, { recursive: true });
    const { subject } = await createService({
      responses: { [DOCKER_INFO]: { status: 1 } },
    });

    await subject.startLocalServices();

    expect(fs.existsSync(folder)).toBe(false);
  });
});
