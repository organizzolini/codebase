import { Injectable } from "@nestjs/common";
import { parse } from "jsonc-parser";

import { JsonComparisonService } from "../json/modules/json-comparison/json-comparison.service";
import { MarkdownService } from "../markdown/markdown.service";
import { PythonBridgeService } from "../python/modules/python-bridge/python-bridge.service";

import {
  JUPYTER_VALIDATOR_DESCRIPTOR,
  NOTEBOOK_ENVELOPE_KEYS,
} from "./jupyter.constants";
import { JupyterNotebookService } from "./modules/jupyter-notebook/jupyter-notebook.service";

import type { PreparedValidationDocument } from "../../../template-discovery/template-discovery.types";
import type {
  ConformetryLanguageValidator,
  DocumentValidationResult,
  JsonValue,
  PythonInterpreter,
} from "../../languages.types";
import type { PairedCells } from "./jupyter.types";
import type { ConformetryDifference } from "@conformetry/interface";

/**
 * Checks that a Jupyter notebook conforms to its template.
 *
 * Composes the existing JSON, markdown, and Python validators: JSON for the
 * envelope, markdown for prose cells, Python for code cells. Python's own
 * parser lets notebooks be re-run and reformatted without failing.
 */
@Injectable()
export class JupyterService implements ConformetryLanguageValidator {
  // 🏗 Dependency Injection

  constructor(
    private readonly jsonComparisonService: JsonComparisonService,
    private readonly jupyterNotebookService: JupyterNotebookService,
    private readonly markdownService: MarkdownService,
    private readonly pythonBridgeService: PythonBridgeService,
  ) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  public readonly descriptor = JUPYTER_VALIDATOR_DESCRIPTOR;

  // 🔏 Private Methods

  /** Prefixes an error's message so a reader knows which cell it came from. */
  private attributeToCell(args: {
    cell: PairedCells;
    differences: ConformetryDifference[];
  }): ConformetryDifference[] {
    return args.differences.map((error) => {
      return {
        ...error,
        message: `Cell ${String(args.cell.index + 1)} (${args.cell.kind}): ${error.message}`,
      };
    });
  }

  /** Merges the envelope, missing-cell and paired-cell findings, summing their weights. */
  private combineFindings(args: {
    envelope: DocumentValidationResult;
    missing: DocumentValidationResult[];
    paired: DocumentValidationResult[];
  }): DocumentValidationResult {
    const { envelope, missing, paired } = args;

    return {
      differences: [
        ...envelope.differences,
        ...missing.flatMap((result) => result.differences),
        ...paired.flatMap((result) => result.differences),
      ],
      totalWeight: [
        envelope.totalWeight,
        ...missing.map((result) => result.totalWeight),
        ...paired.map((result) => result.totalWeight),
      ].reduce((total, weight) => total + weight, 0),
    };
  }

  /** Reduces a notebook to the envelope keys that are compared structurally. */
  private readEnvelope(content: string): JsonValue {
    const parsed = parse(content) as JsonValue;

    if (
      typeof parsed !== "object" ||
      parsed === null ||
      Array.isArray(parsed)
    ) {
      return {};
    }

    const envelope: Record<string, JsonValue> = {};

    for (const key of NOTEBOOK_ENVELOPE_KEYS) {
      const value = parsed[key];

      if (value !== undefined) {
        envelope[key] = value;
      }
    }

    return envelope;
  }

  /**
   * Reports a cell the notebook lacks, weighed against an empty instance.
   *
   * A flat weight would price a large cell like an empty one.
   */
  private reportMissingCell(args: {
    cell: PairedCells;
    document: PreparedValidationDocument;
    python: PythonInterpreter;
  }): DocumentValidationResult {
    const { cell } = args;
    const { differences, totalWeight } = this.validateCell({
      ...args,
      cell: { ...cell, instanceSource: "" },
    });

    return {
      differences: [
        {
          differenceType: "code",
          expected: cell.templateSource,
          fix: `Add a ${cell.kind} cell matching the template's cell ${String(cell.index + 1)}.`,
          language: "python",
          message: `Missing ${cell.kind} cell ${String(cell.index + 1)}`,
          weight: totalWeight,
        },
        // The one finding stands for the rest, but not for a cell nobody weighed.
        ...differences.filter(
          ({ differenceType }) => differenceType === "unchecked",
        ),
      ],
      totalWeight,
    };
  }

  /** Validates one paired cell with the validator matching its kind. */
  private validateCell(args: {
    cell: PairedCells;
    document: PreparedValidationDocument;
    python: PythonInterpreter;
  }): DocumentValidationResult {
    const { cell } = args;

    if (cell.kind === "markdown") {
      const result = this.markdownService.validateDocument({
        ...args.document,
        instance: cell.instanceSource,
        renderedTemplate: cell.templateSource,
      });

      return {
        differences: this.attributeToCell({
          cell,
          differences: result.differences,
        }),
        totalWeight: result.totalWeight,
      };
    }

    if (cell.kind === "code") {
      const result = this.pythonBridgeService.validatePythonSource({
        filename: `${args.document.filename}#cell-${String(cell.index + 1)}.py`,
        instance: cell.instanceSource,
        python: args.python,
        template: cell.templateSource,
      });

      return {
        differences: this.attributeToCell({
          cell,
          differences: result.differences,
        }),
        totalWeight: result.totalWeight,
      };
    }

    return { differences: [], totalWeight: 0 };
  }

  // 🌎 Public Methods

  /** Reports every notebook difference: envelope, missing cells, cell contents. */
  public validateDocument(
    document: PreparedValidationDocument,
    python: PythonInterpreter,
  ): DocumentValidationResult {
    const templateNotebook = this.jupyterNotebookService.parseNotebook(
      document.renderedTemplate,
    );
    const instanceNotebook = this.jupyterNotebookService.parseNotebook(
      document.instance,
    );
    const { missingCells, pairedCells } = this.jupyterNotebookService.pairCells(
      {
        instanceNotebook,
        templateNotebook,
      },
    );
    const envelope = this.jsonComparisonService.compare({
      instanceValue: this.readEnvelope(document.instance),
      language: "json",
      templateValue: this.readEnvelope(document.renderedTemplate),
    });
    const missing = missingCells.map((cell) => {
      return this.reportMissingCell({ cell, document, python });
    });
    const paired = pairedCells.map((cell) => {
      return this.validateCell({ cell, document, python });
    });

    return this.combineFindings({ envelope, missing, paired });
  }
}
