import { beforeAll, describe, expect, it } from "vitest";

import { createFileTree, useTemporaryDirectory } from "@codebase/testing";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { createFixtureTree } from "../../../testing/fixture-tree";

import { DiscoveryService } from "./discovery.service";
import { IgnoreRulesService } from "./modules/ignore-rules/ignore-rules.service";

import type { DiscoveryResult } from "./discovery.types";
import type { TestingModuleOptions } from "@codebase/testing/nestjs";

const DEFAULT_EXCLUDE = [
  "**/.nx/**",
  "**/build/**",
  "**/coverage/**",
  "**/dist/**",
  "**/node_modules/**",
];

/** What the DiscoveryService is built with. */
const DEPENDENCIES = {
  providers: [IgnoreRulesService],
} satisfies TestingModuleOptions;

describe(`${DiscoveryService.name} over a real directory`, () => {
  let result: DiscoveryResult;
  let workingDirectory: string;
  const getFixtureDirectory = useTemporaryDirectory("discovery");

  beforeAll(async () => {
    const { instance } = await buildTestingModule(
      DiscoveryService,
      DEPENDENCIES,
    );
    const service = instance;

    workingDirectory = createFixtureTree(getFixtureDirectory());
    result = service.discoverFiles({
      exclude: DEFAULT_EXCLUDE,
      excludeFrom: [".codometerignore"],
      workingDirectory,
    });
  });

  it("discovers every measurable file in the tree, sorted", () => {
    expect.hasAssertions();
    // The fixture tree is not a git repository and never becomes one, which is
    // what the implementation this replaced could not measure at all.
    expect(result.files).toStrictEqual([
      ".codometerignore",
      ".gitignore",
      "AGENTS.md",
      "README.md",
      "nested/.gitignore",
      "nested/deep/deeper.ts",
      "nested/keep.md",
      "redistribute/index.ts",
      "src/app.ts",
      "src/app.unit.test.ts",
      "src/data.json",
      "src/main.tf",
      "src/notebook.ipynb",
      "src/query.sql",
      "src/script.sh",
      "src/settings.toml",
      "src/styles.css",
      "src/utility.js",
      "src/values.yaml",
    ]);
  });

  it("categorizes every language it discovered", () => {
    expect.hasAssertions();
    expect(result.cssFiles).toStrictEqual(["src/styles.css"]);
    expect(result.hclFiles).toStrictEqual(["src/main.tf"]);
    expect(result.shellFiles).toStrictEqual(["src/script.sh"]);
    expect(result.sqlFiles).toStrictEqual(["src/query.sql"]);
    expect(result.tomlFiles).toStrictEqual(["src/settings.toml"]);
    expect(result.yamlFiles).toStrictEqual(["src/values.yaml"]);
  });

  it("categorizes notebooks apart from plain JSON", () => {
    expect.hasAssertions();
    // A notebook is JSON on disk, but the jupyter analyzer takes it apart
    // instead, so it must not also be counted as a plain JSON document.
    expect(result.notebookFiles).toStrictEqual(["src/notebook.ipynb"]);
    expect(result.jsonFiles).toStrictEqual(["src/data.json"]);
  });

  it("applies the gitignore files it passes on the way down", () => {
    expect.hasAssertions();
    // `build/`, `*.log`, and `nested/generated/` from the root ignore file.
    expect(result.files).not.toContain("build/output.js");
    expect(result.files).not.toContain("debug.log");
    expect(result.files).not.toContain("nested/generated/thing.ts");
  });

  it("lets a nested gitignore file overrule the one above it", () => {
    expect.hasAssertions();
    // `nested/.gitignore` claims `*.md` and then re-includes `keep.md`.
    expect(result.files).toContain("nested/keep.md");
    expect(result.files).not.toContain("nested/drop.md");
  });

  it("excludes what the configured ignore file claims", () => {
    expect.hasAssertions();
    // `vendor/` is a whole directory. `README.md` is not named there and is
    // discovered here: the file codometer splices into is left out by the
    // measurement that knows it writes to it, not by an ignore rule.
    expect(result.files).toContain("README.md");
    expect(result.files).not.toContain("vendor/vendored.ts");
  });

  it("skips a real symlink so a mirrored file is not counted twice", () => {
    expect.hasAssertions();
    // CLAUDE.md is a link to AGENTS.md; following it would report one document
    // as two.
    expect(result.markdownFiles).toStrictEqual([
      "AGENTS.md",
      "README.md",
      "nested/keep.md",
    ]);
  });

  describe("below a repository root", () => {
    let service: DiscoveryService;

    beforeAll(async () => {
      ({ instance: service } = await buildTestingModule(
        DiscoveryService,
        DEPENDENCIES,
      ));
    });

    /** Discovers a project folder two levels below a fixture repository's root. */
    function discoverProject(git: boolean): string[] {
      const root = createFileTree(
        {
          ".gitignore": "report.json\noutput/\n",
          "group/project/output/run.ts": "export const run = 1;\n",
          "group/project/report.json": "{}\n",
          "group/project/src/app.ts": "export const app = 1;\n",
        },
        { git, label: "discovery-ancestor" },
      );

      return service.discoverFiles({
        exclude: [],
        excludeFrom: [],
        workingDirectory: `${root}/group/project`,
      }).files;
    }

    it("applies the gitignore files between the repository root and the walk", () => {
      expect.hasAssertions();
      // A project measured from its own root still leaves out what the
      // repository's gitignore file names, such as a generated report.
      expect(discoverProject(true)).toStrictEqual(["src/app.ts"]);
    });

    it("drops the rules above a walk whose own folder they ignore", () => {
      expect.hasAssertions();

      const root = createFileTree(
        {
          ".gitignore": "tmp/\nreport.json\n",
          "tmp/fixture/report.json": "{}\n",
          "tmp/fixture/src/app.ts": "export const app = 1;\n",
        },
        { git: true, label: "discovery-ignored-walk" },
      );

      // A scratch fixture inside an ignored folder is still measured whole.
      expect(
        service.discoverFiles({
          exclude: [],
          excludeFrom: [],
          workingDirectory: `${root}/tmp/fixture`,
        }).files,
      ).toStrictEqual(["report.json", "src/app.ts"]);
    });

    it("reads no gitignore above a walk that sits in no repository", () => {
      expect.hasAssertions();
      expect(discoverProject(false)).toStrictEqual([
        "output/run.ts",
        "report.json",
        "src/app.ts",
      ]);
    });
  });
});
