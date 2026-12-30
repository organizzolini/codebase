import { writeFileSync } from "node:fs";
import path from "node:path";

import { describe, expect, it } from "vitest";

import {
  PROCESSES,
  reportedRepository,
  topConfiguration,
  TWO_PROJECTS,
} from "../../../testing/change-report";

/** A module of each project, and one of none. */
const MODULES = {
  "alpha/src/a.module.ts": "export const a = 1;\n",
  "beta/src/b.module.ts": "export const b = 1;\n",
};

/** A declaration that moves. */
const MOVED = "export class Moved {\n  value = 'as it was';\n}\n";

/** A manifest that reads as every other project's but for its name. */
function boilerplate(name: string): string {
  return `${JSON.stringify(
    { name, projectType: "library", sourceRoot: "source", tags: ["shared"] },
    undefined,
    2,
  )}\n`;
}

describe("the change report of one project", PROCESSES, () => {
  it("reports and measures only that project", async () => {
    expect.hasAssertions();

    const repository = await reportedRepository();
    repository.write({
      ...MODULES,
      "beta/src/other.txt": "other\n",
      "loose.txt": "loose\n",
    });
    const report = await repository.report({ project: "alpha" });

    expect(report.items.map(({ path: file }) => file)).toStrictEqual([
      "alpha/src/a.module.ts",
    ]);
    expect(report.metrics.map(({ project }) => project)).toStrictEqual([
      "alpha",
    ]);
    expect(report.unlisted).toStrictEqual([]);
  });

  it("is empty for a project the branch left alone", async () => {
    expect.hasAssertions();

    const repository = await reportedRepository();
    repository.write({ "beta/src/b.module.ts": "export const b = 1;\n" });
    const report = await repository.report({ project: "alpha" });

    expect(report.items).toStrictEqual([]);
    expect(report.metrics).toStrictEqual([]);
    expect(report.failures).toStrictEqual([]);
  });

  it("takes the folder from the working directory, and keeps a move into it", async () => {
    expect.hasAssertions();

    const repository = await reportedRepository({
      ...TWO_PROJECTS,
      "beta/src/moved.module.ts": "export const moved = 'as it was';\n",
    });
    repository.move("beta/src/moved.module.ts", "alpha/src/moved.module.ts");
    const report = await repository.report({
      configurationPath: path.join(repository.root, "codometer.config.json"),
      project: ".",
      workingDirectory: path.join(repository.root, "alpha"),
    });

    expect(report.items.map(({ change }) => change)).toStrictEqual(["moved"]);
    expect(report.metrics.map(({ project }) => project)).toStrictEqual([
      "alpha",
    ]);
  });

  it("keeps what a renamed project deleted", async () => {
    expect.hasAssertions();

    const repository = await reportedRepository({
      ...TWO_PROJECTS,
      "alpha/src/gone.module.ts": "export const gone = 1;\n",
    });
    repository.move("alpha", "delta");
    repository.remove("delta/src/gone.module.ts");
    const report = await repository.report({ project: "delta" });

    expect(
      report.items.map(({ change, path: file }) => [change, file]),
    ).toContainEqual(["deleted", "alpha/src/gone.module.ts"]);
  });

  it("reports a moved project the same by its old folder as by its new one", async () => {
    expect.hasAssertions();

    const repository = await reportedRepository({
      ...TWO_PROJECTS,
      "alpha/src/gone.module.ts": "export const gone = 1;\n",
    });
    repository.move("alpha", "delta");
    repository.remove("delta/src/gone.module.ts");
    repository.write({ "delta/src/a.module.ts": "export const a = 1;\n" });
    const byNew = await repository.report({ project: "delta" });
    const byOld = await repository.report({ project: "alpha" });

    expect(byNew.metrics.map(({ project }) => project)).toStrictEqual([
      "delta",
    ]);
    expect(byOld).toStrictEqual(byNew);
  });

  it("measures nothing before for a new project with a deleted one's boilerplate", async () => {
    expect.hasAssertions();

    const repository = await reportedRepository({
      ...TWO_PROJECTS,
      "alpha/project.json": boilerplate("alpha"),
      "alpha/src/gone.module.ts": "export const gone = 'was here';\n",
    });
    repository.move("alpha/project.json", "delta/project.json");
    repository.move(
      "alpha/codometer.config.json",
      "delta/codometer.config.json",
    );
    repository.remove("alpha");
    repository.write({
      "delta/project.json": boilerplate("delta"),
      "delta/src/fresh.module.ts": "export class Fresh {\n  other = 5;\n}\n",
      "delta/src/more.module.ts": "export const more = [1, 2, 3];\n",
    });
    const report = await repository.report({ project: "delta" });

    expect(
      report.metrics.map(({ before, project }) => [project, before]),
    ).toStrictEqual([["delta", undefined]]);
    expect(report.items.map(({ path: file }) => file)).not.toContain(
      "alpha/src/gone.module.ts",
    );
  });

  it("names only that project's failures, and weighs only its bundle", async () => {
    expect.hasAssertions();

    const repository = await reportedRepository();
    repository.write({
      "alpha/src/one.ts": "export const one = 2;\n",
      "beta/src/two.ts": "export const two = 3;\n",
    });

    for (const folder of ["alpha", "beta", "."]) {
      writeFileSync(
        path.join(repository.root, folder, "codometer-report.json"),
        "not a report",
      );
    }

    const report = await repository.report({ project: "alpha" });

    expect(report.failures.map(({ project }) => project)).toStrictEqual([
      "alpha",
    ]);
  });

  it("reports a move in the project it left as well as the one it joined", async () => {
    expect.hasAssertions();

    const repository = await reportedRepository({
      ...TWO_PROJECTS,
      "alpha/notes.txt": "a note about nothing in particular\n",
      "alpha/src/moved.module.ts": "export const moved = 'as it was';\n",
    });
    repository.move("alpha/src/moved.module.ts", "beta/src/moved.module.ts");
    repository.move("alpha/notes.txt", "beta/notes.txt");

    for (const project of ["alpha", "beta"]) {
      const report = await repository.report({ project });

      expect(
        report.items.map(({ change, path: file }) => [change, file]),
      ).toStrictEqual([["moved", "beta/src/moved.module.ts"]]);
      expect(report.unlisted).toStrictEqual(["beta/notes.txt"]);
      expect(report.metrics.map((each) => each.project)).toStrictEqual([
        project,
      ]);
    }
  });

  it("leaves a nested project's files out of its parent's report", async () => {
    expect.hasAssertions();

    const repository = await reportedRepository({
      ...TWO_PROJECTS,
      "alpha/inner/project.json": "{}",
    });
    repository.write({
      "alpha/inner/notes.txt": "a note\n",
      "alpha/inner/src/deep.module.ts": "export const deep = 1;\n",
    });
    const parent = await repository.report({ project: "alpha" });
    const nested = await repository.report({ project: "alpha/inner" });

    expect([parent.items, parent.unlisted]).toStrictEqual([[], []]);
    expect(nested.items.map(({ path: file }) => file)).toStrictEqual([
      "alpha/inner/src/deep.module.ts",
    ]);
    expect(nested.unlisted).toStrictEqual(["alpha/inner/notes.txt"]);
  });

  it("keeps a new project's files out of the report of the one renamed from its folder", async () => {
    expect.hasAssertions();

    const repository = await reportedRepository({
      ...TWO_PROJECTS,
      "codometer.config.json": topConfiguration().replace(
        "**/project.json",
        "**/{project,package}.json",
      ),
    });
    repository.move("alpha", "delta");
    repository.write({
      "alpha/package.json": '{ "name": "new-alpha", "private": true }\n',
      "alpha/src/new.module.ts": "export const fresh = 'another thing';\n",
    });
    const renamed = await repository.report({ project: "delta" });
    const fresh = await repository.report({ project: "alpha" });
    const filesOf = (report: typeof renamed): string[] => [
      ...report.items.map(({ path: file }) => file),
      ...report.unlisted,
    ];

    expect(
      filesOf(renamed).filter((file) => file.startsWith("alpha/")),
    ).toStrictEqual([]);
    expect(filesOf(fresh)).toContain("alpha/src/new.module.ts");
    expect(
      filesOf(fresh).filter((file) => file.startsWith("delta/")),
    ).toStrictEqual([]);
  });

  it("reports a declaration moved between surviving files in the project it left", async () => {
    expect.hasAssertions();

    const repository = await reportedRepository({
      ...TWO_PROJECTS,
      "alpha/src/a.entities.ts": `${MOVED}export class Stays {}\n`,
      "beta/src/b.entities.ts": "export class Other {}\n",
    });
    repository.write({
      "alpha/src/a.entities.ts": "export class Stays {}\n",
      "beta/src/b.entities.ts": `export class Other {}\n${MOVED}`,
    });

    for (const project of ["alpha", "beta"]) {
      const report = await repository.report({ project });

      expect(
        report.items.map(({ change, name }) => [change, name]),
      ).toStrictEqual([["moved", "Moved"]]);
    }
  });

  it("judges a deleted item by where it was, whatever takes its file's path", async () => {
    expect.hasAssertions();

    const repository = await reportedRepository({
      ...TWO_PROJECTS,
      "alpha/src/gone.entities.ts": "export class Gone {}\n",
      "codometer.config.json": topConfiguration().replace(
        "**/project.json",
        "**/{project,package}.json",
      ),
    });
    repository.move("alpha", "delta");
    repository.remove("delta/src/gone.entities.ts");
    repository.write({
      "alpha/package.json": '{ "name": "new-alpha", "private": true }\n',
      "alpha/src/gone.entities.ts": "export class Fresh { value = 1; }\n",
    });
    const namesOf = async (project: string): Promise<string[]> => {
      const report = await repository.report({ project });

      return report.items.map(({ change, name }) => `${change} ${name}`);
    };

    await expect(namesOf("delta")).resolves.toContain("deleted Gone");
    await expect(namesOf("alpha")).resolves.not.toContain("deleted Gone");
    await expect(namesOf("alpha")).resolves.toContain("created Fresh");
  });

  it("says only the types that the project's own files left unread", async () => {
    expect.hasAssertions();

    const repository = await reportedRepository();
    repository.write({
      "alpha/src/a.module.ts": "export const a = 1;\n",
      "beta/src/broken.entities.ts": "export class {{{\n",
    });
    const [alpha, beta, whole] = await Promise.all(
      ["alpha", "beta", undefined].map(async (project) =>
        repository.report({ project }),
      ),
    );

    expect(alpha?.unreadTypes).toStrictEqual([]);
    expect(beta?.unreadTypes).toStrictEqual(["entity"]);
    expect(whole?.unreadTypes).toStrictEqual(["entity"]);
  });

  it.each([
    [
      "out of",
      "alpha/src/a.module.ts",
      "beta/src/a.txt",
      "deleted a.module.ts",
    ],
    ["into", "alpha/src/a.txt", "beta/src/a.module.ts", "created a.module.ts"],
  ])(
    "shows both projects a file renamed %s the files a type matches",
    async (_direction, from, to, row) => {
      expect.hasAssertions();

      const repository = await reportedRepository({
        ...TWO_PROJECTS,
        [from]: MOVED,
      });
      repository.move(from, to);

      for (const project of ["alpha", "beta"]) {
        const report = await repository.report({ project });

        expect(
          report.items.map(({ change, name }) => `${change} ${name}`),
        ).toStrictEqual([row]);
      }
    },
  );

  it("leaves a deleted module out of a new project that reuses one of its paths", async () => {
    expect.hasAssertions();

    const repository = await reportedRepository({
      ...TWO_PROJECTS,
      "alpha/src/feat/a.module.ts": MOVED,
      "alpha/src/feat/helper.ts": "export const help = 'as it was';\n",
      "codometer.config.json": topConfiguration()
        .replace("**/project.json", "**/{project,package}.json")
        .replace('"label":"module"', '"extent":"folder","label":"module"'),
    });
    repository.move("alpha", "delta");
    repository.remove("delta/src/feat/a.module.ts");
    repository.write({
      "alpha/package.json": '{ "name": "new-alpha", "private": true }\n',
      "alpha/src/feat/helper.ts": "export const unlike = [1, 2, 3];\n",
    });
    const rowsOf = async (project?: string): Promise<string[]> => {
      const report = await repository.report({ project });

      return report.items.map(({ change, name }) => `${change} ${name}`);
    };

    await expect(rowsOf("alpha")).resolves.toStrictEqual([]);
    await expect(rowsOf("delta")).resolves.toStrictEqual([
      "deleted a.module.ts",
    ]);
    await expect(rowsOf()).resolves.toStrictEqual(["deleted a.module.ts"]);
  });
});
