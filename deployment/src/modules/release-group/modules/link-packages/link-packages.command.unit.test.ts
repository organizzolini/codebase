import { hash } from "node:crypto";
import fs from "node:fs";
import path from "node:path";

import { ConfigService } from "@nestjs/config";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { expectLoggerContext } from "@codebase/observability/testing";
import { ExecutionService } from "@codebase/processes";
import {
  buildProcessesTestingModule,
  nxCommandLine,
} from "@codebase/processes/testing";
import {
  createTemporaryDirectory,
  failed,
  succeeded,
  writeFileTree,
} from "@codebase/testing";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { scriptCommands, TEMPORARY_ROOT } from "../../../../../testing/mocks";
import { ReleaseGroupService } from "../../release-group.service";

import { LinkPackagesCommand } from "./link-packages.command";
import { LinkPackagesService } from "./link-packages.service";

import type {
  CommandCall,
  ScriptedCommand,
} from "../../../../../testing/mocks";

/** The packages in the temporary workspace, by project. */
const PACKAGES = { cli: "1.0.0", core: "2.0.0", fresh: "0.1.0" };

const CREATE_RECORD =
  "gh api --method POST orgs/owner/artifacts/metadata/storage-record --input *";

/** What npm serves as the given package's tarball, in these tests. */
const tarballOf = (project: string): string => `tarball of ${project}`;

/** The tarball URL npm metadata lists for the given package and version. */
const tarballUrlOf = (
  project: string,
  version: string,
  registry: string,
): string => `${registry}@tool/${project}/-/${project}-${version}.tgz`;

/** The sha256 checksum of the given package's tarball. */
const checksumOf = (project: string): string =>
  hash("sha256", tarballOf(project));

/** The integrity pnpm reports for the given package's published tarball. */
const integrityOf = (project: string): string =>
  `sha512-${hash("sha512", tarballOf(project), "base64")}`;

/** The command line that asks for a digest's storage records. */
const recordsLine = (project: string): string =>
  `gh api orgs/owner/artifacts/sha256:${checksumOf(project)}/metadata/storage-records`;

