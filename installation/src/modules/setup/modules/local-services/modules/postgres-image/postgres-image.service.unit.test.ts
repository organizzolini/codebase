import fs from "node:fs";
import path from "node:path";

import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { ExecutionService, NxService } from "@codebase/processes";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { enterWorkspace } from "../../../../../../../testing/environment";
import { createFakeMachine } from "../../../../../../../testing/fake-machine";
import { captureReport } from "../../../../../../../testing/report";
import { createTemporaryWorkspace } from "../../../../../../../testing/temporary-workspace";

import { PostgresImageService } from "./postgres-image.service";

import type {
  FakeMachine,
  FakeMachineRecord,
} from "../../../../../../../testing/fake-machine";
import type { TemporaryWorkspace } from "../../../../../../../testing/temporary-workspace";

const TOKEN = "made-up-token";
const IMAGE_CHECK = "docker image inspect persistence-postgres:local";
const LOGIN = "docker login ghcr.io --username codebase --password-stdin";
const PULL = "pnpm exec nx run persistence:postgres-image:pull";

describe(PostgresImageService, () => {
  let workspace: TemporaryWorkspace;
  let report: string[];
  let logPath: string;

  const createService = async (
    machine: FakeMachine = {},
  ): Promise<{ fake: FakeMachineRecord; subject: PostgresImageService }> => {
    const fake = createFakeMachine(machine);
    const { module } = await buildTestingModule(PostgresImageService, {
      providers: [...fake.providers],
    });

    return { fake, subject: await module.resolve(PostgresImageService) };
  };

  /** The command line that builds with a target, logging to the file. */
  const build = (target: string): string =>
    `sh -c exec "$@" > "$0" 2>&1 ${logPath} pnpm exec nx run ${target}`;

  /** The temporary Docker configuration a command was given. */
  const configFolderOf = (fake: FakeMachineRecord, line: string): string =>
    fake.options.get(line)?.env?.["DOCKER_CONFIG"] ?? "";

  beforeEach(() => {
    workspace = createTemporaryWorkspace();
    report = captureReport();
    enterWorkspace(workspace);
    logPath = path.join(
      workspace.home,
      ".local/state/postgres-image-build.log",
    );
  });

  afterEach(() => {
    workspace.remove();
    vi.restoreAllMocks();
    vi.unstubAllEnvs();
  });

  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(PostgresImageService, {
      mocks: [ExecutionService, NxService],
    });

    expect(instance).toBeInstanceOf(PostgresImageService);
  });

  it("does nothing when the image exists", async () => {
    expect.hasAssertions();

    vi.stubEnv("GITHUB_PACKAGES_TOKEN", TOKEN);
    const { fake, subject } = await createService();

    expect(subject.ensureImage()).toBe(true);
    expect(fake.commands).toStrictEqual([IMAGE_CHECK]);
    expect(report).toStrictEqual([]);
  });

  it("signs in and pulls a missing image with a token", async () => {
    expect.hasAssertions();

    vi.stubEnv("GITHUB_PACKAGES_TOKEN", TOKEN);
    const { fake, subject } = await createService({
      sequences: { [IMAGE_CHECK]: [{ status: 1 }, {}] },
    });

    expect(subject.ensureImage()).toBe(true);
    expect(fake.commands).toStrictEqual([
      IMAGE_CHECK,
      "docker context show",
      LOGIN,
      PULL,
      IMAGE_CHECK,
    ]);
    expect(fake.options.get(LOGIN)?.input).toBe(TOKEN);
    expect(configFolderOf(fake, PULL)).toBe(configFolderOf(fake, LOGIN));
    expect(fs.existsSync(configFolderOf(fake, PULL))).toBe(false);
    expect([...fake.commands, ...report].join("\n")).not.toContain(TOKEN);
  });

  it("builds after a failed pull, signed in, and deletes each folder", async () => {
    expect.hasAssertions();

    vi.stubEnv("GITHUB_PACKAGES_TOKEN", TOKEN);
    const ci = build("persistence:postgres-image:ci");
    const { fake, subject } = await createService({
      responses: { [IMAGE_CHECK]: { status: 1 }, [PULL]: { status: 1 } },
    });

    expect(subject.ensureImage()).toBe(true);
    expect(fake.commands).toContain(ci);
    expect(fake.options.get(LOGIN)?.input).toBe(TOKEN);
    expect(configFolderOf(fake, ci)).not.toBe("");
    expect(fs.existsSync(configFolderOf(fake, PULL))).toBe(false);
    expect(fs.existsSync(configFolderOf(fake, ci))).toBe(false);
    expect([...fake.commands, ...report].join("\n")).not.toContain(TOKEN);
  });

  it("does not pull when the sign-in fails, and says why", async () => {
    expect.hasAssertions();

    vi.stubEnv("GITHUB_PACKAGES_TOKEN", TOKEN);
    const { fake, subject } = await createService({
      responses: {
        [IMAGE_CHECK]: { status: 1 },
        [LOGIN]: { status: 1, stderr: "denied\n" },
      },
    });

    subject.ensureImage();

    expect(fake.commands).not.toContain(PULL);
    expect(fake.commands).toContain(build("persistence:postgres-image:ci"));
    expect(report).toContain("⚠️  Could not sign in to ghcr.io: denied");
  });

  it("builds without pulling or signing in when there is no token", async () => {
    expect.hasAssertions();

    const local = build("persistence:postgres-image:build");
    const { fake, subject } = await createService({
      responses: { [IMAGE_CHECK]: { status: 1 } },
    });

    expect(subject.ensureImage()).toBe(true);
    expect(fake.commands).toStrictEqual([IMAGE_CHECK, local]);
    expect(report).toStrictEqual([
      `🐳 Building the Postgres image, which can take up to an hour. Log: ${logPath}`,
    ]);
    expect(fs.existsSync(path.dirname(logPath))).toBe(true);
  });

  it("reports a failed build with its log", async () => {
    expect.hasAssertions();

    const { subject } = await createService({
      responses: {
        [build("persistence:postgres-image:build")]: { status: 1 },
        [IMAGE_CHECK]: { status: 1 },
      },
    });

    expect(subject.ensureImage()).toBe(false);
    expect(report).toContain(
      `⚠️  The Postgres image did not build, so Postgres was not started. See ${logPath}`,
    );
  });

  it("keeps the builder, plugins and context of the real configuration", async () => {
    expect.hasAssertions();

    vi.stubEnv("GITHUB_PACKAGES_TOKEN", TOKEN);
    const real = path.join(workspace.home, ".docker");
    fs.mkdirSync(path.join(real, "buildx"), { recursive: true });
    const { fake, subject } = await createService({
      responses: { "docker context show": { stdout: "desktop-linux\n" } },
      sequences: { [IMAGE_CHECK]: [{ status: 1 }, {}] },
    });
    const seen: string[] = [];
    const remove = fs.rmSync.bind(fs);
    vi.spyOn(fs, "rmSync").mockImplementationOnce((folder, options) => {
      seen.push(
        fs.readlinkSync(path.join(String(folder), "buildx")),
        fs.readFileSync(path.join(String(folder), "config.json"), "utf8"),
      );
      remove(folder, options);
    });

    subject.ensureImage();

    expect(fake.commands).toContain(PULL);
    expect(seen).toStrictEqual([
      path.join(real, "buildx"),
      '{"auths":{"ghcr.io":{}},"currentContext":"desktop-linux"}',
    ]);
    expect(fs.existsSync(path.join(real, "buildx"))).toBe(true);
  });
});
