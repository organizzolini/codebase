import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { ExecutionService, SupervisorService } from "@codebase/processes";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { createFakeMachine } from "../../../../../../../testing/fake-machine";
import { captureReport } from "../../../../../../../testing/report";

import { QUERY_TIMEOUT } from "./postgres-roles.constants";
import { PostgresRolesService } from "./postgres-roles.service";

import type {
  FakeMachine,
  FakeMachineRecord,
} from "../../../../../../../testing/fake-machine";

const READY =
  'docker exec postgres sh -c exec pg_isready -h 127.0.0.1 -U "$POSTGRES_USER" -d "$POSTGRES_DB"';
const PROJECTS = "docker exec postgres printenv POSTGRES_PROJECTS";
const ROLES = `docker exec postgres sh -c exec psql -v ON_ERROR_STOP=1 -U "$POSTGRES_USER" -d "$POSTGRES_DB" -tAc "SELECT project.rolname FROM pg_roles project JOIN pg_roles lake ON lake.rolname = 'ducklake_superuser' AND pg_has_role(project.oid, lake.oid, 'member')"`;

describe(PostgresRolesService, () => {
  let report: string[];

  const createService = async (
    machine: FakeMachine = {},
  ): Promise<{ fake: FakeMachineRecord; subject: PostgresRolesService }> => {
    const fake = createFakeMachine(machine);
    const { module } = await buildTestingModule(PostgresRolesService, {
      providers: [...fake.providers],
    });

    return { fake, subject: await module.resolve(PostgresRolesService) };
  };

  beforeEach(() => {
    report = captureReport();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(PostgresRolesService, {
      mocks: [ExecutionService, SupervisorService],
    });

    expect(instance).toBeInstanceOf(PostgresRolesService);
  });

  it("names each project the volume is not set up for, and recreates nothing", async () => {
    expect.hasAssertions();

    const { fake, subject } = await createService({
      responses: {
        [PROJECTS]: { stdout: "lexico caelundas meanderaw\n" },
        [ROLES]: { stdout: "caelundas_username\n" },
      },
    });

    await subject.reportMissingRoles();

    expect(report).toStrictEqual(
      ["lexico", "meanderaw"].map(
        (project) =>
          `⚠️  Postgres is not set up for ${project}: its volume is older than the image. Run pnpm exec nx run persistence:postgres:recreate to set it up, which erases all local data and may rebuild the image for about an hour.`,
      ),
    );
    expect(fake.commands).toStrictEqual([READY, PROJECTS, ROLES]);
  });

  it("waits until the server accepts connections", async () => {
    expect.hasAssertions();

    const { fake, subject } = await createService({
      sequences: { [READY]: [{ status: 1 }, {}] },
    });

    await subject.reportMissingRoles();

    expect(fake.commands).toStrictEqual([
      READY,
      "sleep 1",
      READY,
      PROJECTS,
      ROLES,
    ]);
    expect(report).toStrictEqual([]);
  });

  it("gives up on a server that never accepts connections", async () => {
    expect.hasAssertions();

    const { fake, subject } = await createService({
      responses: { [READY]: { status: 1 } },
    });

    await subject.reportMissingRoles();

    expect(fake.commands).not.toContain(ROLES);
    expect(report).toStrictEqual([
      "⚠️  Postgres is not accepting connections, so its roles were not checked.",
    ]);
  });

  it.each([PROJECTS, ROLES])(
    "reports no role as missing when %s fails",
    async (failing) => {
      expect.hasAssertions();

      const { subject } = await createService({
        responses: { [PROJECTS]: { stdout: "lexico" } },
        sequences: { [failing]: [{ status: 1, stderr: "boom\n" }] },
      });

      await subject.reportMissingRoles();

      expect(report).toStrictEqual([
        "⚠️  Could not check the Postgres roles: boom",
      ]);
    },
  );

  it("limits how long each command may take", async () => {
    expect.hasAssertions();

    const { fake, subject } = await createService();

    await subject.reportMissingRoles();

    expect(
      [READY, PROJECTS, ROLES].map((line) => fake.options.get(line)?.timeout),
    ).toStrictEqual([QUERY_TIMEOUT, QUERY_TIMEOUT, QUERY_TIMEOUT]);
  });

  it("stops waiting for a server whose daemon no longer answers", async () => {
    expect.hasAssertions();

    const { fake, subject } = await createService({
      responses: { [READY]: { status: 1, timedOut: true } },
    });

    await subject.reportMissingRoles();

    expect(fake.commands).toStrictEqual([READY]);
    expect(report).toHaveLength(1);
  });

  it("says why when the container has no project list", async () => {
    expect.hasAssertions();

    const { subject } = await createService({
      responses: { [PROJECTS]: { status: 1 } },
    });

    await subject.reportMissingRoles();

    expect(report).toStrictEqual([
      "⚠️  Could not check the Postgres roles: POSTGRES_PROJECTS is not set in the container",
    ]);
  });
});
