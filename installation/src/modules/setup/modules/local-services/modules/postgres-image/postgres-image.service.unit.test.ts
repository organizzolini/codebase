import fs from "node:fs";
import path from "node:path";

import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { ExecutionService, NxService } from "@codebase/processes";
import { nxCommandLine } from "@codebase/processes/testing";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { enterWorkspace } from "../../../../../../../testing/environment";
import { createFakeMachine } from "../../../../../../../testing/fake-machine";
import { captureReport } from "../../../../../../../testing/report";
import { createTemporaryWorkspace } from "../../../../../../../testing/temporary-workspace";

import {
  BUILD_TIMEOUT,
  IMAGE_CHECK_TIMEOUT,
  LOGIN_TIMEOUT,
  PULL_TIMEOUT,
} from "./postgres-image.constants";
import { PostgresImageService } from "./postgres-image.service";

import type {
  FakeMachine,
  FakeMachineRecord,
} from "../../../../../../../testing/fake-machine";
import type { TemporaryWorkspace } from "../../../../../../../testing/temporary-workspace";

const TOKEN = "made-up-token";
const IMAGE_CHECK = "docker image inspect persistence-postgres:local";
const LOGIN = "docker login ghcr.io --username codebase --password-stdin";
const PULL = nxCommandLine(
  "run persistence:postgres-image:pull --output-style=stream",
);

