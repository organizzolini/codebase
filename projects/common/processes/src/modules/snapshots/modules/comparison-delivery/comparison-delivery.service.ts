import { statSync } from "node:fs";
import { writeFile } from "node:fs/promises";
import path from "node:path";

import { Injectable } from "@nestjs/common";

import {
  maximumCharactersSchema,
  NO_AFFECTED_PROJECTS,
} from "./comparison-delivery.constants";

import type {
  ComparisonDestination,
  DeliverReportArguments,
  ReadDestinationArguments,
} from "./comparison-delivery.types";

/**
 * Delivers a comparison's report, for every host that offers `compare`.
 */
@Injectable()
export class ComparisonDeliveryService {
  // 🏗 Dependency Injection

  constructor() {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /** The limit `--maximum-characters` asked for, or a refusal naming it. */
  private readMaximumCharacters(
    value: number | string | undefined,
  ): number | undefined {
    const parsed = maximumCharactersSchema.safeParse(value);

    if (!parsed.success) {
      throw new Error(
        `--maximum-characters takes a whole number above zero, not "${String(value)}".`,
      );
    }

    return parsed.data;
  }

  /** Refuses a report file in a folder that does not exist, before comparing. */
  private refuseMissingOutputFolder(output: string | undefined): void {
    if (
      output !== undefined &&
      statSync(path.dirname(output), {
        throwIfNoEntry: false,
      })?.isDirectory() !== true
    ) {
      throw new Error(
        `--output is in a folder that does not exist: ${path.dirname(output)}`,
      );
    }
  }

  /** The text to publish: the renderer gives none when the limit holds none of it. */
  private refuseReportOverLimit(
    markdown: string | undefined,
    maximumCharacters: number | undefined,
  ): string {
    if (markdown === undefined) {
      throw new Error(
        `--maximum-characters ${String(maximumCharacters)} is too small to hold any of the report.`,
      );
    }

    return markdown === "" ? "" : `${markdown}\n`;
  }

  /** Writes a report to the output file, or else prints it. */
  private async write(
    report: string,
    output: string | undefined,
  ): Promise<void> {
    if (output === undefined) {
      process.stdout.write(report);
    } else {
      await writeFile(output, report, "utf8");
    }
  }

  // 🌎 Public Methods

  /** Writes or prints what changed, saying so when nothing did. */
  public async deliver(args: DeliverReportArguments): Promise<void> {
    const { maximumCharacters, output } = args.destination;
    const report = this.refuseReportOverLimit(args.markdown, maximumCharacters);

    // A file left empty says nothing changed; a reader of the terminal is told.
    await this.write(
      output === undefined && report === "" ? args.nothingChanged : report,
      output,
    );
  }

  /** Says no project is affected, leaving any report file empty. */
  public async deliverNothing(
    destination: ComparisonDestination,
  ): Promise<void> {
    process.stdout.write(NO_AFFECTED_PROJECTS);
    await this.write("", destination.output);
  }

  /** Checks a destination, so that a run fails before it compares anything. */
  public readDestination(
    args: ReadDestinationArguments,
  ): ComparisonDestination {
    this.refuseMissingOutputFolder(args.output);

    return {
      maximumCharacters: this.readMaximumCharacters(args.maximumCharacters),
      output: args.output,
    };
  }
}
