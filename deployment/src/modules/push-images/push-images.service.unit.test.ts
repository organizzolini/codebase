import fs from "node:fs";
import path from "node:path";
import { setTimeout } from "node:timers/promises";

import { ConfigService } from "@nestjs/config";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { ExecutionService } from "@codebase/processes";
import { buildProcessesTestingModule } from "@codebase/processes/testing";
import {
  createTemporaryDirectory,
  failed,
  succeeded,
  writeFileTree,
} from "@codebase/testing";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { scriptCommands, TEMPORARY_ROOT } from "../../../testing/mocks";
import { MainTipService } from "../main-tip/main-tip.service";

import { ImageInputsService } from "./modules/image-inputs/image-inputs.service";
import { IMAGE_PROJECT_TAG, VALUES_GLOB } from "./push-images.constants";
import { PushImagesService } from "./push-images.service";

import type {
  CommandCall,
  ProcessesFake,
  ScriptedCommand,
} from "../../../testing/mocks";

vi.mock("node:timers/promises", () => ({
  setTimeout: vi.fn<() => Promise<void>>(),
}));

const API_VALUES =
  "projects/caelundas/caelundas-api/infrastructure/helm-values.yaml";

const BASE_VALUES = "projects/example/untagged/infrastructure/helm-values.yaml";

const CLI_VALUES =
  "projects/caelundas/caelundas-cli/infrastructure/helm-values.yaml";

const WEB_VALUES =
  "projects/caelundas/caelundas-web/infrastructure/helm-values.yaml";

const EXTENSION_VALUES =
  "projects/common/persistence/infrastructure/helm-values.yaml";

const THIRD_PARTY_VALUES =
  "projects/example/third-party/infrastructure/helm-values.yaml";

/** A project that names an image it never pushes. */
const NO_IMAGE_VALUES =
  "projects/example/no-image/infrastructure/helm-values.yaml";

/** The `project.json` of a project that builds and pushes its image. */
const IMAGE_PROJECT = '{"tags": ["container:image"]}';

/** An image project that declares its docker inputs. */
const INPUTS_PROJECT =
  '{"tags": ["container:image"], "targets": {"docker": {"inputs": ["{projectRoot}/infrastructure/docker/Dockerfile"]}}}';

/** Values files as found, with comments and blank lines. */
const VALUES = {
  [API_VALUES]:
    '# api\nimage:\n  repository: ghcr.io/organizzolini/caelundas-api\n  # filled by the release\n  tag: ""\n',
  [BASE_VALUES]: "image:\n  tag: ignored\n",
  [CLI_VALUES]:
    'image:\n  repository: ghcr.io/organizzolini/caelundas-cli\n  # filled by the release\n  tag: ""\n\njob: {}\n',
  [EXTENSION_VALUES]:
    'chart: postgres\nimage:\n  repository: ghcr.io/organizzolini/persistence\n  tag: ""\n',
  [NO_IMAGE_VALUES]:
    "image:\n  repository: ghcr.io/organizzolini/no-image\n  tag: 1.0.0\n",
  "projects/caelundas/caelundas-api/package.json": '{"version":"0.0.4"}',
  "projects/caelundas/caelundas-api/project.json": IMAGE_PROJECT,
  "projects/caelundas/caelundas-cli/package.json": '{"version":"1.2.3"}',
  "projects/caelundas/caelundas-cli/project.json": IMAGE_PROJECT,
  "projects/caelundas/caelundas-web/package.json": '{"version":"0.1.0"}',
  "projects/caelundas/caelundas-web/project.json": IMAGE_PROJECT,
  "projects/common/persistence/package.json": '{"version":"0.0.1"}',
  "projects/common/persistence/project.json": INPUTS_PROJECT,
  "projects/example/no-image/package.json": '{"version":"2.0.0"}',
  "projects/example/no-image/project.json": '{"tags": ["type:application"]}',
  "projects/example/untagged/package.json": '{"version":"9.9.9"}',
  [THIRD_PARTY_VALUES]: "image:\n  repository: cloudflare/cloudflared\n",
  [WEB_VALUES]: "image:\n  repository: ghcr.io/organizzolini/caelundas-web\n",
};

