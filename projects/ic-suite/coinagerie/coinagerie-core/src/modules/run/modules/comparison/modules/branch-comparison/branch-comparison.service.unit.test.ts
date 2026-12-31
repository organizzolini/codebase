import {
  existsSync,
  mkdtempSync,
  realpathSync,
  symlinkSync,
  utimesSync,
} from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";

import { afterEach, describe, expect, it, vi } from "vitest";

import {
  ProjectMovesModule,
  SidesModule,
  SidesService,
  SnapshotsModule,
} from "@codebase/processes";
import { createTemporaryDirectory } from "@codebase/testing";
import { buildTestingModule } from "@codebase/testing/nestjs";

import {
  comparedRepository,
  projectFiles,
} from "../../../../../../../testing/compared-repository";
import { ComparisonModule } from "../../comparison.module";

import { SIDE_PREFIX } from "./branch-comparison.constants";
import { BranchComparisonService } from "./branch-comparison.service";

const NOTHING = { created: [], deleted: [], moved: [], redefined: [] };

const APP = projectFiles("app", {
  code: "const gather = 1;\n",
  glossary: { gather: "To collect." },
});

/** A configuration whose excluded words a shared file of the workspace lists. */
const SHARED_EXCLUSIONS = projectFiles("app", {
  code: "const gather = 1;\nconst zebra = 2;\n",
  exclusions: "../../shared.js",
});

/** A project whose manifest reads as every other's, one file for each word. */
function boilerplateProject(
  root: string,
  words: Record<string, number>,
  name = root,
): Record<string, string> {
  return {
    ...projectFiles(root, { code: "", name }),
    ...Object.fromEntries(
      Object.entries(words).map(([word, value]) => [
        `${root}/${word}.ts`,
        `const ${word} = ${String(value)};\n`,
      ]),
    ),
    [`${root}/project.json`]: JSON.stringify(
      { name, projectType: "library", sourceRoot: "source", tags: ["shared"] },
      undefined,
      2,
    ),
  };
}

/** The names of the words a list holds. */
function names(entries: readonly { word: string }[]): string[] {
  return entries.map(({ word }) => word);
}

/** The shared file as a configuration edit leaves it. */
function sharedFile(words: string[]): Record<string, string> {
  return { "shared.ts": `export const words = ${JSON.stringify(words)};\n` };
}

/** Each case writes a repository and both its snapshots to disk. */
const REPOSITORY = { timeout: 30_000 };

