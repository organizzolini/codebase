import { Injectable } from "@nestjs/common";
import { z } from "zod";

import { ExecutionService } from "@codebase/processes";

import { isRefused } from "../../../../integration.constants";

import {
  buildSectionPattern,
  failedMessage,
  refusedMessage,
  removedMessage,
} from "./description-section.constants";

import type { DescriptionSectionOutcome } from "./description-section.types";
import type { ExecutionResult } from "@codebase/processes";

/** Takes a tool's old section out of a pull request's description. */
@Injectable()
export class DescriptionSectionService {
  // 🏗 Dependency Injection

  constructor(private readonly execution: ExecutionService) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /** A refusal only warns; any other failure fails the job. */
  private describeFailure(
    tool: string,
    result: ExecutionResult,
  ): DescriptionSectionOutcome {
    const reason = this.execution.stderrOf(result).trim();

    return isRefused(reason)
      ? { exitCode: 0, lines: [refusedMessage(tool, reason)] }
      : { exitCode: result.status, lines: [failedMessage(tool, reason)] };
  }

  /** Cuts every block and the blank lines it leaves, keeping the rest. */
  private strip(body: string, tool: string): string {
    const lineEnd = body.includes("\r\n") ? "\r\n" : "\n";

    return body.replace(
      buildSectionPattern(tool),
      (found: string, mark: string | undefined, offset: number) => {
        // Only a fence has a mark.
        if (mark !== undefined) return found;

        if (offset === 0) return "";

        if (offset + found.length < body.length) return lineEnd.repeat(2);

        return found.endsWith("\n") ? lineEnd : "";
      },
    );
  }

  // 🌎 Public Methods

  /**
   * Reads the description and writes it back without the tool's old section,
   * only when it holds one.
   */
  public remove(pullRequest: string, tool: string): DescriptionSectionOutcome {
    const resource = `repos/{owner}/{repo}/pulls/${pullRequest}`;
    const read = this.execution.execute(["gh", "api", resource]);

    if (read.status !== 0) return this.describeFailure(tool, read);

    const { body } = z
      .object({ body: z.string().nullable() })
      .parse(JSON.parse(read.stdout));
    const stripped = this.strip(body ?? "", tool);

    if (stripped === (body ?? "")) return { exitCode: 0, lines: [] };

    const written = this.execution.execute(
      ["gh", "api", "--method", "PATCH", resource, "--input", "-"],
      { input: JSON.stringify({ body: stripped }) },
    );

    return written.status === 0
      ? { exitCode: 0, lines: [removedMessage(tool)] }
      : this.describeFailure(tool, written);
  }
}
