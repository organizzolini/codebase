import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";

import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { ExecutionService } from "@codebase/processes";
import { buildProcessesTestingModule } from "@codebase/processes/testing";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { DependencyOverridesService } from "./dependency-overrides.service";

const WORKSPACE = `minimumReleaseAge: 10080
overrides:
  # why multer is here
  multer@<2.5.0: ^2.5.0
  # why domutils is here
  domutils@>=1.0.0 <=4.0.2: ^4.1.0
  "@graphql-tools/utils@<=12.0.1": ^12.0.2
  ws@>=8.0.0 <8.23.0: ^8.23.0
  # why react-is is here
  recharts>react-is: ^19.3.1
  pinned: ^9.3.1
catalog:
  # why zod is here
  zod: ^4.6.7
patchedDependencies:
  domutils@4.1.2: patches/domutils@4.1.2.patch
  other@1.0.0: patches/other@1.0.0.patch
`;

const ORIGINAL_LOCKFILE =
  "packages:\n  pnpm@12.23.0: {}\n---\npackages:\n  domutils@4.1.2: {}\n";

const TRIAL_LOCKFILE =
  "packages:\n  pnpm@12.23.0: {}\n---\npackages:\n  domutils@3.2.2: {}\n";

/** An audit report with one advisory for each `name`, `version` pair. */
const auditReport = (...found: [name: string, version: string][]): string =>
  JSON.stringify({
    advisories: Object.fromEntries(
      found.map(([name, version], index) => [
        String(index),
        { findings: [{ version }], module_name: name },
      ]),
    ),
  });

