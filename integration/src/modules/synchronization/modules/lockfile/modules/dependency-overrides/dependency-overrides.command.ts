import { Injectable } from "@nestjs/common";
import { Command, CommandRunner } from "nest-commander";

import { LoggerService } from "@codebase/observability";

import { DependencyOverridesService } from "./dependency-overrides.service";

/**
 * CLI command that refreshes the advisory overrides in `pnpm-workspace.yaml`,
 * for `configuration:pnpm-audit:write`.
 */
@Command({
  description:
    "Remove dependency overrides no advisory needs, and add those one does",
  name: "dependency-overrides",
})
@Injectable()
export class DependencyOverridesCommand extends CommandRunner {
  // 🏗 Dependency Injection

  constructor(
    private readonly dependencyOverridesService: DependencyOverridesService,
    private readonly logger: LoggerService,
  ) {
    super();
    this.logger.setContext(DependencyOverridesCommand.name);
  }

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  // 🌎 Public Methods

  /** Refreshes the overrides, then prints what changed and what needs a person. */
  public async run(): Promise<void> {
    // Nothing here is asynchronous; the base class's signature is.
    await Promise.resolve();

    const { added, exempted, removed, unpatched } =
      this.dependencyOverridesService.refresh(process.cwd());

    if (added.length === 0 && removed.length === 0) {
      console.info("🔒 No override changed");
    }

    if (removed.length > 0) {
      console.info(`🧹 Removed stale overrides: ${removed.join(", ")}`);
    }

    if (added.length > 0) {
      console.info(`➕ Added overrides: ${added.join(", ")}`);
    }

    if (unpatched.length > 0) {
      console.warn(
        `⚠️  No longer applied, so delete each: ${unpatched.join(", ")}`,
      );
    }

    if (exempted.length > 0) {
      console.warn(
        `⚠️  Exempted from the release-age cooldown, so review each: ${exempted.join(", ")}`,
      );
    }
  }
}