describe(LinkPackagesCommand, () => {
  const moduleOptions = {
    mocks: [LinkPackagesService],
    providers: [ExecutionService],
  };
  const originalExitCode = process.exitCode;
  let recordBodies: unknown[];
  let outputFile: string;
  let reportLines: string[];
  let runnerTemp: string;
  let workspace: string;

  /** Release group: `cli` published, `core` already on npm, `fresh` neither. */
  const script = (): Record<string, ScriptedCommand> => ({
    [CREATE_RECORD]: succeeded("{}"),
    "curl *": succeeded(),
    "npm view @tool/cli@1.0.0 dist.tarball --registry https://registry.npmjs.org/":
      succeeded(
        `${tarballUrlOf("cli", "1.0.0", "https://registry.npmjs.org/")}\n`,
      ),
    "npm view @tool/core@2.0.0 dist.tarball --registry https://registry.npmjs.org/":
      succeeded(
        `${tarballUrlOf("core", "2.0.0", "https://registry.npmjs.org/")}\n`,
      ),
    "npm view @tool/core@2.0.0 version --registry https://registry.npmjs.org":
      succeeded("2.0.0\n"),
    "npm view @tool/fresh@0.1.0 version --registry https://registry.npmjs.org":
      failed("E404"),
    [nxCommandLine("graph *")]: succeeded(),
    [nxCommandLine("show projects --projects projects/ic-suite/*/* --json")]:
      succeeded(JSON.stringify(Object.keys(PACKAGES))),
    "pnpm --dir projects/ic-suite/tool/cli pack --out *": succeeded(),
    [recordsLine("cli")]: { status: 1, stderr: "HTTP 404", stdout: "{}" },
    [recordsLine("core")]: succeeded(
      JSON.stringify({
        storage_records: [{ registry_url: "https://registry.npmjs.org/" }],
      }),
    ),
  });

  /** Runs the command over the processes fake, scripted by answers. */
  const runCommand = async (
    answers: Record<string, ScriptedCommand>,
  ): Promise<CommandCall[]> => {
    const { fake, module } = await buildProcessesTestingModule(
      LinkPackagesCommand,
      {
        providers: [
          LinkPackagesService,
          ReleaseGroupService,
          { provide: ConfigService, useValue: new ConfigService() },
        ],
      },
    );
    const calls = scriptCommands(fake, answers, {
      [CREATE_RECORD]: (command): void => {
        recordBodies.push(
          JSON.parse(fs.readFileSync(String(command.at(-1)), "utf8")),
        );
      },
      "curl *": (command): void => {
        const output = String(command[command.indexOf("--output") + 1]);
        const project = /\/-\/(?<project>[a-z]+)-/v.exec(String(command.at(-1)))
          ?.groups?.["project"];
        fs.writeFileSync(output, tarballOf(String(project)));
      },
      [nxCommandLine("graph *")]: (command): void => {
        fs.writeFileSync(
          String(command.at(-1)).replace("--file=", ""),
          JSON.stringify({
            graph: {
              nodes: Object.fromEntries(
                Object.keys(PACKAGES).map((project) => [
                  project,
                  { data: { root: `projects/ic-suite/tool/${project}` } },
                ]),
              ),
            },
          }),
        );
      },
      "pnpm --dir projects/ic-suite/tool/cli pack --out *": (command): void => {
        fs.writeFileSync(String(command.at(-1)), tarballOf("cli"));
      },
    });
    const subject = await module.resolve(LinkPackagesCommand);

    await subject.run();

    return calls;
  };

  beforeEach(() => {
    process.exitCode = undefined;
    recordBodies = [];
    reportLines = [];
    workspace = createTemporaryDirectory("workspace", TEMPORARY_ROOT);
    runnerTemp = createTemporaryDirectory("workspace", TEMPORARY_ROOT);
    outputFile = path.join(runnerTemp, "github-output");
    fs.writeFileSync(outputFile, "");
    fs.writeFileSync(
      path.join(runnerTemp, "newly-published.txt"),
      `@tool/cli@1.0.0 ${integrityOf("cli")}\n`,
    );
    vi.spyOn(process, "cwd").mockReturnValue(workspace);
    writeFileTree(workspace, {
      "nx.json": JSON.stringify({
        release: { projects: ["projects/ic-suite/*/*"] },
      }),
    });
    for (const [project, version] of Object.entries(PACKAGES)) {
      writeFileTree(workspace, {
        [`projects/ic-suite/tool/${project}/package.json`]: JSON.stringify({
          name: `@tool/${project}`,
          version,
        }),
      });
    }
    vi.stubEnv("GITHUB_OUTPUT", outputFile);
    vi.stubEnv("GITHUB_REPOSITORY", "owner/codebase");
    vi.stubEnv("GITHUB_REPOSITORY_OWNER", "owner");
    vi.stubEnv("NPM_REGISTRY", undefined);
    vi.stubEnv("RUNNER_TEMP", runnerTemp);
    vi.spyOn(console, "info").mockImplementation((line: unknown): void => {
      reportLines.push(String(line));
    });
    vi.spyOn(console, "error").mockImplementation((line: unknown): void => {
      reportLines.push(String(line));
    });
  });

  afterEach(() => {
    vi.unstubAllEnvs();
    process.exitCode = originalExitCode;
  });

  it("resolves with its dependencies", async () => {
    expect.hasAssertions();

    const { instance } = await buildTestingModule(
      LinkPackagesCommand,
      moduleOptions,
    );

    expect(instance).toBeInstanceOf(LinkPackagesCommand);
  });

  it("sets logger context", async () => {
    expect.hasAssertions();

    await expectLoggerContext(LinkPackagesCommand, moduleOptions);
  });

  it("links what has no record and lists only this run's packages to attest", async () => {
    expect.hasAssertions();

    const calls = await runCommand(script());

    expect(reportLines).toStrictEqual([
      "🔗 Linking @tool/cli@1.0.0 to owner/codebase",
      "🔗 @tool/core@2.0.0 is already linked",
    ]);
    expect(
      fs.readFileSync(
        path.join(runnerTemp, "attestation-subjects.txt"),
        "utf8",
      ),
    ).toBe(`${checksumOf("cli")}  @tool/cli@1.0.0\n`);
    expect(fs.readFileSync(outputFile, "utf8")).toBe("attest=true\n");
    expect(
      calls.some(({ line }) => line.startsWith("npm view @tool/cli@1.0.0")),
    ).toBe(false);

    const curls = calls
      .map(({ line }) => line)
      .filter((line) => line.startsWith("curl"));

    expect(curls).toStrictEqual([
      `curl --silent --show-error --fail --location --retry 48 --retry-all-errors --retry-delay 10 --retry-max-time 480 --output ${curls[0]?.split(" ").at(-2)} ${tarballUrlOf("core", "2.0.0", "https://registry.npmjs.org/")}`,
    ]);
    expect(recordBodies).toStrictEqual([
      {
        artifact_url: "https://www.npmjs.com/package/@tool/cli/v/1.0.0",
        digest: `sha256:${checksumOf("cli")}`,
        github_repository: "codebase",
        name: "@tool/cli",
        registry_url: "https://registry.npmjs.org/",
        status: "active",
        version: "1.0.0",
      },
    ]);
    expect(fs.readdirSync(runnerTemp).toSorted()).toStrictEqual([
      "attestation-subjects.txt",
      "github-output",
      "newly-published.txt",
    ]);
    expect(process.exitCode).toBe(0);
  });

  it("sets no output when nothing was published by this run", async () => {
    expect.hasAssertions();

    fs.rmSync(path.join(runnerTemp, "newly-published.txt"));
    await runCommand({
      ...script(),
      "npm view @tool/cli@1.0.0 version --registry https://registry.npmjs.org":
        failed("E404"),
    });

    expect(reportLines).toStrictEqual([
      "🔗 @tool/core@2.0.0 is already linked",
    ]);
    expect(fs.readFileSync(outputFile, "utf8")).toBe("");
    expect(process.exitCode).toBe(0);
  });

  it("still lists the others to attest when one package fails to link", async () => {
    expect.hasAssertions();

    await runCommand({
      ...script(),
      [CREATE_RECORD]: failed("HTTP 422\n"),
      [recordsLine("core")]: succeeded("not json"),
    });

    expect(reportLines).toStrictEqual([
      "🔗 Linking @tool/cli@1.0.0 to owner/codebase",
      "❌ @tool/cli@1.0.0: HTTP 422",
      "🔗 Linking @tool/core@2.0.0 to owner/codebase",
      "❌ @tool/core@2.0.0: HTTP 422",
    ]);
    expect(fs.readFileSync(outputFile, "utf8")).toBe("attest=true\n");
    expect(process.exitCode).toBe(1);
  });

  it.each([
    {
      answers: {},
      published: "sha512-other",
      reason: "packs to other bytes than were published",
    },
    {
      answers: {
        "pnpm --dir projects/ic-suite/tool/cli pack --out *": failed("broken"),
      },
      published: integrityOf("cli"),
      reason: "cannot be packed",
    },
  ])(
    "hashes npm's copy of a new package that $reason",
    async ({ answers, published }) => {
      expect.hasAssertions();

      fs.writeFileSync(
        path.join(runnerTemp, "newly-published.txt"),
        `@tool/cli@1.0.0 ${published}\n`,
      );
      const calls = await runCommand({ ...script(), ...answers });

      expect(
        calls.some(({ line }) =>
          line.endsWith(
            tarballUrlOf("cli", "1.0.0", "https://registry.npmjs.org/"),
          ),
        ),
      ).toBe(true);
      expect(
        fs.readFileSync(
          path.join(runnerTemp, "attestation-subjects.txt"),
          "utf8",
        ),
      ).toBe(`${checksumOf("cli")}  @tool/cli@1.0.0\n`);
      expect(process.exitCode).toBe(0);
    },
  );

  it("fails a package whose tarball cannot be downloaded", async () => {
    expect.hasAssertions();

    await runCommand({
      ...script(),
      "curl *": failed("curl: (22) 404\n", 22),
    });

    expect(reportLines).toStrictEqual([
      "🔗 Linking @tool/cli@1.0.0 to owner/codebase",
      "❌ @tool/core@2.0.0: curl: (22) 404",
    ]);
    expect(fs.readFileSync(outputFile, "utf8")).toBe("attest=true\n");
    expect(process.exitCode).toBe(1);
  });

  it("falls back to the conventional tarball URL when npm metadata is empty", async () => {
    expect.hasAssertions();

    const calls = await runCommand({
      ...script(),
      "npm view @tool/core@2.0.0 dist.tarball --registry https://registry.npmjs.org/":
        succeeded("\n"),
    });

    expect(
      calls.some(({ line }) =>
        line.endsWith("https://registry.npmjs.org/@tool/core/-/core-2.0.0.tgz"),
      ),
    ).toBe(true);
    expect(process.exitCode).toBe(0);
  });

  it("records nothing on GitHub when rehearsing, but still lists what to attest", async () => {
    expect.hasAssertions();

    vi.stubEnv("NPM_REGISTRY", "http://localhost:4873");
    const calls = await runCommand({
      ...script(),
      "npm view @tool/core@2.0.0 version --registry http://localhost:4873":
        failed(),
      "npm view @tool/fresh@0.1.0 version --registry http://localhost:4873":
        failed(),
    });

    expect(calls.some(({ line }) => line.startsWith("gh "))).toBe(false);
    expect(reportLines).toStrictEqual([
      "🧪 @tool/cli@1.0.0 is not recorded on GitHub in a rehearsal",
    ]);
    expect(fs.readFileSync(outputFile, "utf8")).toBe("attest=true\n");
    expect(process.exitCode).toBe(0);
  });

  it("fails, naming the variable, before reading the group", async () => {
    expect.hasAssertions();

    vi.stubEnv("GITHUB_OUTPUT", undefined);
    const calls = await runCommand({});

    expect(reportLines).toStrictEqual(["❌ GITHUB_OUTPUT is unset"]);
    expect(calls).toHaveLength(0);
    expect(process.exitCode).toBe(1);
  });
});
