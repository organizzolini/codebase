import { Injectable } from "@nestjs/common";
import prompts from "prompts";

import { NO_SELECTION_CHOICE } from "../../lexico-ingestion.constants";

import type {
  CommandOptionChoice,
  CommandOptionValue,
  SelectChoiceArguments,
} from "../../lexico-ingestion.types";

/**
 * Reads a command's flags and prompts for the choices they left out.
 */
@Injectable()
export class IngestionOptionsService {
  // 🏗 Dependency Injection

  constructor() {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  // 🌎 Public Methods

  /**
   * Returns the text given to a flag, or `undefined` when the flag was omitted,
   * passed bare, or passed an empty value.
   */
  public getOptionText(value: CommandOptionValue): string | undefined {
    if (typeof value !== "string") return undefined;
    const text = value.trim();
    return text === "" ? undefined : text;
  }

  /**
   * Whether standard input is a terminal, so an interactive prompt can be answered.
   */
  public isInteractiveTerminal(): boolean {
    return process.stdin.isTTY;
  }

  /**
   * Validates a flag's text against the choices a command offers.
   *
   * @throws When `text` is not one of `choices`, with `notFoundMessage`.
   */
  public requireChoice(
    text: string,
    choices: CommandOptionChoice[],
    notFoundMessage: string,
  ): string {
    if (choices.some((choice) => choice.value === text)) return text;
    throw new Error(notFoundMessage);
  }

  /**
   * Stops a run that would have to ask for what `flags` answer.
   *
   * @throws Without a terminal, naming the flags to pass.
   */
  public requireTerminal(flags: string[]): void {
    if (flags.length === 0 || this.isInteractiveTerminal()) return;
    throw new Error(`No terminal to ask on: pass ${flags.join(", ")}`);
  }

  /**
   * Asks the user to pick one of `choices`; `noSelectionTitle` means no filter. Returns `undefined` without a terminal.
   *
   * @throws When cancelled.
   */
  public async selectChoice({
    choices,
    message,
    noSelectionTitle,
  }: SelectChoiceArguments): Promise<string | undefined> {
    if (!this.isInteractiveTerminal()) return undefined;

    const response: unknown = await prompts({
      choices: [
        { title: noSelectionTitle, value: NO_SELECTION_CHOICE },
        ...choices,
      ],
      message,
      name: "choice",
      type: "autocomplete",
    });
    const choice =
      typeof response === "object" && response !== null && "choice" in response
        ? response.choice
        : undefined;

    if (typeof choice !== "string") {
      throw new TypeError(`Prompt cancelled: ${message}`);
    }

    return choice === NO_SELECTION_CHOICE ? undefined : choice;
  }
}
