import { execFileSync } from "node:child_process";
import path from "node:path";

import { createTaskGraph } from "nx/src/tasks-runner/create-task-graph";
import { describe, expect, it } from "vitest";

import { environmentWithoutGit } from "./mocks";

import type { ProjectGraph } from "nx/src/config/project-graph";

const WORKSPACE_ROOT = path.resolve(import.meta.dirname, "../..");

/** The targets whose `write` publishes reports, which no branch may. */
const PUBLISHING_TARGETS: readonly string[] = [
  "callidescope-measure",
  "codependix-measure",
];

/** Targets meant to run a publishing one, each as `project:target`. */
const PUBLISHERS: readonly string[] = [];

/**
 * Every target whose run would publish through something it depends on, however far down, when handed `write` as Nx forwards it.
 */
function listPublishingDependents(graph: ProjectGraph): string[] {
  const projects = Object.keys(graph.nodes);
  const targets = new Set(
    Object.values(graph.nodes).flatMap((node) =>
      Object.keys(node.data.targets ?? {}),
    ),
  );
  const { dependencies, tasks } = createTaskGraph(
    graph,
    {},
    projects,
    [...targets],
    "write",
    {},
  );
  const publishes = (id: string): boolean =>
    PUBLISHING_TARGETS.includes(tasks[id]?.target.target ?? "") &&
    tasks[id]?.target.configuration === "write";
  const listDependencies = (id: string): string[] =>
    (dependencies[id] ?? []).map((edge) => edge.id);
  const reaches = (from: string): boolean => {
    const seen = new Set<string>();
    const pending = listDependencies(from);

    for (let id = pending.pop(); id !== undefined; id = pending.pop()) {
      if (publishes(id)) {
        return true;
      }

      if (!seen.has(id)) {
        seen.add(id);
        pending.push(...listDependencies(id));
      }
    }

    return false;
  };

  return Object.values(tasks)
    .filter(
      ({ id, target }) =>
        !PUBLISHING_TARGETS.includes(target.target) && reaches(id),
    )
    .map(({ target }) => `${target.project}:${target.target}`)
    .toSorted();
}

/** The project graph Nx runs tasks from, inferred targets included. */
function readProjectGraph(): ProjectGraph {
  const printed = execFileSync("pnpm", ["exec", "nx", "graph", "--print"], {
    cwd: WORKSPACE_ROOT,
    encoding: "utf8",
    env: { ...environmentWithoutGit(), NX_DAEMON: "false" },
    maxBuffer: 256 * 1024 * 1024,
  });

  return (JSON.parse(printed) as { graph: ProjectGraph }).graph;
}

describe("running any target with --configuration=write", () => {
  it("publishes through no dependency, but for the listed publishers", () => {
    const graph = readProjectGraph();

    for (const target of PUBLISHING_TARGETS) {
      expect(
        graph.nodes["configuration"]?.data.targets?.[target],
      ).toHaveProperty("configurations.write");
    }

    expect(listPublishingDependents(graph)).toStrictEqual(PUBLISHERS);
  }, 120_000);
});
