import { Injectable } from "@nestjs/common";

import { SourceFilesService } from "../../../../../discovery/modules/source-files/source-files.service";
import { SyntaxService } from "../../../../../syntax/syntax.service";

import {
  EMPTY_HCL_RESULT,
  HCL_ATTRIBUTE_PATTERN,
  HCL_INTERPOLATION_PATTERN,
} from "./hcl.constants";

import type { HclNode } from "../../../../../syntax/modules/hcl-syntax/hcl-syntax.types";
import type { HclInput, HclResult } from "./hcl.types";

/* v8 ignore start -- the decorator helper emits a branch no test can reach */
/**
 * Counts the blocks and attributes an HCL configuration declares.
 *
 * Blocks come from the parsed tree, which names what kind each one is: knowing
 * how many are resources or outputs is what makes the count worth reading.
 * Everything else is counted by line, keys inside object values included.
 */
@Injectable()
/* v8 ignore stop */
export class HclService {
  // 🏗 Dependency Injection

  constructor(
    private readonly syntax: SyntaxService,
    private readonly sourceFilesService: SourceFilesService,
  ) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /** Records every block of a body, however deep, by its kind. */
  private countBlocks(nodes: HclNode[], result: HclResult): void {
    for (const node of nodes) {
      if (node.type !== "Block") {
        continue;
      }

      result.blocks++;

      switch (node.kind) {
        case "data":
        case "resource": {
          result.resources++;

          break;
        }
        case "output": {
          result.outputs++;

          break;
        }
        case "variable": {
          result.variables++;

          break;
        }
        // No default
      }

      this.countBlocks(node.body, result);
    }
  }

  /** Records what one line of HCL declares. */
  private countLine(line: string, result: HclResult): void {
    const trimmed = line.trim();

    if (trimmed.startsWith("#") || trimmed.startsWith("//")) {
      result.comments++;
      return;
    }

    result.interpolations += (
      trimmed.match(HCL_INTERPOLATION_PATTERN) ?? []
    ).length;

    if (HCL_ATTRIBUTE_PATTERN.test(trimmed)) {
      result.attributes++;
    }
  }

  // 🌎 Public Methods

  /** Analyze the given HCL files, resolved against the directory. */
  analyze({ hclFiles, workingDirectory }: HclInput): HclResult {
    const result: HclResult = { ...EMPTY_HCL_RESULT };

    this.sourceFilesService.readEach({
      files: hclFiles,
      read: (content) => {
        const { body } = this.syntax.parseHcl(content);
        const lines = content.split("\n");

        result.files++;
        result.lines += lines.length;

        for (const line of lines) {
          this.countLine(line, result);
        }

        this.countBlocks(body, result);
      },
      skippedMessage: "🏗️ Skipped HCL analysis",
      workingDirectory,
    });

    return result;
  }
}
