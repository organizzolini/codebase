import path from "node:path";

import { describe, expect, it } from "vitest";

import {
  PROCESSES,
  reportedRepository,
  topConfiguration,
  TWO_PROJECTS,
} from "../../../../../testing/change-report";

/** A change outside every project, which the root's row reports. */
const ROOT_MODULE = { "src/a.module.ts": "export const a = 1;\n" };

describe("the projects of a change report", PROCESSES, () => {
  it.each([
    ["project.json", { "project.json": '{"name":"shop"}' }],
    ["package.json", { "package.json": '{"name":"shop"}' }],
  ])("names the root after its %s", async (_manifest, manifests) => {
    expect.hasAssertions();

    const repository = await reportedRepository({
      ...TWO_PROJECTS,
      ...manifests,
    });
    repository.write(ROOT_MODULE);
    const { items, metrics } = await repository.report();

    expect(items.map(({ project }) => project)).toStrictEqual(["shop"]);
    expect(metrics.map(({ project }) => project)).toStrictEqual(["shop"]);
  });

  it("names a root with no manifest after its folder", async () => {
    expect.hasAssertions();

    const repository = await reportedRepository();
    repository.write(ROOT_MODULE);
    const { items } = await repository.report();

    expect(items.map(({ project }) => project)).toStrictEqual([
      path.basename(repository.root),
    ]);
  });

  it.each([undefined, "alpha"])(
    "refuses a repository whose files the marker never matches, asked of %s",
    async (project) => {
      expect.hasAssertions();

      const repository = await reportedRepository({
        "alpha/a.ts": "export const a = 1;\n",
        "codometer.config.json": topConfiguration(),
      });
      repository.write({ "alpha/b.ts": "export const b = 1;\n" });

      await expect(repository.report({ project })).rejects.toThrow(
        'neither side holds a project to compare, so nothing was measured. A project is a folder with a file matching "**/project.json"',
      );
    },
  );

  it("reports a repository whose last project the branch deleted", async () => {
    expect.hasAssertions();

    const repository = await reportedRepository({
      "alpha/project.json": "{}",
      "alpha/src/a.module.ts": "export const a = 1;\n",
      "codometer.config.json": topConfiguration(),
    });
    repository.remove("alpha");
    const { items } = await repository.report();

    expect(items.map(({ change }) => change)).toStrictEqual(["deleted"]);
  });

  it.each([
    ["a folder neither side holds", "gone"],
    ["a folder with files and no marker", "loose"],
    ["a folder that only holds projects", "packages"],
    ["a root that is no project", "."],
  ])("refuses %s, naming the marker", async (_case, project) => {
    expect.hasAssertions();

    const repository = await reportedRepository({
      ...TWO_PROJECTS,
      "loose/a.ts": "export const a = 1;\n",
      "packages/one/project.json": "{}",
    });
    repository.write(ROOT_MODULE);

    await expect(repository.report({ project })).rejects.toThrow(
      `neither side holds a project at ${project}, so nothing was measured. A project is a folder with a file matching "**/project.json"`,
    );
  });
});
