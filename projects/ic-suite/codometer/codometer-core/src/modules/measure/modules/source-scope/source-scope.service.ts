import { DEFAULT_INPUT_NAME } from "@codometer/input";
import { Injectable } from "@nestjs/common";

import type { ResolvedCodometerConfiguration } from "@codometer/input";

/**
 * Narrows a configuration to the source tree, which needs no build to measure.
 */
@Injectable()
export class SourceScopeService {
  // 🏗 Dependency Injection

  constructor() {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /** Whether a limit is written against an input: by its name in front of the metric, or unqualified where that input is the default. */
  private limitTargetsInput(
    configuration: ResolvedCodometerConfiguration,
    metric: string,
    input: string,
  ): boolean {
    if (metric.startsWith(`${input}.`)) {
      return true;
    }

    const isQualified = configuration.inputs.some((configured) =>
      metric.startsWith(`${configured.name}.`),
    );

    return !isQualified && configuration.defaultInput === input;
  }

  // 🌎 Public Methods

  /** Keeps the `codebase` input alone, dropping the others and the limits written against them. */
  narrow(
    configuration: ResolvedCodometerConfiguration,
  ): ResolvedCodometerConfiguration {
    const dropped = configuration.inputs
      .map((input) => input.name)
      .filter((name) => name !== DEFAULT_INPUT_NAME);

    return {
      ...configuration,
      inputs: configuration.inputs.filter(
        (input) => input.name === DEFAULT_INPUT_NAME,
      ),
      limits: configuration.limits.filter(
        (limit) =>
          !dropped.some((input) =>
            this.limitTargetsInput(configuration, limit.metric, input),
          ),
      ),
    };
  }
}