describe(DependencyOverridesService, () => {
  let built: Awaited<
    ReturnType<typeof buildProcessesTestingModule<DependencyOverridesService>>
  >;
  let root: string;

  /** Reads a file of the temporary workspace. */
  const read = (file: string): string =>
    readFileSync(path.join(root, file), "utf8");

  /** Runs `effect` in place of the given pnpm command, which then succeeds. */
  const during = (line: string, effect: () => void): void => {
    const execute = built.fake.execution.execute.bind(built.fake.execution);

    vi.spyOn(built.fake.execution, "execute").mockImplementation(
      (command, options) => {
        if (command.join(" ") === line) effect();

        return execute(command, options);
      },
    );
  };

  beforeEach(async () => {
    built = await buildProcessesTestingModule(DependencyOverridesService);
    root = mkdtempSync(path.join(tmpdir(), "dependency-overrides-"));
    writeFileSync(path.join(root, "pnpm-workspace.yaml"), WORKSPACE);
    writeFileSync(path.join(root, "pnpm-lock.yaml"), ORIGINAL_LOCKFILE);
    built.fake.script(["pnpm", "audit", "--json"], {
      status: 1,
      stdout: auditReport(
        ["domutils", "3.2.2"],
        ["@graphql-tools/utils", "11.2.2"],
        ["hono", "4.13.23"],
        ["ws", "7.0.0"],
      ),
    });
  });

  afterEach(() => {
    rmSync(root, { recursive: true });
  });

  it("resolves with its dependencies", async () => {
    expect.hasAssertions();

    const { instance } = await buildTestingModule(DependencyOverridesService, {
      mocks: [ExecutionService],
    });

    expect(instance).toBeInstanceOf(DependencyOverridesService);
  });

  it("removes only the overrides matching no vulnerable version, each with its comment", () => {
    expect(built.instance.refresh(root)).toStrictEqual({
      added: [],
      exempted: [],
      removed: ["multer@<2.5.0", "ws@>=8.0.0 <8.23.0"],
      unpatched: [],
    });
    expect(read("pnpm-workspace.yaml")).toBe(
      WORKSPACE.replace(
        "  # why multer is here\n  multer@<2.5.0: ^2.5.0\n",
        "",
      ).replace("  ws@>=8.0.0 <8.23.0: ^8.23.0\n", ""),
    );
  });

  it("audits a tree with no advisory override and none of their patches", () => {
    let trial = "";

    during("pnpm audit --json", () => {
      trial = read("pnpm-workspace.yaml");
    });
    built.instance.refresh(root);

    expect(trial).toBe(`minimumReleaseAge: 10080
overrides:
  # why react-is is here
  recharts>react-is: ^19.3.1
  pinned: ^9.3.1
catalog:
  # why zod is here
  zod: ^4.6.7
patchedDependencies:
  other@1.0.0: patches/other@1.0.0.patch
`);
  });

  it("resolves the kept overrides from the original lockfile, then fixes and installs", () => {
    during("pnpm audit --json", () => {
      writeFileSync(path.join(root, "pnpm-lock.yaml"), TRIAL_LOCKFILE);
    });
    built.instance.refresh(root);

    expect(read("pnpm-lock.yaml")).toBe(ORIGINAL_LOCKFILE);
    expect(built.fake.commands).toStrictEqual([
      "pnpm install --lockfile-only --no-frozen-lockfile --ignore-scripts",
      "pnpm audit --json",
      "pnpm install --lockfile-only --no-frozen-lockfile --ignore-scripts",
      "pnpm audit --fix --audit-level=moderate",
      "pnpm install --no-frozen-lockfile",
    ]);
  });

  it("drops a stale override's patch once nothing resolves to it", () => {
    built.fake.script(["pnpm", "audit", "--json"], { stdout: auditReport() });
    during("pnpm audit --json", () => {
      writeFileSync(path.join(root, "pnpm-lock.yaml"), TRIAL_LOCKFILE);
    });

    expect(built.instance.refresh(root).unpatched).toStrictEqual([
      "patches/domutils@4.1.2.patch",
    ]);
    expect(read("pnpm-workspace.yaml")).toContain(
      "patchedDependencies:\n  other@1.0.0:",
    );
  });

  it("keeps a stale override's patch while something still resolves to it", () => {
    built.fake.script(["pnpm", "audit", "--json"], { stdout: auditReport() });

    expect(built.instance.refresh(root).unpatched).toStrictEqual([]);
    expect(read("pnpm-workspace.yaml")).toContain("domutils@4.1.2:");
  });

  it("recognizes a prerelease range as an advisory's", () => {
    writeFileSync(
      path.join(root, "pnpm-workspace.yaml"),
      "overrides:\n  ws@>=8.0.0-beta.1 <8.0.0: ^8.0.0\n  a@<2>b: ^1.0.0\n",
    );

    expect(built.instance.refresh(root).removed).toStrictEqual([
      "ws@>=8.0.0-beta.1 <8.0.0",
    ]);
  });

  it("accepts sections and a lockfile with nothing in them", () => {
    writeFileSync(
      path.join(root, "pnpm-workspace.yaml"),
      "overrides:\npatchedDependencies:\nminimumReleaseAgeExclude:\n",
    );
    writeFileSync(path.join(root, "pnpm-lock.yaml"), "packages:\n");

    expect(built.instance.refresh(root).removed).toStrictEqual([]);
  });

  it("outlives an interrupt while the files are changed, and only then", () => {
    const before = process.listenerCount("SIGINT");
    let held = 0;

    during("pnpm audit --json", () => {
      held = process.listenerCount("SIGINT");
    });
    built.instance.refresh(root);

    expect(held).toBe(before + 1);
    expect(process.listenerCount("SIGINT")).toBe(before);
  });

  it("reports the overrides added and the versions pnpm exempted from the cooldown", () => {
    during("pnpm audit --fix --audit-level=moderate", () => {
      writeFileSync(
        path.join(root, "pnpm-workspace.yaml"),
        `${WORKSPACE.replace("overrides:", "overrides:\n  tar@<8.0.2: ^8.0.2")}minimumReleaseAgeExclude:\n  - tar@8.0.2\n`,
      );
    });

    expect(built.instance.refresh(root)).toMatchObject({
      added: ["tar@<8.0.2"],
      exempted: ["tar@8.0.2"],
    });
  });

  it("drops a section it empties, and accepts a file without one", () => {
    built.fake.script(["pnpm", "audit", "--json"], { stdout: auditReport() });
    writeFileSync(
      path.join(root, "pnpm-workspace.yaml"),
      "packages:\n  - a\noverrides:\n  ws@<8.23.0: ^8.23.0\n",
    );

    built.instance.refresh(root);

    expect(read("pnpm-workspace.yaml")).toBe("packages:\n  - a\n");
    expect(built.instance.refresh(root).removed).toStrictEqual([]);
  });

  it.each([
    ["the registry answers with an error", '{"error":{"code":"ERR"}}'],
    ["the audit prints no JSON", ""],
  ])("puts both files back when %s", (_reason, stdout) => {
    built.fake.script(["pnpm", "audit", "--json"], { status: 1, stdout });
    during("pnpm audit --json", () => {
      writeFileSync(path.join(root, "pnpm-lock.yaml"), TRIAL_LOCKFILE);
    });

    expect(() => built.instance.refresh(root)).toThrow(
      "pnpm audit gave no report",
    );
    expect(read("pnpm-workspace.yaml")).toBe(WORKSPACE);
    expect(read("pnpm-lock.yaml")).toBe(ORIGINAL_LOCKFILE);
  });

  it("puts both files back and says why when pnpm refuses the result", () => {
    built.fake.script(["pnpm", "install", "--no-frozen-lockfile"], {
      status: 1,
      stdout: "ERR_PNPM_UNUSED_PATCH",
    });

    expect(() => built.instance.refresh(root)).toThrow("ERR_PNPM_UNUSED_PATCH");
    expect(read("pnpm-workspace.yaml")).toBe(WORKSPACE);
  });
});
