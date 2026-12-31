import { Injectable } from "@nestjs/common";

import type {
  SynchronizationMode,
  SynchronizationRunOptions,
} from "./synchronization.types";

/** Runs a synchronization command in the mode its first argument names. */
@Injectable()
export class SynchronizationService {
  // 🏗 Dependency Injection

  constructor() {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /** Whether a value is a supported synchronization mode. */
  private isSynchronizationMode(
    modeValue: string,
  ): modeValue is SynchronizationMode {
    return modeValue === "check" || modeValue === "write";
  }

  // 🌎 Public Methods

  /** Synchronizes in the mode passed, `check` by default, exiting 1 on drift or an unknown mode. */
  async run(options: SynchronizationRunOptions): Promise<void> {
    const { command, loggerService, passedParameters } = options;
    const [mode = "check"] = passedParameters;
    const target = `integration:${command.synchronizationLabel}`;

    if (!this.isSynchronizationMode(mode)) {
      loggerService.error("🚦 Rejected an unusable mode", undefined, {
        mode,
        usage: `nx run ${target} (or ${target}:write)`,
      });
      process.exit(1);
    }

    if (!(await command.synchronize(mode))) {
      process.exit(1);
    }
  }
}
