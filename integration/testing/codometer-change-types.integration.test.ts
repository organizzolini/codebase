import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import path from "node:path";

import { describe, expect, it } from "vitest";

import { createTemporaryDirectory, writeFileTree } from "@codebase/testing";

const WORKSPACE_ROOT = path.resolve(import.meta.dirname, "../..");

/** Creates a repository whose `main` is empty and whose branch holds `files`. */
function createBranch(files: Record<string, string>): string {
  const root = createTemporaryDirectory("codometer-change-types");
  const environment = Object.fromEntries(
    Object.entries(process.env).filter(([name]) => !name.startsWith("GIT_")),
  );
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
  git("commit", "--allow-empty", "--message", "main");
  git("switch", "--create", "branch");
  writeFileTree(root, files);
  git("add", "--all", "--force");
  git("commit", "--message", "branch");

  return root;
}

/** The section `codometer changes` prints under the repository's own configuration. */
function reportChanges(files: Record<string, string>): string {
  const root = createBranch(files);
  const output = path.join(createTemporaryDirectory("codometer-section"), "md");

  execFileSync(
    process.execPath,
    [
      "--import",
      "@swc-node/register/esm-register",
      "projects/ic-suite/codometer/codometer-cli/src/codometer-cli.main.ts",
      "changes",
      "--base",
      "main",
      "--config",
      "configuration/ic-suite/codometer.config.ts",
      "--directory",
      root,
      "--output",
      output,
    ],
    {
      cwd: WORKSPACE_ROOT,
      env: { ...process.env, NODE_OPTIONS: "" },
      stdio: "pipe",
    },
  );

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
  "documentation/codebase/badges.json",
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

describe("the codometer change types", () => {
  it("lists each type once, in order, with its names", () => {
    const section = reportChanges(EVERY_TYPE);
    const rows = rowsOf(section);

    expect(rows.map(([, type, names]) => [type, names])).toStrictEqual(
      EXPECTED_ROWS,
    );
    // A template's placeholder folder is no project.
    expect(section).not.toContain("{{nameKebabCase}}");
  });

  it("lists nothing for the files it leaves out", () => {
    const section = reportChanges(
      Object.fromEntries(LEFT_OUT.map((file) => [file, "text\n"])),
    );

    expect(section).toContain("No structural changes.");
    expect(section).not.toContain("Also changed");
  });

  it("keeps source in folders named testing or documentation", () => {
    const section = reportChanges({
      "documentation/src/documentation.main.ts": "export const main = 1;\n",
      "projects/common/testing/src/index.ts": "export const index = 1;\n",
      "tool/src/modules/documentation/render.ts": "export const render = 1;\n",
    });

    expect(section).toContain("documentation/src/documentation.main.ts");
    expect(section).toContain("projects/common/testing/src/index.ts");
    expect(section).toContain("tool/src/modules/documentation/render.ts");
  });
});
