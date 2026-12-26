import { Injectable } from "@nestjs/common";
import { QueryFailedError, QueryRunnerAlreadyReleasedError } from "typeorm";

import {
  LOST_CONNECTION_MESSAGE,
  REJECTED_DATA_CODE_CLASSES,
  SOCKET_ERROR_CODE,
} from "./ingestion-run.constants";

/**
 * Judges what a failure means for an ingestion run.
 */
@Injectable()
export class IngestionRunService {
  // 🏗 Dependency Injection

  constructor() {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /** Whether a query failed, typing its driver error as other than `any`. */
  private isQueryFailure(error: unknown): error is QueryFailedError {
    return error instanceof QueryFailedError;
  }

  /** An error's text property, or `""` when it has none. */
  private readProperty(error: Error, name: "code" | "severity"): string {
    const value: unknown = Reflect.get(error, name);
    return typeof value === "string" ? value : "";
  }

  // 🌎 Public Methods

  /**
   * Whether the database failed, not the item: a run must stop, as its later
   * items would fail too or leave a gap behind them.
   */
  public isDatabaseFailure(error: unknown): boolean {
    if (this.isQueryFailure(error)) {
      const cause: unknown = error.driverError;
      const code =
        cause instanceof Error ? this.readProperty(cause, "code") : "";
      return !REJECTED_DATA_CODE_CLASSES.has(code.slice(0, 2));
    }
    // What a transaction's next query meets once its connection is gone.
    if (error instanceof QueryRunnerAlreadyReleasedError) return true;
    if (!(error instanceof Error)) return false;
    // Raised while connecting, so no query wraps it.
    return (
      SOCKET_ERROR_CODE.test(this.readProperty(error, "code")) ||
      this.readProperty(error, "severity") !== "" ||
      LOST_CONNECTION_MESSAGE.test(error.message)
    );
  }
}
