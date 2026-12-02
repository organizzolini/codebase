import { CommandLocatorService } from "../../src/index";

import { FAKE_BINARY_DIRECTORY } from "./fake-processes.constants";

/**
 * Finds every command under `FAKE_BINARY_DIRECTORY`, except those scripted as
 * missing, without touching `PATH`.
 */
export class FakeCommandLocatorService extends CommandLocatorService {
  // 🔐 Private Fields

  private readonly missingCommands = new Set<string>();

  // 🌎 Public Methods

  /** Locates a command under the fake directory, or nothing when it is scripted as missing. */
  public override locate(command: string): string | undefined {
    return this.missingCommands.has(command)
      ? undefined
      : `${FAKE_BINARY_DIRECTORY}/${command}`;
  }

  /** Scripts a command as not on `PATH`, so `locate` returns `undefined` for it. */
  public missing(command: string): void {
    this.missingCommands.add(command);
  }
}
