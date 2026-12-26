import fs from "node:fs";

import { Injectable } from "@nestjs/common";

import { ExecutionService, SupervisorService } from "@codebase/processes";

import {
  INSTALL_COMMAND,
  LOCK_COMMANDS,
  REQUIRES_PYTHON_PYPROJECT,
  TOOLS_PYPROJECT,
  VERSION_PATTERN,
  VERSION_PROGRAM,
} from "./upgrade-python.constants";

/**
 * Moves the Python version the workspace runs to the newest stable release.
 *
 * It never goes back: uv installs the newest stable Python it knows, and once
 * that was 3.14 on a repository already on 3.15. A release older than the one
 * in use changes nothing.
 */
@Injectable()
export class UpgradePythonService {
  // 🏗 Dependency Injection

  constructor(
    private readonly execution: ExecutionService,
    private readonly supervisor: SupervisorService,
  ) {}

  // 🔐 Private Fields

  /** Orders versions by their numbers, so that 3.9 comes before 3.14. */
  private readonly collator = new Intl.Collator("en", { numeric: true });

  // 🔑 Public Fields

  // 🔏 Private Methods

  /** The `major.minor` of the newest stable Python, once uv has installed it. */
  private newest(): string {
    const install = this.execution.execute(INSTALL_COMMAND);
    const probe = this.execution.execute([
      "uv",
      "run",
      "--no-project",
      "--python",
      "3",
      "python",
      "-c",
      VERSION_PROGRAM,
    ]);
    const version = probe.stdout.trim();

    if (install.status !== 0 || !VERSION_PATTERN.test(version)) {
      throw new Error(
        `uv did not report a Python version: ${this.execution.stderrOf(install)}${this.execution.stderrOf(probe)}${version}`.trim(),
      );
    }

    return version;
  }

  // 🌎 Public Methods

  /** The `major.minor` an application's `requires-python` starts at. */
  public currentVersion(pyproject: string): string {
    const version = /^requires-python = ">=(?<version>\d+\.\d+),/mu.exec(
      pyproject,
    )?.groups?.["version"];

    if (version === undefined) {
      throw new Error(
        "the pyproject has no requires-python of the form >=3.x,<3.y",
      );
    }

    return version;
  }

  /** The minor version after the one given: 3.14 is followed by 3.15. */
  public nextVersion(version: string): string {
    const [major, minor] = version.split(".");

    return `${String(major)}.${String(Number(minor) + 1)}`;
  }

  /**
   * Moves Python settings to the newest stable release, then locks and syncs.
   * @throws When uv, the lock or the sync fails.
   */
  public upgrade(): string {
    const latest = this.newest();
    const requiresPython = fs.readFileSync(REQUIRES_PYTHON_PYPROJECT, "utf8");
    const current = this.currentVersion(requiresPython);

    if (this.collator.compare(latest, current) < 0) {
      return `Python ${current} (the newest uv installs is ${latest})`;
    }

    fs.writeFileSync(
      REQUIRES_PYTHON_PYPROJECT,
      this.withRequiredVersion(requiresPython, latest),
    );

    const tools = fs.readFileSync(TOOLS_PYPROJECT, "utf8");

    fs.writeFileSync(TOOLS_PYPROJECT, this.withToolVersions(tools, latest));

    const locked = this.supervisor.sequence(LOCK_COMMANDS);

    if (locked.status !== 0) {
      throw new Error(
        `Python ${latest} does not lock and sync: ${this.execution.stderrOf(locked)}`,
      );
    }

    return `Python ${latest}`;
  }

  /** The pyproject with `requires-python` allowing exactly the given minor. */
  public withRequiredVersion(pyproject: string, version: string): string {
    return pyproject.replace(
      /^requires-python = .*$/mu,
      `requires-python = ">=${version},<${this.nextVersion(version)}"`,
    );
  }

  /** The tool configuration with ruff and pyright aimed at the given minor. */
  public withToolVersions(pyproject: string, version: string): string {
    return pyproject
      .replace(
        /^target-version = "py\d+/mu,
        `target-version = "py${version.replace(".", "")}`,
      )
      .replace(/^pythonVersion = "3\.\d+/mu, `pythonVersion = "${version}`);
  }
}
