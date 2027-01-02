import { Injectable } from "@nestjs/common";

import { PostgresqlCredentialsService } from "../../../../../postgresql-utilities/modules/postgresql-credentials/postgresql-credentials.service";

import { POSTGRES_NORMALIZATION_ERRORS_SCHEMA } from "./postgresql-normalization-sources.constants";

import type {
  PostgresNormalizationSourcePlan,
  PostgresNormalizationSources,
} from "./postgresql-normalization-sources.types";

/**
 * Opens what a normalization report reads. However the run ends, it does not stay open.
 */
@Injectable()
export class PostgresqlNormalizationSourcesService {
  // 🏗 Dependency Injection

  constructor(private readonly credentials: PostgresqlCredentialsService) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /** The error again, without the password or anything a driver attached, such as a query's values. */
  private maskError(error: unknown, password: string): Error {
    const mask = (text: string): string =>
      this.credentials.maskPostgresCredentials(text, password);
    // A host with two addresses fails with an error for each, and no message.
    const { data } = POSTGRES_NORMALIZATION_ERRORS_SCHEMA.safeParse(error);
    const causes = data?.errors ?? [error];
    const masked = new Error(
      causes
        .map((cause) =>
          cause instanceof Error ? cause.message : String(cause),
        )
        .map((text) => mask(text))
        .join("; "),
    );
    if (error instanceof Error) {
      masked.name = error.name;
      masked.stack = mask(error.stack ?? "");
    }
    return masked;
  }

  // 🌎 Public Methods

  /**
   * Opens what the plan names for `read`, and closes it again.
   * @throws When a database cannot be opened or read, the password masked.
   */
  async read<Result>(
    { sourceUri }: PostgresNormalizationSourcePlan,
    read: (sources: PostgresNormalizationSources) => Promise<Result>,
  ): Promise<Result> {
    const connection = this.credentials.parsePostgresUri(
      sourceUri,
      "--source-uri",
    );
    const database = this.credentials.dataSource(connection);
    try {
      await database.initialize();

      return await read({ rows: database, schema: database });
    } catch (error) {
      throw this.maskError(error, connection.password);
    } finally {
      if (database.isInitialized) {
        await database.destroy();
      }
    }
  }
}
