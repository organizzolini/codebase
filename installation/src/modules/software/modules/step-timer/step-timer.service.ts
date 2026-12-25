import { Injectable } from "@nestjs/common";

/** Prints how long each setup step takes, so a slow one can be found in the log. */
@Injectable()
export class StepTimerService {
  // 🏗 Dependency Injection

  constructor() {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  // 🌎 Public Methods

  /** Runs a step, then prints how long it took, whether or not it failed. */
  public async time(step: string, run: () => Promise<void>): Promise<void> {
    const start = performance.now();

    try {
      await run();
    } finally {
      const seconds = (performance.now() - start) / 1000;

      console.info(`⏱️  ${step}: ${seconds.toFixed(1)}s`);
    }
  }
}
