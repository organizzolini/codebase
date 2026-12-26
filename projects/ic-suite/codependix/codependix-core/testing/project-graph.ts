import type { NxProjectGraph } from "../src/modules/neighborhood/neighborhood.types";
import type { FixtureProject } from "./measured-workspace";

/** The Nx project graph of a fixture's projects, as Nx would read it. */
export function projectGraphOf(
  projects: Readonly<Record<string, FixtureProject>>,
): NxProjectGraph {
  const entries = Object.entries(projects);

  return {
    dependencies: Object.fromEntries(
      entries.map(([name, { dependencies = [] }]) => [
        name,
        dependencies.map((target) => ({
          source: name,
          target,
          type: "static",
        })),
      ]),
    ),
    nodes: Object.fromEntries(
      entries.map(([name, { root = `packages/${name}`, tags = [] }]) => [
        name,
        {
          data: { root, tags: [...tags] },
          name,
          type: "lib",
        },
      ]),
    ),
  };
}