describe(BranchComparisonService, REPOSITORY, () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(BranchComparisonService, {
      imports: [
        ComparisonModule,
        ProjectMovesModule,
        SidesModule,
        SnapshotsModule,
      ],
    });

    expect(instance).toBeInstanceOf(BranchComparisonService);
  });

  it("finds nothing when a commit is compared with itself", async () => {
    const repository = await comparedRepository(APP);

    await expect(repository.compare({ head: "main" })).resolves.toStrictEqual(
      NOTHING,
    );
  });

  it("measures the working tree against the base", async () => {
    const repository = await comparedRepository(APP);
    repository.write({
      "app/source.ts": "const gather = 1;\nconst fresh = 2;\n",
    });

    const comparison = await repository.compare({
      workingDirectory: repository.root,
    });

    expect(names(comparison.created)).toStrictEqual(["fresh"]);
  });

  it("measures each side with its own configuration", async () => {
    const repository = await comparedRepository({
      ...SHARED_EXCLUSIONS,
      ...sharedFile([]),
      ...projectFiles("home", { code: "const nest = 1;\n" }),
    });
    repository.write({
      ...sharedFile(["gather"]),
      "home/source.ts": "const nest = 1;\nconst gather = 2;\n",
    });

    const comparison = await repository.compare();

    expect(comparison.moved).toStrictEqual([
      {
        after: [{ definition: "", projects: ["home"] }],
        before: [{ definition: "", projects: ["app"] }],
        word: "gather",
      },
    ]);
  });

  it("reads a project of one side only as having no words on the other", async () => {
    const repository = await comparedRepository({
      ...APP,
      ...projectFiles("old", { code: "const stale = 1;\n" }),
    });
    repository.remove("old");
    repository.write(projectFiles("new", { code: "const fresh = 1;\n" }));

    const comparison = await repository.compare();

    expect(names(comparison.created)).toStrictEqual(["fresh"]);
    expect(names(comparison.deleted)).toStrictEqual(["stale"]);
  });

  it.each([
    ["the side before the branch", "missing/**", "**/*.ts"],
    ["the side after", "**/*.ts", "missing/**"],
  ])(
    "refuses, naming %s, when it holds the project and its include finds no file",
    async (side, before, after) => {
      const configure = (include: string): Record<string, string> => ({
        "app/configuration/coinagerie.config.ts": `export default { include: ["${include}"] };\n`,
      });
      const repository = await comparedRepository({
        ...APP,
        ...configure(before),
      });
      repository.write(configure(after));

      await expect(repository.compare()).rejects.toThrow(
        new RegExp(`${side} could.*app.*missing`, "su"),
      );
    },
  );

  it("also names unmeasured projects whose committed glossary lists a word", async () => {
    const repository = await comparedRepository({
      ...APP,
      ...projectFiles("home", {
        code: "const nest = 1;\nconst zebra = 2;\n",
        glossary: { nest: "A home." },
      }),
    });
    repository.write({
      "app/source.ts": "const gather = 1;\nconst nest = 2;\nconst zebra = 3;\n",
    });

    const comparison = await repository.compare({ directories: ["app"] });

    expect(
      comparison.created.map(({ alsoIn, word }) => [word, alsoIn]),
    ).toStrictEqual([
      ["nest", ["home"]],
      ["zebra", []],
    ]);
  });

  it("covers a folder a project left, which may hold none", async () => {
    const repository = await comparedRepository({
      ...APP,
      ...projectFiles("old", { code: "const stale = 1;\n" }),
    });
    repository.remove("old");

    const comparison = await repository.compare({
      directories: ["app"],
      formerDirectories: ["old", "never"],
    });

    expect(names(comparison.deleted)).toStrictEqual(["source", "stale"]);
  });

  it("compares the folders projects left alone, not every project", async () => {
    const repository = await comparedRepository({
      ...APP,
      ...projectFiles("old", { code: "const stale = 1;\n" }),
    });
    repository.remove("old");
    repository.write({ "app/source.ts": "const fresh = 1;\n" });

    const comparison = await repository.compare({
      formerDirectories: ["old"],
    });

    expect(names(comparison.deleted)).toStrictEqual(["source", "stale"]);
    expect(comparison.created).toStrictEqual([]);
  });

  it("finds nothing, and refuses nothing, where only folders holding no project were left", async () => {
    const repository = await comparedRepository(APP);

    await expect(
      repository.compare({ formerDirectories: ["never"] }),
    ).resolves.toStrictEqual(NOTHING);
  });

  it("reports nothing for a moved folder, or a renamed project", async () => {
    const repository = await comparedRepository({
      ...APP,
      ...projectFiles("lib", { code: "const fresh = 1;\n" }),
    });
    repository.move("app", "moved");
    repository.write({ "lib/project.json": JSON.stringify({ name: "other" }) });

    await expect(repository.compare()).resolves.toStrictEqual(NOTHING);
  });

  it("keeps apart a deleted project and a new one with its boilerplate", async () => {
    const repository = await comparedRepository({
      ...APP,
      ...boilerplateProject("old", { leaf: 1, pebble: 2, zebra: 3 }),
    });
    repository.remove("old");
    repository.write(boilerplateProject("new", { leaf: 4, nest: 5 }));

    const comparison = await repository.compare();

    expect(names(comparison.moved)).toStrictEqual(["leaf", "source"]);
    expect(comparison.deleted).toStrictEqual([
      { listings: [{ definition: "", projects: ["old"] }], word: "pebble" },
      { listings: [{ definition: "", projects: ["old"] }], word: "zebra" },
    ]);
  });

  it("finds a project moved under a rewritten manifest by its name, alone as among all", async () => {
    const repository = await comparedRepository(APP);
    repository.remove("app");
    repository.write({
      ...projectFiles("moved", {
        code: "const gather = 1;\n",
        glossary: { gather: "To collect." },
        name: "app",
      }),
      "moved/project.json": JSON.stringify({
        description: "Nothing of the manifest before is left but its name.",
        name: "app",
        targets: { build: { command: "true" }, start: { command: "true" } },
      }),
    });

    await expect(repository.compare()).resolves.toStrictEqual(NOTHING);
    await expect(
      repository.compare({ directories: ["moved"] }),
    ).resolves.toStrictEqual(NOTHING);
  });

  it("compares a new project in a folder another left as it compares them all", async () => {
    const repository = await comparedRepository(APP);
    repository.move("app", "moved");
    repository.write(boilerplateProject("app", { nest: 1 }, "fresh"));

    for (const directories of [[], ["app"]]) {
      const comparison = await repository.compare({ directories });

      expect(names(comparison.created)).toStrictEqual(["nest", "source"]);
      expect(comparison.deleted).toStrictEqual([]);
      expect(comparison.moved).toStrictEqual([]);
    }
  });

  it.each([
    {
      deleted: ["gather", "leaf", "pebble", "zebra"],
      directories: [],
      what: "among all",
    },
    { deleted: [], directories: ["app"], what: "alone" },
  ])(
    "takes no deleted project for the new one in its folder, $what",
    async ({ deleted, directories }) => {
      const repository = await comparedRepository(
        boilerplateProject("app", { gather: 1, leaf: 2, pebble: 3, zebra: 4 }),
      );
      repository.remove("app");
      repository.write(boilerplateProject("app", { nest: 1 }, "fresh"));

      const comparison = await repository.compare({ directories });

      expect(
        [...names(comparison.deleted), ...names(comparison.moved)].filter(
          (word) => word !== "source",
        ),
      ).toStrictEqual(deleted);
      expect(names(comparison.created)).toContain("nest");
    },
  );

  it("leaves the project that left a folder unread when the new one there is compared alone", async () => {
    const repository = await comparedRepository({
      ...APP,
      "app/words.json": "[]",
    });
    repository.move("app", "moved");
    repository.write({
      "moved/words.json": "{}",
      ...boilerplateProject("app", { nest: 1 }, "fresh"),
    });

    const comparison = await repository.compare({ directories: ["app"] });

    expect(names(comparison.created)).toStrictEqual(["nest", "source"]);
    expect(comparison.deleted).toStrictEqual([]);
  });

  it.each([[["app"]], [["app", "moved"]], [["./app/"]]])(
    "follows a moved project named by its old folder, as %j",
    async (directories) => {
      const repository = await comparedRepository(APP);
      repository.move("app", "moved");
      repository.write({
        "moved/source.ts": "const gather = 1;\nconst nest = 2;\n",
      });

      const comparison = await repository.compare({ directories });

      expect(names(comparison.created)).toStrictEqual(["nest"]);
      expect(comparison.deleted).toStrictEqual([]);
    },
  );

  it("compares a workspace below the git root, a moved folder by its old path", async () => {
    const repository = await comparedRepository({
      ...projectFiles("workspace/app", {
        code: "const gather = 1;\n",
        glossary: { gather: "To collect." },
      }),
    });
    repository.move("workspace/app", "workspace/moved");
    repository.write({
      "workspace/moved/source.ts": "const gather = 1;\nconst nest = 2;\n",
    });

    for (const directory of ["moved", "app"]) {
      const comparison = await repository.compare({
        directories: [directory],
        workingDirectory: path.join(repository.root, "workspace"),
      });

      expect(comparison).toStrictEqual({
        ...NOTHING,
        created: [
          {
            alsoIn: [],
            listings: [{ definition: "", projects: ["app"] }],
            word: "nest",
          },
        ],
      });
    }
  });

  it("compares only the folders named, a moved one under its old path", async () => {
    const repository = await comparedRepository({
      ...APP,
      ...projectFiles("lib", { code: "const fresh = 1;\n" }),
    });
    repository.move("app", "moved");
    repository.write({
      "lib/source.ts": "const stale = 1;\n",
      "moved/source.ts": "const gather = 1;\nconst nest = 2;\n",
    });

    const comparison = await repository.compare({ directories: ["moved/"] });

    expect(names(comparison.created)).toStrictEqual(["nest"]);
    expect(comparison.deleted).toStrictEqual([]);
  });

  it("refuses a folder neither side holds a project at", async () => {
    const repository = await comparedRepository(APP);

    await expect(
      repository.compare({ directories: ["app", "nowhere"] }),
    ).rejects.toThrow("neither side holds a project at nowhere");
  });

  it("takes a named folder given as an absolute path", async () => {
    const repository = await comparedRepository(APP);
    repository.write({
      "app/source.ts": "const gather = 1;\nconst nest = 2;\n",
    });

    const comparison = await repository.compare({
      directories: [path.join(realpathSync(repository.root), "app")],
    });

    expect(names(comparison.created)).toStrictEqual(["nest"]);
  });

  it("takes absolute folders given through a symlink, one since deleted", async () => {
    const repository = await comparedRepository({
      ...APP,
      ...projectFiles("old", { code: "const stale = 1;\n" }),
    });
    repository.remove("old");
    const link = path.join(createTemporaryDirectory("coinagerie-link"), "link");
    symlinkSync(repository.root, link);

    const comparison = await repository.compare({
      directories: [path.join(link, "app"), path.join(link, "old")],
    });

    expect(names(comparison.deleted)).toStrictEqual(["source", "stale"]);
  });

  it("refuses a configuration path no project holds on either side", async () => {
    const repository = await comparedRepository(APP);

    await expect(
      repository.compare({ projectConfigurationPath: "nowhere.config.ts" }),
    ).rejects.toThrow("neither side holds a project with nowhere.config.ts");
  });

  it.each([
    ["before", "the side before the branch"],
    ["after", "the side after"],
  ])(
    "names the side and project whose glossary is malformed, %s",
    async (side, described) => {
      const broken = { "app/words.json": "[]" };
      const repository = await comparedRepository(
        side === "before" ? { ...APP, ...broken } : APP,
      );
      repository.write(side === "before" ? { "app/words.json": "{}" } : broken);

      await expect(repository.compare()).rejects.toThrow(
        `${described} could not be measured: Could not measure app: Cannot parse the glossary at app/words.json`,
      );
    },
  );

  it("says each side that answered nothing", async () => {
    const repository = await comparedRepository(APP);
    vi.spyOn(SidesService.prototype, "exchange").mockResolvedValue({
      after: undefined,
      before: undefined,
    });

    await expect(repository.compare()).rejects.toThrow(
      /before the branch could not be measured: undefined\n.*after/u,
    );
  });

  it("removes the folder a killed run left", async () => {
    const leftover = mkdtempSync(path.join(tmpdir(), SIDE_PREFIX));
    const long = new Date("2000-01-01");
    utimesSync(leftover, long, long);
    const repository = await comparedRepository(APP);

    await repository.compare();

    expect(existsSync(leftover)).toBe(false);
  });
});
