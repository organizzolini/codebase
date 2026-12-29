import { execFileSync } from "node:child_process";
import { readFileSync, rmSync } from "node:fs";
import { readFile, writeFile } from "node:fs/promises";
import path from "node:path";

import {
  ChangesModule,
  ChangesService,
  ComparisonModule,
  ComparisonService,
  RunModule,
  RunService,
} from "@codometer/core";
import { Test } from "@nestjs/testing";
import {
  afterAll,
  beforeAll,
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from "vitest";
import { z } from "zod";

import { ExecutionService } from "@codebase/processes";
import { createTemporaryDirectory, writeFileTree } from "@codebase/testing";

import { environmentWithoutGit } from "./mocks";

import type { TestingModule } from "@nestjs/testing";

const CONFIGURATION = path.resolve(
  import.meta.dirname,
  "../../configuration/ic-suite/codometer.config.ts",
);

/** A side's request file: the projects it is to measure. */
const requestSchema = z.object({ projects: z.array(z.unknown()) });

/** The services `codometer compare` runs, one set for the file. */
let codometer: TestingModule;

/** What a branch does to `main`, which holds `base`. */
interface Changes {
  base?: Record<string, string>;
  removed?: string[];
}

/**
 * Stands in for each side's process, which measures the projects' sizes and
 * counts. No change type reads those, and each process compiles codometer anew.
 */
function answerForSides(): void {
  const execution = codometer.get(ExecutionService, { strict: false });

  vi.spyOn(execution, "executeAsync").mockImplementation(async (command) => {
    // A side's command ends in its request and output files.
    const [request = "", output = ""] = command.slice(-2);
    const { projects } = requestSchema.parse(
      JSON.parse(await readFile(request, "utf8")),
    );
    const outcomes = projects.map(() => ({
      report: { failures: [], targets: [] },
    }));
    await writeFile(output, JSON.stringify({ outcomes }));

    return { status: 0, stderr: "", stdout: "", timedOut: false };
  });
}

/** Creates a repository on a branch that writes `files` over `main`. */
function createBranch(
  files: Record<string, string>,
  { base = {}, removed = [] }: Changes,
): string {
  const root = createTemporaryDirectory("codometer-change-types");
  const environment = environmentWithoutGit();
  const git = (...args: string[]): void => {
    execFileSync("git", ["-C", root, ...args], {
      env: environment,
      stdio: "pipe",
    });
  };

  git("init", "--initial-branch", "main");
  git("config", "user.name", "Test");
  git("config", "user.email", "test@example.com");
  git("config", "commit.gpgsign", "false");
  // A comparison is refused where neither side holds a project.
  writeFileTree(root, { "projects/other/project.json": "{}", ...base });
  git("add", "--all", "--force");
  git("commit", "--allow-empty", "--message", "main");
  git("switch", "--create", "branch");

  for (const file of removed) {
    rmSync(path.join(root, file));
  }

  writeFileTree(root, files);
  git("add", "--all", "--force");
  git("commit", "--message", "branch");

  return root;
}

/** The section `codometer compare` prints under the repository's own configuration. */
async function reportChanges(
  files: Record<string, string>,
  changes: Changes = {},
): Promise<string> {
  const root = createBranch(files, changes);
  const output = path.join(createTemporaryDirectory("codometer-section"), "md");
  // `markdown`, since `output` is left empty when nothing changed.
  const options = {
    base: "main",
    config: CONFIGURATION,
    directory: root,
    markdown: output,
  };
  const { report, types } = await codometer
    .get(ChangesService, { strict: false })
    .report(
      codometer
        .get(ComparisonService, { strict: false })
        .readArguments(options),
    );
  await codometer
    .get(RunService, { strict: false })
    .emitChanges(options, report, types);

  return readFileSync(output, "utf8");
}

/** Each table row as its change, type and names. */
function rowsOf(section: string): string[][] {
  return section
    .split("\n")
    .filter((line) => /^\| (🟢|🟡|🔴|🔵) /u.test(line))
    .map((line) =>
      line
        .split("|")
        .slice(1, 4)
        .map((cell) => cell.trim().replaceAll("`", "")),
    );
}

const resolver = `
@Resolver(() => Widget)
export class WidgetResolver {
  @Query(() => Widget, { name: "widgetByName" })
  findByName() {}

  @Query(() => Widget)
  widget(@Args({ name: "id" }) id: string) {}

  @Mutation(() => Widget, { name: "createWidget" })
  create() {}

  @ResolveField(() => String, { name: "title" })
  resolveTitle() {}
}
`;

const entities = `
@ObjectType("WidgetType")
export class WidgetObject {}

registerEnumType(Color, { name: "WidgetColor" });
registerEnumType(Status);
`;

/** Files that between them make at least one item of every type. */
const EVERY_TYPE: Record<string, string> = {
  ".agents/skills/brewing/SKILL.md": "# Brewing\n",
  ".devcontainer/compose.yml": "services: {}\n",
  ".github/CODEOWNERS": "* @owner\n",
  ".github/hooks/start.json": "{}\n",
  ".github/workflows/build.yml": "on: push\n",
  "AGENTS.md": "# Rules\n",
  "app/configuration/.env.default": "PORT=1\n",
  "app/migrations/1-migration.ts": "export class Migration1 {}\n",
  "app/package.json": '{ "name": "app" }\n',
  "app/project.json": '{ "name": "app" }\n',
  "app/src/components/card.tsx": "export function Card() {}\n",
  "app/src/executors/gate/executor.ts": "export const gate = 1;\n",
  "app/src/hooks/use-card.ts": "export function useCard() {}\n",
  "app/src/routes/__root.tsx": "export const Route = createRootRoute()({});\n",
  "app/src/routes/cards.tsx":
    'export const Route = createFileRoute("/cards")({});\n',
  "app/src/seed.command.ts":
    '@SubCommand({ name: "seed" })\nexport class SeedCommand {}\n',
  "app/src/server.ts": [
    "export const loadCard = createServerFn().handler(async () => 1);",
    "export const saveCard = createServerFunction().handler(async () => 1);",
    "",
  ].join("\n"),
  "app/src/store.entities.ts": "@Entity()\nexport class OrderEntity {}\n",
  "app/src/store.module.ts": "@Module({})\nexport class StoreModule {}\n",
  "app/src/types.ts": entities,
  "app/src/widget.resolver.ts": resolver,
  "configuration/ic-suite/codometer.config.ts": "export default {};\n",
  "configuration/ic-suite/conformetry-templates/service/{{nameKebabCase}}/project.json":
    '{ "name": "{{nameKebabCase}}" }\n',
  "eslint.config.ts": "export default [];\n",
  "infrastructure/helm/values.yaml": "a: 1\n",
  "infrastructure/main.tf": 'resource "aws_s3_bucket" "logs" {}\n',
  "patches/left-pad.patch": "diff\n",
  "tailwind.config.ts": "export default {};\n",
  "tsconfig.json": "{}\n",
  "vite.config.ts": "export default {};\n",
};

/** The rows those files make, in the order the types are declared. */
const EXPECTED_ROWS = [
  ["🤖 1 Agent instruction", "AGENTS.md"],
  ["🎓 1 Skill", "brewing"],
  ["🪤 1 Git or agent hook", "start.json"],
  ["🛡️ 1 Repository rule", "CODEOWNERS"],
  ["👔 1 Conformetry template", "service"],
  ["🧹 1 Lint configuration", "eslint.config.ts"],
  ["🔷 1 TypeScript configuration", "tsconfig.json"],
  ["⚡ 1 Build and test configuration", "vite.config.ts"],
  ["🎨 1 Styling configuration", "tailwind.config.ts"],
  ["📏 1 IC-Suite configuration", "codometer.config.ts"],
  ["🚦 1 GitHub workflow", "build.yml"],
  ["🐋 1 Nx configuration", "project.json"],
  ["📥 1 Package manifest", "package.json"],
  ["🩹 1 Dependency patch", "left-pad.patch"],
  ["🔑 1 Environment default", ".env.default"],
  ["📦 1 Project", "app"],
  ["🗄️ 1 TypeORM entity", "Order"],
  ["🚚 1 Database migration", "1-migration.ts"],
  ["🏗️ 1 Terraform resource", "aws_s3_bucket.logs"],
  ["🔎 2 GraphQL queries", "widget, widgetByName"],
  ["✏️ 1 GraphQL mutation", "createWidget"],
  ["🪢 1 GraphQL field resolver", "Widget.title"],
  ["🔗 3 GraphQL entities", "WidgetType, Status, WidgetColor"],
  ["🧭 2 TanStack routes", "__root.tsx, /cards"],
  ["📡 2 TanStack functions", "loadCard, saveCard"],
  ["⌨️ 1 CLI command", "seed"],
  ["🧱 1 NestJS module", "store"],
  ["⚙️ 1 Nx executor", "gate"],
  ["🧩 1 React component", "Card"],
  ["🪝 1 React hook", "useCard"],
  ["⎈ 1 Helm file", "values.yaml"],
  ["🐳 1 Docker file", "compose.yml"],
];

/** Every file kind the report leaves out. */
const LEFT_OUT = [
  "README.md",
  ".github/CONTRIBUTING.md",
  "app/documentation/screenshot.png",
  "documentation/codebase/badge.svg",
  "documentation/openwiki/.claims/domain/lexico.json",
  "documentation/openwiki/.last-update.json",
  "app-examples/output/report.json",
  "app/src/schema.gql",
  "app/src/generated/client.ts",
  "app/src/routeTree.gen.ts",
  "pnpm-lock.yaml",
  "app/uv.lock",
  "skills-lock.json",
  "configuration/lint/.cspell/words.txt",
  "app/src/card.unit.test.ts",
  "app/testing/mocks.ts",
  "app/tests/test_card.py",
  "app/src/modules/.gitkeep",
];

/** Files tools are set up by, each listed under an existing type. */
const TOOLING = [
  ".editorconfig",
  ".gitattributes",
  ".gitmodules",
  ".mcp.json",
  ".nvmrc",
  "app/configuration/codegen.ts",
  "configuration/repository/.shellcheck.rc",
  "configuration/typescript/fallow.config.jsonc",
  "infrastructure/terraform/.tflint.hcl",
];

/** Source that only an ignore glob could mistake for tests or documentation. */
const KEPT_SOURCE = [
  "tools/documentation/configuration/settings.ts",
  "tools/src/modules/documentation/render.ts",
  "tools/src/modules/testing/fake.ts",
  "tools/testing/configuration/settings.ts",
  "tools/testing/src/index.ts",
];

/** Examples and vendored files, which no structure type lists. */
const NOT_SOURCE = [
  "app-examples/examples/store.module.ts",
  "projects/common/presentation/src/components/ui/button.tsx",
  "projects/common/presentation/src/hooks/use-mobile.ts",
  "projects/common/presentation/src/lib/utilities.module.ts",
];

/** One source holding a module, a component and a hook. */
const declarations = (value: number): string =>
  [
    "@Module({})",
    "export class ExampleModule {}",
    `export function Example() { return ${String(value)}; }`,
    `export function useExample() { return ${String(value)}; }`,
    "",
  ].join("\n");

/** Each test runs git processes, slow on a busy machine. */
const PROCESSES = { timeout: 30_000 };

describe("the codometer change types", PROCESSES, () => {
  beforeAll(async () => {
    codometer = await Test.createTestingModule({
      imports: [ChangesModule, ComparisonModule, RunModule],
    }).compile();
  });

  beforeEach(() => {
    answerForSides();
  });

  afterAll(async () => {
    await codometer.close();
  });

  it("lists each type once, in order, with its names", async () => {
    const section = await reportChanges(EVERY_TYPE);
    const rows = rowsOf(section);

    expect(rows.map(([, type, names]) => [type, names])).toStrictEqual(
      EXPECTED_ROWS,
    );
    // A template's placeholder folder is no project.
    expect(section).not.toContain("{{nameKebabCase}}");
  });

  it("lists nothing for the files it leaves out", async () => {
    const section = await reportChanges(
      Object.fromEntries(LEFT_OUT.map((file) => [file, "text\n"])),
    );

    expect(section).toContain("No structural changes.");
    expect(section).not.toContain("Also changed");
  });

  it("lists the tooling files under their types", async () => {
    const section = await reportChanges(
      Object.fromEntries(TOOLING.map((file) => [file, "text\n"])),
    );

    expect(
      rowsOf(section).map(([, type, names]) => [type, names]),
    ).toStrictEqual([
      ["🤖 1 Agent instruction", ".mcp.json"],
      ["🛡️ 2 Repository rules", ".gitattributes, .gitmodules"],
      [
        "🧹 3 Lint configurations",
        ".editorconfig, .shellcheck.rc, .tflint.hcl",
      ],
      ["🔷 1 TypeScript configuration", "fallow.config.jsonc"],
      ["⚡ 1 Build and test configuration", "codegen.ts"],
      ["📥 1 Package manifest", ".nvmrc"],
    ]);
    expect(section).not.toContain("Also changed");
  });

  it("keeps source in folders named testing or documentation", async () => {
    const section = await reportChanges(
      Object.fromEntries(
        KEPT_SOURCE.map((file) => [file, "export const one = 1;\n"]),
      ),
    );

    for (const file of KEPT_SOURCE) {
      expect(section).toContain(file);
    }
  });

  it("keeps the manifests of a project named testing or documentation", async () => {
    const rows = rowsOf(
      await reportChanges({
        "tools/documentation/package.json": "{}\n",
        "tools/testing/project.json": '{ "name": "testing" }\n',
      }),
    );

    expect(rows.map(([, type]) => type)).toStrictEqual([
      "🐋 1 Nx configuration",
      "📥 1 Package manifest",
      "📦 1 Project",
    ]);
  });

  it("lists examples and vendored files only under Also changed", async () => {
    const section = await reportChanges(
      Object.fromEntries(NOT_SOURCE.map((file) => [file, declarations(2)])),
      {
        base: Object.fromEntries(
          NOT_SOURCE.map((file) => [file, declarations(1)]),
        ),
      },
    );

    expect(section).toContain("No structural changes.");

    for (const file of NOT_SOURCE) {
      expect(section).toContain(file);
    }
  });

  it("gives a project a row when it moves, not when it is edited", async () => {
    const manifest = '{ "name": "library" }\n';
    const rows = rowsOf(
      await reportChanges(
        {
          "app/src/index.ts": "export const one = 2;\n",
          "moved/library/project.json": manifest,
        },
        {
          base: {
            "app/project.json": '{ "name": "app" }\n',
            "app/src/index.ts": "export const one = 1;\n",
            "library/project.json": manifest,
          },
          removed: ["library/project.json"],
        },
      ),
    );

    expect(rows.filter(([, type]) => type?.includes("Project"))).toStrictEqual([
      ["🔵 Moved", "📦 1 Project", "library"],
    ]);
  });

  it("counts prose under the types that count ignored files", async () => {
    const rows = rowsOf(
      await reportChanges({
        ".github/PULL_REQUEST_TEMPLATE.md": "## Summary\n",
        "configuration/ic-suite/conformetry-templates/service/README.md":
          "# Service\n",
      }),
    );

    expect(rows.map(([, type, names]) => [type, names])).toStrictEqual([
      ["🛡️ 1 Repository rule", "PULL_REQUEST_TEMPLATE.md"],
      ["👔 1 Conformetry template", "service"],
    ]);
  });
});
