import { Injectable } from "@nestjs/common";
import { QueryFailedError, QueryRunnerAlreadyReleasedError } from "typeorm";

import {
  LOST_CONNECTION_MESSAGE,
  REJECTED_DATA_CODE_CLASSES,
  SOCKET_ERROR_CODE,
} from "./ingestion-run.constants";

import type { LibrarySourceRange } from "../library/modules/library-sources/library-sources.types";

/**
 * Picks the items an ingestion run reads, and judges and describes its failures.
 */
@Injectable()
export class IngestionRunService {
  // 🏗 Dependency Injection

  constructor() {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /** Compares two positions by their bytes, as `COLLATE "C"` does. */
  private comparePositions(left: string, right: string): number {
    return Buffer.compare(Buffer.from(left), Buffer.from(right));
  }

  /** Whether the error gathers several, typed as unknowns rather than `any`. */
  private isAggregate(error: Error): error is Error & { errors: unknown[] } {
    return error instanceof AggregateError;
  }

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
   * Fails a run that stored none of what it tried.
   *
   * @param outcomes - Whether each fetched item was stored.
   * @throws When none of the items was stored.
   */
  public assertAnyStored(source: string, outcomes: boolean[]): void {
    if (outcomes.length > 0 && !outcomes.includes(true)) {
      throw new Error(
        `Nothing of ${source} was stored, of ${outcomes.length} tried`,
      );
    }
  }

  /**
   * An error's stack, or else message, then each cause's. Nothing else is read, as
   * other properties may hold pages, SQL parameters or credentials.
   */
  public describeError(error: unknown, seen = new Set<unknown>()): string {
    if (!(error instanceof Error)) return String(error);
    seen.add(error);
    const lines = [error.stack || error.message];
    // An aggregate, as of a host's addresses, holds its reasons in `errors`.
    const reasons = this.isAggregate(error) ? error.errors : [];
    const causes = [...reasons, error.cause];
    for (const cause of causes) {
      if (cause instanceof Error && !seen.has(cause)) {
        lines.push(`Caused by: ${this.describeError(cause, seen)}`);
      }
    }
    return lines.join("\n");
  }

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

  /** The items positioned from `start` to `end`, both included, in byte order. */
  public selectRange<T>(
    items: T[],
    toPosition: (item: T) => string,
    { end, start }: LibrarySourceRange,
  ): T[] {
    return items
      .filter((item) => {
        const position = toPosition(item);
        return (
          (start === undefined ||
            this.comparePositions(position, start) >= 0) &&
          (end === undefined || this.comparePositions(position, end) <= 0)
        );
      })
      .toSorted((left, right) =>
        this.comparePositions(toPosition(left), toPosition(right)),
      );
  }
}
