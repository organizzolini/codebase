import fs from "node:fs";
import os from "node:os";
import path from "node:path";

import { Injectable } from "@nestjs/common";

import { NxService } from "@codebase/processes";

import { GROUP_EXECUTOR, projectGraphSchema } from "./target-groups.constants";

import type {
  TargetGroupsExpansion,
  TargetsByProject,
} from "./target-groups.types";

/**
 * Names the checks behind a group target such as `lint-code`.
 *
 * Nx selects a target by its own inputs, never by those of its dependencies, so
 * a group asked for by name misses files only its checks read.
 */
@Injectable()
export class TargetGroupsService {
  // 🏗 Dependency Injection

  constructor(private readonly nx: NxService) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /** Lists a target's members in every project, or itself when it is no group. */
  private membersOf(target: string, projects: TargetsByProject): string[] {
    const members = [...projects.values()].flatMap((targets) => {
      const definition = targets[target];

      return definition?.executor === GROUP_EXECUTOR
        ? (definition.dependsOn ?? []).filter(
            (name): name is string =>
              typeof name === "string" && Object.hasOwn(targets, name),
          )
        : [];
    });

    return members.length === 0 ? [target] : members;
  }

  /** Reads every project's targets from a fresh project graph. */
  private readTargets(): TargetsByProject {
    const directory = fs.mkdtempSync(path.join(os.tmpdir(), "target-groups-"));

    try {
      const file = path.join(directory, "graph.json");

      this.nx.graph(file);

      const { graph } = projectGraphSchema.parse(
        JSON.parse(fs.readFileSync(file, "utf8")),
      );

      return new Map(
        Object.entries(graph.nodes).map(([project, { data }]) => [
          project,
          data.targets,
        ]),
      );
    } finally {
      fs.rmSync(directory, { force: true, recursive: true });
    }
  }

  // 🌎 Public Methods

  /**
   * Replaces each group in a comma-separated list with its checks, excluding
   * projects that have a check but declare none of the listed targets.
   */
  public expand(target: string): TargetGroupsExpansion {
    const projects = this.readTargets();
    const requested = target.split(",");
    const targets = [
      ...new Set(requested.flatMap((name) => this.membersOf(name, projects))),
    ].toSorted();
    const exclude = [...projects]
      .filter(
        ([, own]) =>
          targets.some((name) => Object.hasOwn(own, name)) &&
          !requested.some((name) => Object.hasOwn(own, name)),
      )
      .map(([project]) => project);

    return { exclude, targets };
  }
}
