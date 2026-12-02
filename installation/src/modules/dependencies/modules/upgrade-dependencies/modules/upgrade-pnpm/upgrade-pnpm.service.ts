import { Injectable } from "@nestjs/common";

import { ExecutionService } from "@codebase/processes";

import { stderrOf } from "../../upgrade-dependencies.utilities";
import { PackageManifestService } from "../package-manifest/package-manifest.service";

import { VERSION_PATTERN } from "./upgrade-pnpm.constants";

/**
 * Moves the pnpm version the workspace pins to the newest release.
 *
 * pnpm's `minimumReleaseAge` refuses to switch to a release under a day old, so
 * the new pin is proven by asking pnpm for its version once it is written.
 */
@Injectable()
export class UpgradePnpmService {
  // 🏗 Dependency Injection

  constructor(
    private readonly packageManifest: PackageManifestService,
    private readonly execution: ExecutionService,
  ) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  // 🌎 Public Methods

  /**
   * Pins the newest pnpm release.
   * @throws When the newest release is not found, or pnpm cannot switch.
   */
  public upgrade(): string {
    const view = this.execution.execute(["pnpm", "view", "pnpm", "version"]);
    const version = view.stdout.trim();

    if (view.status !== 0 || !VERSION_PATTERN.test(version)) {
      throw new Error(
        `pnpm view did not print a version: ${stderrOf(view) || version}`.trim(),
      );
    }

    this.packageManifest.replace("packageManager", `pnpm@${version}`);

    const check = this.execution.execute(["pnpm", "--version"]);

    if (check.status !== 0) {
      throw new Error(`pnpm will not switch to ${version}: ${stderrOf(check)}`);
    }

    return `pnpm ${version}`;
  }
}