describe(PushImagesService, () => {
  const REFERENCES = {
    api: "ghcr.io/organizzolini/caelundas-api:0.0.4",
    cli: "ghcr.io/organizzolini/caelundas-cli:1.2.3",
    extension: "ghcr.io/organizzolini/persistence:0.0.1",
    other: "ghcr.io/organizzolini/other:3.0.0",
    web: "ghcr.io/organizzolini/caelundas-web:0.1.0",
  };

  /** The command line that asks the registry about an image. */
  const inspect = (reference: string): string =>
    `docker buildx imagetools inspect ${reference}`;

  /** The command line that reads a pushed image's digest. */
  const readDigest = (reference: string): string =>
    `${inspect(reference)} --format {{.Manifest.Digest}}`;

  /** The command line that looks for an image's release tag. */
  const findTag = (reference: string): string =>
    `git rev-parse --quiet --verify refs/tags/${path.basename(reference).replace(":", "@")}`;

  /** The digest the registry gives an image, 64 characters of its own. */
  const digestOf = (reference: string): string =>
    String(Object.values(REFERENCES).indexOf(reference)).repeat(64);

  /** The nx call that pushes one image. */
  const push = (name: string): string => `pnpm exec nx run ${name}:docker:push`;

  /** The command line that reads which commit an image was built from. */
  const readRevision = (reference: string): string =>
    `${inspect(reference)} --format {{index .Image.Config.Labels "org.opencontainers.image.revision"}}`;

  /** The deployed image, built at `REVISION`. */
  const DEPLOYED = "ghcr.io/organizzolini/persistence:0.0.0";

  const REVISION = "a".repeat(40);

  /** The one input persistence declares here. */
  const DOCKERFILE =
    "projects/common/persistence/infrastructure/docker/Dockerfile";

  /** The command line listing what changed since that commit. */
  const compare = `git diff --name-only --no-renames -z --end-of-options ${REVISION} HEAD`;

  /** Writes the persistence values file as a release left it. */
  const deploy = (): void => {
    writeFileTree(workspace, {
      [EXTENSION_VALUES]: `image:\n  repository: ghcr.io/organizzolini/persistence\n  tag: 0.0.0\n`,
    });
  };

  interface BuildOptions {
    /** What reading the CLI image's digest answers; its digest by default. */
    cliDigest?: ScriptedCommand;
    /** What reading the deployed image's commit answers; `REVISION` by default. */
    deployedRevision?: ScriptedCommand;
    /** `DRY_RUN`, as the environment sets it. */
    dryRun?: string;
    /** Image references the registry already holds. */
    held?: string[];
    /** Whether the declared inputs differ from the deployed image's. */
    inputsChanged?: boolean;
    /** Whether the workflow's output and scratch variables are set. */
    inWorkflow?: boolean;
    /** Whether a newer commit reached `main` during the run. */
    mainMoved?: boolean;
    /** Exit codes of the pushes, by command line. */
    pushes?: Record<string, number>;
    /** What pushing the CLI image prints. */
    pushOutput?: string;
    /** Image references whose version has its release tag; every one by default. */
    released?: string[];
  }

  /** Builds the service over a registry holding `held`, pushes as `pushes` says. */
  const buildService = async ({
    cliDigest = succeeded(`sha256:${digestOf(REFERENCES.cli)}\n`),
    deployedRevision = succeeded(`${REVISION}\n`),
    dryRun,
    held = Object.values(REFERENCES),
    inputsChanged = false,
    inWorkflow = false,
    mainMoved = false,
    pushes = {},
    pushOutput = "",
    released = Object.values(REFERENCES),
  }: BuildOptions = {}): Promise<PushImagesService> => {
    vi.stubEnv("DRY_RUN", dryRun);
    vi.stubEnv("RUNNER_TEMP", inWorkflow ? workspace : undefined);
    vi.stubEnv("GITHUB_ENV", path.join(workspace, "github-env"));
    vi.stubEnv(
      "GITHUB_OUTPUT",
      inWorkflow ? path.join(workspace, "github-output") : undefined,
    );

    const { fake, module } = await buildProcessesTestingModule(
      PushImagesService,
      {
        providers: [
          ImageInputsService,
          MainTipService,
          { provide: ConfigService, useValue: new ConfigService() },
        ],
      },
    );

    ({ execution } = fake);
    runs = scriptCommands(fake, {
      "git rev-parse FETCH_HEAD": succeeded(mainMoved ? "newer\n" : "base\n"),
      "git rev-parse HEAD": succeeded("base\n"),
      ...Object.fromEntries(
        Object.values(REFERENCES).flatMap((reference) => [
          [
            inspect(reference),
            held.includes(reference) ? succeeded() : failed(),
          ],
          [
            findTag(reference),
            released.includes(reference) ? succeeded() : failed(),
          ],
          [readDigest(reference), succeeded(`sha256:${digestOf(reference)}\n`)],
        ]),
      ),
      [compare]: succeeded(inputsChanged ? `${DOCKERFILE}\0` : "README.md\0"),
      "git ls-files -z": succeeded(`${DOCKERFILE}\0`),
      [push("caelundas-cli")]: succeeded(pushOutput),
      [readDigest(REFERENCES.cli)]: cliDigest,
      [readRevision(DEPLOYED)]: deployedRevision,
      ...Object.fromEntries(
        Object.entries(pushes).map(([line, status]) => [line, { status }]),
      ),
    });

    return module.resolve(PushImagesService);
  };

  /** Reads a file from the temporary workspace. */
  const read = (file: string): string =>
    fs.readFileSync(path.join(workspace, file), "utf8");

  /** The image pushes run, in the order they started. */
  const pushedLines = (): string[] =>
    runs
      .map(({ line }) => line)
      .filter((line) => line.endsWith(":docker:push"));

  let execution: ProcessesFake["execution"];
  let runs: CommandCall[];
  let workspace: string;

  beforeEach(() => {
    vi.mocked(setTimeout).mockClear();
    workspace = createTemporaryDirectory("workspace", TEMPORARY_ROOT);
    vi.spyOn(process, "cwd").mockReturnValue(workspace);
    writeFileTree(workspace, VALUES);
    vi.spyOn(console, "info").mockReturnValue(undefined);
  });

  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it("resolves with its dependencies", async () => {
    expect.hasAssertions();

    const { instance } = await buildTestingModule(PushImagesService, {
      mocks: [
        ConfigService,
        ExecutionService,
        ImageInputsService,
        MainTipService,
      ],
    });

    expect(instance).toBeInstanceOf(PushImagesService);
  });

  it("writes each project's own version into its file, keeping comments", async () => {
    expect.hasAssertions();

    const service = await buildService();

    await service.run();

    expect(read(API_VALUES)).toBe(
      "# api\nimage:\n  repository: ghcr.io/organizzolini/caelundas-api\n  # filled by the release\n  tag: 0.0.4\n",
    );
    expect(read(CLI_VALUES)).toBe(
      "image:\n  repository: ghcr.io/organizzolini/caelundas-cli\n  # filled by the release\n  tag: 1.2.3\n\njob: {}\n",
    );
    expect(read(WEB_VALUES)).toBe(
      "image:\n  repository: ghcr.io/organizzolini/caelundas-web\n  tag: 0.1.0\n",
    );
    expect(read(BASE_VALUES)).toBe(VALUES[BASE_VALUES]);
    expect(read(THIRD_PARTY_VALUES)).toBe(VALUES[THIRD_PARTY_VALUES]);
  });

  it.each([
    { field: "repository", value: "ghcr.io/organizzolini/a --config=evil" },
    { field: "repository", value: "ghcr.io/organizzolini/$(id)" },
    { field: "tag", value: "1.0.0;id" },
    { field: "tag", value: "--output=evil" },
  ])("runs nothing for an image $field of $value", async ({ field, value }) => {
    expect.hasAssertions();

    const deployed = {
      repository: "ghcr.io/organizzolini/persistence",
      tag: "0.0.0",
    };
    const image = { ...deployed, [field]: value };
    writeFileTree(workspace, {
      [EXTENSION_VALUES]: `image:\n  repository: "${image.repository}"\n  tag: "${image.tag}"\n`,
    });
    const service = await buildService();

    await expect(service.run()).rejects.toThrow(
      `❌ ${EXTENSION_VALUES}: image.${field} is not one a command line can take`,
    );
    expect(runs).toStrictEqual([]);
  });

  it("leaves a project that pushes no image untagged, though its values file names one", async () => {
    expect.hasAssertions();

    const service = await buildService();

    await service.run();

    expect(read(NO_IMAGE_VALUES)).toBe(VALUES[NO_IMAGE_VALUES]);
  });

  it("leaves an image untagged when its project has no project.json", async () => {
    expect.hasAssertions();

    const orphan = "projects/example/orphan/infrastructure/helm-values.yaml";
    writeFileTree(workspace, {
      [orphan]:
        "image:\n  repository: ghcr.io/organizzolini/orphan\n  tag: 1.0.0\n",
    });

    const service = await buildService();

    await service.run();

    expect(read(orphan)).toBe(
      "image:\n  repository: ghcr.io/organizzolini/orphan\n  tag: 1.0.0\n",
    );
  });

  it.each(['""', "''", '"0.0.3"', "'0.0.3'"])(
    "writes a plain tag over %s, keeping its comment",
    async (placeholder) => {
      expect.hasAssertions();

      writeFileTree(workspace, {
        [API_VALUES]: `image:\n  repository: ghcr.io/organizzolini/caelundas-api\n  tag: ${placeholder} # released\n`,
      });

      const service = await buildService();

      await service.run();

      expect(read(API_VALUES)).toBe(
        "image:\n  repository: ghcr.io/organizzolini/caelundas-api\n  tag: 0.0.4 # released\n",
      );
    },
  );

  it("writes a flow sequence the way the formatter does, without padding", async () => {
    expect.hasAssertions();

    writeFileTree(workspace, {
      [API_VALUES]:
        "image:\n  repository: ghcr.io/organizzolini/caelundas-api\nargs: [main.js, serve]\n",
    });

    const service = await buildService();

    await service.run();

    expect(read(API_VALUES)).toContain("args: [main.js, serve]\n");
  });

  it("tags a fourth image from its values file alone", async () => {
    expect.hasAssertions();

    const fourth =
      "projects/caelundas/caelundas-other/infrastructure/helm-values.yaml";

    writeFileTree(workspace, {
      [fourth]: "image:\n  repository: ghcr.io/organizzolini/other\n",
      "projects/caelundas/caelundas-other/package.json": '{"version":"3.0.0"}',
      "projects/caelundas/caelundas-other/project.json": IMAGE_PROJECT,
    });

    const service = await buildService();

    await service.run();

    expect(read(fourth)).toContain("tag: 3.0.0");
  });

  it("pushes the persistence extension image at its project's version, then tags its values file", async () => {
    expect.hasAssertions();

    const service = await buildService({
      held: [REFERENCES.api, REFERENCES.cli, REFERENCES.web],
    });

    await expect(service.run()).resolves.toBe(0);
    expect(pushedLines()).toStrictEqual([push("persistence")]);
    expect(read(EXTENSION_VALUES)).toContain("tag: 0.0.1\n");
  });

  it("keeps the deployed tag, pushing nothing, while the image's inputs are unchanged", async () => {
    expect.hasAssertions();

    deploy();
    const values = read(EXTENSION_VALUES);
    const service = await buildService();

    await expect(service.run()).resolves.toBe(0);
    expect(pushedLines()).toHaveLength(0);
    expect(read(EXTENSION_VALUES)).toBe(values);
    expect(console.info).toHaveBeenCalledWith(
      `⏭️ ${DEPLOYED} was built from the same inputs; keeping its tag`,
    );
  });

  it("keeps the deployed tag after a failed release left the next version pushed and untagged", async () => {
    expect.hasAssertions();

    deploy();
    const values = read(EXTENSION_VALUES);
    const service = await buildService({
      released: [REFERENCES.api, REFERENCES.cli, REFERENCES.web],
    });

    await expect(service.run()).resolves.toBe(0);
    expect(pushedLines()).toHaveLength(0);
    expect(read(EXTENSION_VALUES)).toBe(values);
    expect(runs.map(({ line }) => line)).not.toContain(
      readDigest(REFERENCES.extension),
    );
  });

  it("pushes and tags the version once an input changed", async () => {
    expect.hasAssertions();

    deploy();
    const service = await buildService({
      held: [REFERENCES.api, REFERENCES.cli, REFERENCES.web],
      inputsChanged: true,
    });

    await expect(service.run()).resolves.toBe(0);
    expect(pushedLines()).toStrictEqual([push("persistence")]);
    expect(read(EXTENSION_VALUES)).toContain("tag: 0.0.1\n");
  });

  it.each([
    { deployedRevision: failed("ERROR: not found\n"), image: "is gone" },
    { deployedRevision: succeeded("local\n"), image: "names no commit" },
  ])(
    "pushes and tags the version when the deployed image $image",
    async ({ deployedRevision }) => {
      expect.hasAssertions();

      deploy();
      const service = await buildService({
        deployedRevision,
        held: [REFERENCES.api, REFERENCES.cli, REFERENCES.web],
      });

      await expect(service.run()).resolves.toBe(0);
      expect(pushedLines()).toStrictEqual([push("persistence")]);
      expect(read(EXTENSION_VALUES)).toContain("tag: 0.0.1\n");
    },
  );

  it("keeps the deployed tag when a read of its image fails only once", async () => {
    expect.hasAssertions();

    deploy();
    const service = await buildService({
      deployedRevision: [
        failed("ERROR: 502 Bad Gateway\n"),
        succeeded(`${REVISION}\n`),
      ],
    });

    await expect(service.run()).resolves.toBe(0);
    expect(read(EXTENSION_VALUES)).toContain("tag: 0.0.0\n");
  });

  it("follows the version of a project that declares no inputs", async () => {
    expect.hasAssertions();

    const service = await buildService();

    await service.run();

    expect(runs.filter(({ line }) => line.startsWith("git diff"))).toHaveLength(
      0,
    );
  });

  it("says it keeps the tag on a dry run, and would not write it", async () => {
    expect.hasAssertions();

    deploy();
    const service = await buildService({ dryRun: "1" });

    await service.run();

    expect(console.info).toHaveBeenCalledWith(
      `⏭️ ${DEPLOYED} was built from the same inputs; keeping its tag`,
    );
    expect(console.info).not.toHaveBeenCalledWith(
      `🌵 Dry run, would write image.tag 0.0.1 to ${EXTENSION_VALUES}`,
    );
  });

  it("pushes only the images the registry lacks, then tags every image", async () => {
    expect.hasAssertions();

    const service = await buildService({
      held: [REFERENCES.api, REFERENCES.web, REFERENCES.extension],
    });

    await expect(service.run()).resolves.toBe(0);
    expect(pushedLines()).toStrictEqual([
      "pnpm exec nx run caelundas-cli:docker:push",
    ]);
    expect(read(CLI_VALUES)).toContain("tag: 1.2.3\n");
    expect(read(API_VALUES)).toContain("tag: 0.0.4\n");
  });

  it("pushes again an image the registry holds but no release tagged", async () => {
    expect.hasAssertions();

    const service = await buildService({
      released: [REFERENCES.cli, REFERENCES.web, REFERENCES.extension],
    });

    await expect(service.run()).resolves.toBe(0);
    expect(pushedLines()).toStrictEqual([push("caelundas-api")]);
    expect(read(API_VALUES)).toContain("tag: 0.0.4\n");
  });

  it("steps aside before pushing anything when main has moved", async () => {
    expect.hasAssertions();

    const service = await buildService({
      held: [],
      inWorkflow: true,
      mainMoved: true,
    });

    await expect(service.run()).resolves.toBe(0);
    expect(pushedLines()).toHaveLength(0);
    expect(read("github-env")).toBe("RELEASE_SUPERSEDED=true\n");
    expect(fs.existsSync(path.join(workspace, "github-output"))).toBe(false);
    expect(read(API_VALUES)).toBe(VALUES[API_VALUES]);
  });

  it("pushes nothing when the registry holds every image, and says so", async () => {
    expect.hasAssertions();

    const service = await buildService();

    await service.run();

    expect(pushedLines()).toHaveLength(0);
    expect(console.info).toHaveBeenCalledWith(
      `⏭️ ${REFERENCES.cli} is already pushed`,
    );
  });

  it("records the digest of each pushed image for the attestation step", async () => {
    expect.hasAssertions();

    const service = await buildService({
      held: [REFERENCES.api, REFERENCES.extension],
      inWorkflow: true,
    });

    await service.run();

    expect(read("image-attestation-subjects.txt")).toBe(
      `${digestOf(REFERENCES.cli)}  ghcr.io/organizzolini/caelundas-cli\n${digestOf(REFERENCES.web)}  ghcr.io/organizzolini/caelundas-web\n`,
    );
    expect(read("github-output")).toBe("attest-images=true\n");
  });

  it("records nothing when no image was pushed", async () => {
    expect.hasAssertions();

    const service = await buildService({ inWorkflow: true });

    await service.run();

    expect(fs.existsSync(path.join(workspace, "github-output"))).toBe(false);
    expect(
      fs.existsSync(path.join(workspace, "image-attestation-subjects.txt")),
    ).toBe(false);
  });

  it("records nothing outside a workflow, and still pushes", async () => {
    expect.hasAssertions();

    const service = await buildService({
      held: [REFERENCES.api, REFERENCES.extension],
    });

    await expect(service.run()).resolves.toBe(0);
    expect(pushedLines()).toHaveLength(2);
  });

  it("prints what it would push and write on a dry run, changing nothing", async () => {
    expect.hasAssertions();

    const service = await buildService({
      dryRun: "1",
      held: [REFERENCES.api],
      inWorkflow: true,
      mainMoved: true,
    });

    await service.run();

    expect(pushedLines()).toHaveLength(0);
    expect(console.info).toHaveBeenCalledWith(
      `🌵 Dry run, would push ${REFERENCES.cli}`,
    );
    expect(console.info).toHaveBeenCalledWith(
      `🌵 Dry run, would write image.tag 1.2.3 to ${CLI_VALUES}`,
    );
    expect(fs.existsSync(path.join(workspace, "github-output"))).toBe(false);
    expect(read(CLI_VALUES)).toBe(VALUES[CLI_VALUES]);
  });

  it("starts no push after a failed one, tags nothing, and records what the others pushed", async () => {
    expect.hasAssertions();

    const service = await buildService({
      held: [],
      inWorkflow: true,
      pushes: { [push("caelundas-cli")]: 3 },
    });

    await expect(service.run()).resolves.toBe(3);
    expect(pushedLines()).toStrictEqual([
      push("caelundas-api"),
      push("caelundas-cli"),
      push("caelundas-web"),
    ]);
    expect(read("image-attestation-subjects.txt")).toBe(
      `${digestOf(REFERENCES.api)}  ghcr.io/organizzolini/caelundas-api\n${digestOf(REFERENCES.web)}  ghcr.io/organizzolini/caelundas-web\n`,
    );
    expect(read(API_VALUES)).toBe(VALUES[API_VALUES]);
  });

  it("records what the others pushed when one image's digest cannot be read", async () => {
    expect.hasAssertions();

    const service = await buildService({
      cliDigest: failed("ERROR: 502 Bad Gateway\n"),
      held: [REFERENCES.extension],
      inWorkflow: true,
    });

    await expect(service.run()).rejects.toThrow("Cannot read the digest");
    expect(read("image-attestation-subjects.txt")).toBe(
      `${digestOf(REFERENCES.api)}  ghcr.io/organizzolini/caelundas-api\n${digestOf(REFERENCES.web)}  ghcr.io/organizzolini/caelundas-web\n`,
    );
  });

  it("pushes three images at once, and the next when one is done", async () => {
    expect.hasAssertions();

    const service = await buildService({ held: [] });
    const finish: (() => void)[] = [];
    vi.spyOn(execution, "executeAsync").mockImplementation(async (command) => {
      runs.push({ line: command.join(" "), options: {} });
      await new Promise<void>((resolve) => {
        finish.push(resolve);
      });

      return { status: 0, stderr: "", stdout: "", timedOut: false };
    });

    const running = service.run();

    await vi.waitFor(() => {
      expect(pushedLines()).toHaveLength(3);
    });

    finish[0]?.();

    await vi.waitFor(() => {
      expect(pushedLines()).toHaveLength(4);
    });

    for (const resolve of finish) resolve();

    await expect(running).resolves.toBe(0);
  });

  it("prints a push's output after it ends", async () => {
    expect.hasAssertions();

    const service = await buildService({
      held: [REFERENCES.api, REFERENCES.web, REFERENCES.extension],
      pushOutput: "#1 building\n",
    });

    await service.run();

    expect(console.info).toHaveBeenCalledWith(`🐳 Pushing ${REFERENCES.cli}`);
    expect(console.info).toHaveBeenCalledWith("#1 building\n");
  });

  it("reads a digest again after a failed read, and records it", async () => {
    expect.hasAssertions();

    const service = await buildService({
      cliDigest: [
        failed("ERROR: 502 Bad Gateway\n"),
        succeeded(`sha256:${digestOf(REFERENCES.cli)}\n`),
      ],
      held: [REFERENCES.api, REFERENCES.web, REFERENCES.extension],
      inWorkflow: true,
    });

    await expect(service.run()).resolves.toBe(0);
    expect(setTimeout).toHaveBeenCalledExactlyOnceWith(5000);
    expect(console.info).toHaveBeenCalledWith(
      `❌ Cannot read the digest of ${REFERENCES.cli}: ERROR: 502 Bad Gateway\n🔁 Trying again in 5s`,
    );
    expect(read("image-attestation-subjects.txt")).toBe(
      `${digestOf(REFERENCES.cli)}  ghcr.io/organizzolini/caelundas-cli\n`,
    );
    expect(read(CLI_VALUES)).toContain("tag: 1.2.3\n");
  });

  it.each([
    {
      cliDigest: failed("ERROR: 502 Bad Gateway\n"),
      outcome: "fails",
      reason: ": ERROR: 502 Bad Gateway",
    },
    { cliDigest: succeeded(""), outcome: "gives no digest", reason: "" },
  ])(
    "stops, tagging nothing, when every digest read $outcome",
    async ({ cliDigest, reason }) => {
      expect.hasAssertions();

      const service = await buildService({
        cliDigest,
        held: [REFERENCES.api, REFERENCES.web, REFERENCES.extension],
      });

      await expect(service.run()).rejects.toThrow(
        new Error(`❌ Cannot read the digest of ${REFERENCES.cli}${reason}`),
      );
      expect(
        runs.filter(({ line }) => line === readDigest(REFERENCES.cli)),
      ).toHaveLength(4);
      expect(setTimeout).toHaveBeenCalledTimes(3);
      expect(read(CLI_VALUES)).toBe(VALUES[CLI_VALUES]);
    },
  );

  it("fails when no values file names an image", async () => {
    expect.hasAssertions();

    fs.rmSync(path.join(workspace, "projects"), { recursive: true });

    const service = await buildService();

    await expect(service.run()).rejects.toThrow(
      "No Helm values file sets image.repository",
    );
  });

  it("refuses a project version that is not a release version", async () => {
    expect.hasAssertions();

    writeFileTree(workspace, {
      "projects/caelundas/caelundas-web/package.json": '{"version":"latest"}',
    });

    const service = await buildService();

    await expect(service.run()).rejects.toThrow(
      `"${WEB_VALUES}: latest" is not a release version`,
    );
  });

  it("commits the same glob semantic-release does", () => {
    expect.hasAssertions();

    const config = fs.readFileSync(
      path.join(
        import.meta.dirname,
        "../../../../configuration/repository/release.config.cjs",
      ),
      "utf8",
    );

    expect(config).toContain(`"${VALUES_GLOB}"`);
  });

  it("commits the version and changelog of every project it reads a tag from", () => {
    expect.hasAssertions();

    const root = path.join(import.meta.dirname, "../../../..");
    const config = fs.readFileSync(
      path.join(root, "configuration/repository/release.config.cjs"),
      "utf8",
    );
    const assets = [...config.matchAll(/"(?<glob>projects\/[^"]+)"/gv)].map(
      ({ groups }) => groups?.["glob"] ?? "",
    );
    const projects = fs
      .globSync(VALUES_GLOB, { cwd: root })
      .map((file) => path.dirname(path.dirname(file)))
      .filter((project) =>
        fs
          .readFileSync(path.join(root, project, "project.json"), "utf8")
          .includes(`"${IMAGE_PROJECT_TAG}"`),
      );
    const missing = projects
      .flatMap((project) => [
        `${project}/package.json`,
        `${project}/documentation/CHANGELOG.md`,
      ])
      .filter((file) => !assets.some((glob) => path.matchesGlob(file, glob)));

    expect(projects).toContain("projects/common/persistence");
    expect(missing).toStrictEqual([]);
  });

  it("builds every application image from one install stage", () => {
    expect.hasAssertions();

    const directory = path.join(
      import.meta.dirname,
      "../../../../infrastructure/docker/application",
    );
    const stages = fs
      .globSync("*.Dockerfile", { cwd: directory })
      .map((file) => fs.readFileSync(path.join(directory, file), "utf8"))
      .map((text) => /^FROM \S+ AS install$.*?(?=\n\n)/msv.exec(text)?.[0]);

    expect(stages).toHaveLength(3);
    expect(new Set(stages).size).toBe(1);
    // An argument of one image, or no stage at all, would end the sharing.
    expect(stages[0]).toMatch(/pnpm install/v);
    expect(stages[0]).not.toMatch(/^ARG /mv);
  });
});
