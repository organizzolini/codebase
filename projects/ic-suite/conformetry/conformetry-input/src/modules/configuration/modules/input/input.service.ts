import { Injectable } from "@nestjs/common";

import { InputPromptingService } from "../input-prompting/input-prompting.service";
import { InputSchemaService } from "../input-schema/input-schema.service";

import { InputOptionsService } from "./modules/input-options/input-options.service";

import type {
  ResolveGeneratorInputsArguments,
  SchemaInput,
} from "../../configuration.types";

/**
 * Resolves generator inputs from the command line, asking for what is missing.
 *
 * Prompting is not a boolean argument. `InputPromptingService` owns the
 * decision and refuses at the prompt, so no caller can hang the process.
 */
@Injectable()
export class InputService {
  // 🏗 Dependency Injection

  constructor(
    private readonly inputOptionsService: InputOptionsService,
    private readonly inputPromptingService: InputPromptingService,
    private readonly inputSchemaService: InputSchemaService,
  ) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /** Validates a value the caller already had, throwing if it is invalid. */
  private acceptProvidedValue(args: {
    input: SchemaInput;
    value: string;
  }): string {
    const validation = this.inputSchemaService.validateValue(args);

    if (validation !== true) {
      throw new Error(validation);
    }

    return args.value;
  }

  /**
   * Obtains one missing value by prompting.
   *
   * An optional input is never asked for. Without a terminal, a required one is refused.
   */
  private async resolveMissingValue(
    input: SchemaInput,
  ): Promise<string | undefined> {
    if (!input.isRequired) {
      return undefined;
    }

    const value = await this.inputPromptingService.promptForInput(input);
    const validation = this.inputSchemaService.validateValue({ input, value });

    if (validation !== true) {
      throw new Error(validation);
    }

    return value;
  }

  // 🌎 Public Methods

  /** Splits a comma-delimited filter option into its values, rejecting a list of none. */
  public parseCommaDelimitedOption(args: {
    optionName: string;
    value: string;
  }): string[] {
    const values = args.value
      .split(",")
      .map((item) => item.trim())
      .filter((item) => item.length > 0);

    if (values.length === 0) {
      throw new Error(`${args.optionName} must not be empty`);
    }

    return values;
  }

  /** Trims a required string option, rejecting blank values. */
  public parseRequiredOption(args: {
    optionName: string;
    value: string;
  }): string {
    const trimmed = args.value.trim();

    if (trimmed.length === 0) {
      throw new Error(`${args.optionName} must not be empty`);
    }

    return trimmed;
  }

  /**
   * Parses a threshold option as a ratio from 0 to 1.
   *
   * Rejected rather than clamped: `--threshold 90` would otherwise read as always passing.
   */
  public parseThresholdOption(value: string): number {
    const trimmed = this.parseRequiredOption({
      optionName: "--threshold",
      value,
    });
    const threshold = Number(trimmed);

    if (!Number.isFinite(threshold) || threshold < 0 || threshold > 1) {
      throw new Error(
        `Invalid --threshold ${trimmed}: expected a ratio between 0 and 1, such as 0.9.`,
      );
    }

    return threshold;
  }

  /** Resolves a generator's inputs from raw command-line arguments, prompting for a missing one. */
  public async resolveGeneratorInputs(
    args: ResolveGeneratorInputsArguments,
  ): Promise<Record<string, string>> {
    const collectedInputs = this.inputOptionsService.collectGeneratorInputs({
      rawArguments: args.rawArguments,
      schema: args.schema,
    });
    const resolvedInputs: Record<string, string> = {};

    for (const inputName of this.inputSchemaService.readPropertyNames(
      args.schema,
    )) {
      const input = this.inputSchemaService.describeInput({
        inputName,
        schema: args.schema,
      });
      const existingValue = collectedInputs[inputName];

      if (existingValue !== undefined) {
        resolvedInputs[inputName] = this.acceptProvidedValue({
          input,
          value: existingValue,
        });
        continue;
      }

      const promptedValue = await this.resolveMissingValue(input);

      if (promptedValue !== undefined) {
        resolvedInputs[inputName] = promptedValue;
      }
    }

    return resolvedInputs;
  }
}
