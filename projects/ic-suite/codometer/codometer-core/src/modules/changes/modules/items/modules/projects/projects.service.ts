import path from "node:path";

import { Injectable } from "@nestjs/common";

import { ROOT_PROJECT_NAME } from "./projects.constants";

import type { Snapshot } from "../../../snapshots/snapshots.types";
import type { Project } from "./projects.types";

/**
 * Finds the projects of a tree, and which one holds a file.
 */
@Injectable()
export class ProjectsService {
  // 🏗 Dependency Injection

  constructor() {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  // 🌎 Public Methods

  /** A project for each folder holding a file the marker matches. */
  list({ paths }: Snapshot, marker: string): Project[] {
    const roots = paths
      .filter((each) => path.matchesGlob(each, marker))
      .map((each) => path.posix.dirname(each));

    return [...new Set(roots)].map((root) => ({
      name: root === "." ? ROOT_PROJECT_NAME : path.posix.basename(root),
      root,
    }));
  }

  /** The nearest project above a path. */
  locate(projects: Project[], filePath: string): Project | undefined {
    const above = projects.filter(
      ({ root }) => root === "." || filePath.startsWith(`${root}/`),
    );
    const depth = ({ root }: Project): number =>
      root === "." ? 0 : root.length;

    return above.toSorted((left, right) => depth(right) - depth(left))[0];
  }
}
