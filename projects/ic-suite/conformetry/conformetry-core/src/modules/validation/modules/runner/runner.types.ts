// 🏷️ Types

import type {
  ConformetryLanguageValidator,
  PythonInterpreter,
} from "../../../languages/languages.types";
import type { PreparedValidationDocument } from "../../../template-discovery/template-discovery.types";
import type { ValidationFileResult } from "@conformetry/interface";

/** Outcome of running one language validator over a document set. */
export interface LanguageValidatorResult {
  readonly checkedPaths: string[];
  readonly fileResults: ValidationFileResult[];
  readonly languageName: string;
  readonly ok: boolean;
  /**
   * Combined weight of every document this validator claimed, conforming ones
   * included — see `DocumentValidationResult.totalWeight`.
   */
  readonly totalWeight: number;
}

/** Arguments for running one language validator over a prepared document set. */
export interface RunLanguageValidatorArguments {
  readonly checkedPaths: string[];
  readonly documents: PreparedValidationDocument[];
  readonly python: PythonInterpreter;
  readonly validator: ConformetryLanguageValidator;
}
