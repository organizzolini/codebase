import { Injectable } from "@nestjs/common";

import {
  installAnalyticalIngest,
  uninstallAnalyticalIngest,
} from "./analytical-ingest.utilities";

import type { QueryRunner } from "typeorm";

/** The analytical ingest, for Nest callers. Migrations, without DI, call the functions. */
@Injectable()
export class AnalyticalIngestService {
  // 🏗 Dependency Injection

  constructor() {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  // 🌎 Public Methods

  /** Installs the ingest of `tables` into `<schema>_analytical`. */
  async install(
    queryRunner: QueryRunner,
    schema: string,
    tables: readonly string[],
  ): Promise<void> {
    await installAnalyticalIngest(queryRunner, schema, tables);
  }

  /** Removes the schema's ingest, keeping its analytical tables. */
  async uninstall(queryRunner: QueryRunner, schema: string): Promise<void> {
    await uninstallAnalyticalIngest(queryRunner, schema);
  }
}