describe(PostgresImageService, () => {
  let workspace: TemporaryWorkspace;
  let report: string[];
  let logPath: string;
  let loginFolder: string;

  const createService = async (
    machine: FakeMachine = {},
  ): Promise<{ fake: FakeMachineRecord; subject: PostgresImageService }> => {
    const fake = createFakeMachine(machine);
    const { module } = await buildTestingModule(PostgresImageService, {
      providers: [...fake.providers],
    });

    return { fake, subject: await module.resolve(PostgresImageService) };
  };

  /** The command line that builds the image, logging to the file. */
  const build = (): string =>
    `sh -c exec "$@" > "$0" 2>&1 ${logPath} pnpm exec nx run persistence:postgres-image:build --output-style=stream`;

  /** The temporary Docker configuration a command was given. */
  const configFolderOf = (fake: FakeMachineRecord, line: string): string =>
    fake.options.get(line)?.env?.["DOCKER_CONFIG"] ?? "";

  const architecture = process.arch;

  /** Runs the service as though on the given processor. */
  const stubArchitecture = (value: string): void => {
    Object.defineProperty(process, "arch", { value });
  };

  beforeEach(() => {
    stubArchitecture("x64");
    workspace = createTemporaryWorkspace();
    report = captureReport();
    enterWorkspace(workspace);
    logPath = path.join(
      workspace.home,
      ".local/state/postgres-image-build.log",
    );
    loginFolder = path.join(
      workspace.home,
      ".local/state/local-services-docker",
    );
  });

  afterEach(() => {
    stubArchitecture(architecture);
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
      LOGIN,
      PULL,
      IMAGE_CHECK,
    ]);
    expect(fake.options.get(LOGIN)?.input).toBe(TOKEN);
    expect(configFolderOf(fake, PULL)).toBe(loginFolder);
    expect(configFolderOf(fake, LOGIN)).toBe(loginFolder);
    expect(fs.existsSync(configFolderOf(fake, PULL))).toBe(false);
    expect([...fake.commands, ...report].join("\n")).not.toContain(TOKEN);
  });

  it("throws after a failed pull, without building, and deletes the login", async () => {
    expect.hasAssertions();

    vi.stubEnv("GITHUB_PACKAGES_TOKEN", TOKEN);
    const { fake, subject } = await createService({
      responses: { [IMAGE_CHECK]: { status: 1 }, [PULL]: { status: 1 } },
    });

    expect(() => subject.ensureImage()).toThrow(
      "The published Postgres image could not be pulled; the lines above say why. To build it instead, which can take up to an hour, run: pnpm exec nx run persistence:postgres-image:build",
    );
    expect(fake.commands).toStrictEqual([
      IMAGE_CHECK,
      LOGIN,
      PULL,
      IMAGE_CHECK,
    ]);
    expect(fs.existsSync(loginFolder)).toBe(false);
    expect([...fake.commands, ...report].join("\n")).not.toContain(TOKEN);
  });

  it("does not pull or build when the sign-in fails, and says why", async () => {
    expect.hasAssertions();

    vi.stubEnv("GITHUB_PACKAGES_TOKEN", TOKEN);
    const { fake, subject } = await createService({
      responses: {
        [IMAGE_CHECK]: { status: 1 },
        [LOGIN]: { status: 1, stderr: "denied\n" },
      },
    });

    expect(() => subject.ensureImage()).toThrow("could not be pulled");
    expect(fake.commands).toStrictEqual([IMAGE_CHECK, LOGIN, IMAGE_CHECK]);
    expect(report).toStrictEqual(["⚠️  Could not sign in to ghcr.io: denied"]);
  });

  it("throws without a token, naming it, and does not build", async () => {
    expect.hasAssertions();

    const { fake, subject } = await createService({
      responses: { [IMAGE_CHECK]: { status: 1 } },
    });

    expect(() => subject.ensureImage()).toThrow(
      "GITHUB_PACKAGES_TOKEN is not set, so the published Postgres image could not be pulled. This is expected in a Claude Code cloud setup script, which runs before the environment's variables are set: the image is pulled when a session starts. To build it instead, which can take up to an hour, run: pnpm exec nx run persistence:postgres-image:build",
    );
    expect(fake.commands).toStrictEqual([IMAGE_CHECK]);
  });

  it("builds, saying why, where the published image is not for the processor", async () => {
    expect.hasAssertions();

    stubArchitecture("arm64");
    vi.stubEnv("GITHUB_PACKAGES_TOKEN", TOKEN);
    const { fake, subject } = await createService({
      responses: { [IMAGE_CHECK]: { status: 1 } },
    });

    expect(subject.ensureImage()).toBe(true);
    expect(fake.commands).toStrictEqual([IMAGE_CHECK, build()]);
    expect(report).toStrictEqual([
      "🐳 The published Postgres image is amd64 only, so this machine builds its own.",
      `🐳 Building the Postgres image, which can take up to an hour. Log: ${logPath}`,
    ]);
    expect(fs.existsSync(path.dirname(logPath))).toBe(true);
  });

  it("reports a failed build with its log", async () => {
    expect.hasAssertions();

    stubArchitecture("arm64");
    const { subject } = await createService({
      responses: {
        [build()]: { status: 1 },
        [IMAGE_CHECK]: { status: 1 },
      },
    });

    expect(subject.ensureImage()).toBe(false);
    expect(report).toContain(
      `⚠️  The Postgres image did not build, so Postgres was not started. See ${logPath}`,
    );
  });

  it("copies only what a pull needs, and no other login", async () => {
    expect.hasAssertions();

    vi.stubEnv("GITHUB_PACKAGES_TOKEN", TOKEN);
    const real = path.join(workspace.home, ".docker");
    fs.mkdirSync(path.join(real, "buildx"), { recursive: true });
    fs.writeFileSync(
      path.join(real, "config.json"),
      JSON.stringify({
        auths: { "docker.io": { auth: "made-up" } },
        cliPluginsExtraDirs: ["/plugins"],
        credHelpers: { "ghcr.io": "helper" },
        credsStore: "keychain",
        currentContext: "desktop-linux",
        proxies: { default: { httpProxy: "http://proxy" } },
      }),
    );
    const { fake, subject } = await createService({
      sequences: { [IMAGE_CHECK]: [{ status: 1 }, {}] },
    });
    const seen: unknown[] = [];
    const execution = fake.commands;
    const remove = fs.rmSync.bind(fs);
    vi.spyOn(fs, "rmSync").mockImplementation((folder, options) => {
      const config = path.join(String(folder), "config.json");

      if (fs.existsSync(config)) {
        seen.push(
          fs.readlinkSync(path.join(String(folder), "buildx")),
          JSON.parse(fs.readFileSync(config, "utf8")),
          fs.statSync(String(folder)).mode & 0o777,
        );
      }

      remove(folder, options);
    });

    subject.ensureImage();

    expect(execution).toContain(PULL);
    expect(seen).toStrictEqual([
      path.join(real, "buildx"),
      {
        auths: { "ghcr.io": {} },
        cliPluginsExtraDirs: ["/plugins"],
        currentContext: "desktop-linux",
        proxies: { default: { httpProxy: "http://proxy" } },
      },
      0o700,
    ]);
    expect(fs.existsSync(path.join(real, "buildx"))).toBe(true);
  });

  it("starts from an empty configuration when the real one is not JSON", async () => {
    expect.hasAssertions();

    vi.stubEnv("GITHUB_PACKAGES_TOKEN", TOKEN);
    fs.mkdirSync(path.join(workspace.home, ".docker"));
    fs.writeFileSync(path.join(workspace.home, ".docker/config.json"), "{");
    const { fake, subject } = await createService({
      sequences: { [IMAGE_CHECK]: [{ status: 1 }, {}] },
    });

    expect(subject.ensureImage()).toBe(true);
    expect(fake.commands).toContain(PULL);
  });

  it("deletes a login that a killed run left behind", async () => {
    expect.hasAssertions();

    const { subject } = await createService();
    fs.mkdirSync(loginFolder, { recursive: true });
    fs.writeFileSync(path.join(loginFolder, "config.json"), "{}");

    subject.clearLogin();

    expect(fs.existsSync(loginFolder)).toBe(false);
  });

  it("limits how long signing in and pulling may take", async () => {
    expect.hasAssertions();

    vi.stubEnv("GITHUB_PACKAGES_TOKEN", TOKEN);
    const { fake, subject } = await createService({
      sequences: { [IMAGE_CHECK]: [{ status: 1 }, {}] },
    });

    subject.ensureImage();

    expect(
      [IMAGE_CHECK, LOGIN, PULL].map((line) => fake.options.get(line)?.timeout),
    ).toStrictEqual([IMAGE_CHECK_TIMEOUT, LOGIN_TIMEOUT, PULL_TIMEOUT]);
  });

  it("limits how long a build may take", async () => {
    expect.hasAssertions();

    stubArchitecture("arm64");
    const { fake, subject } = await createService({
      responses: { [IMAGE_CHECK]: { status: 1 } },
    });

    subject.ensureImage();

    expect(fake.options.get(build())?.timeout).toBe(BUILD_TIMEOUT);
  });

  it("reports a build that ran out of time as a failed build", async () => {
    expect.hasAssertions();

    stubArchitecture("arm64");
    const { subject } = await createService({
      responses: {
        [build()]: {
          status: 1,
          timedOut: true,
        },
        [IMAGE_CHECK]: { status: 1 },
      },
    });

    expect(subject.ensureImage()).toBe(false);
    expect(report.at(-1)).toContain("did not build");
  });
});
