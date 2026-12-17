import { Injectable } from "@nestjs/common";

import {
  AFFIRMATION_MAXIMUM_DELAY_MILLISECONDS,
  AFFIRMATION_MINIMUM_DELAY_MILLISECONDS,
} from "../../affirmation-graph.constants";

/** Waits between a grammar's attempts, so a test can replace the wait with a mock. */
@Injectable()
export class RetryDelayService {
  // 🏗 Dependency Injection

  constructor() {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  // 🌎 Public Methods

  /** Waits after the given number of failed attempts, doubling from one second to ten: tenacity's `wait_exponential(min=1, max=10)`. */
  async wait(failedAttempts: number): Promise<void> {
    const milliseconds = Math.min(
      AFFIRMATION_MAXIMUM_DELAY_MILLISECONDS,
      AFFIRMATION_MINIMUM_DELAY_MILLISECONDS * 2 ** (failedAttempts - 1),
    );

    await new Promise((resolve) => {
      setTimeout(resolve, milliseconds);
    });
  }
}
