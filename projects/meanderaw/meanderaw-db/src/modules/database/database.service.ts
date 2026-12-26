import { Injectable } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { Repository } from "typeorm";

import { MEANDER_WRITE_LOCK_KEY } from "./database.constants";
import { Meander } from "./modules/meander/meander.entities";

import type { MeanderRecord } from "./modules/meander/meander.types";
import type { EntityManager } from "typeorm";

/**
 * Persists meanders to the Postgres database `MEANDERAW_POSTGRES_DATABASE` names,
 * the one seam between the rendering pipeline and TypeORM.
 */
@Injectable()
export class DatabaseService {
  // 🏗 Dependency Injection

  constructor(
    @InjectRepository(Meander)
    private readonly meanderRepository: Repository<Meander>,
  ) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /** A table path's parts, quoted, for raw SQL. */
  private quoted(tablePath = ""): string {
    return tablePath
      .split(".")
      .map((part) => `"${part}"`)
      .join(".");
  }

  // 🌎 Public Methods

  /** Truncates the meanders and their links in one statement. The catalog stays. */
  async clear(
    within: EntityManager = this.meanderRepository.manager,
  ): Promise<void> {
    const links = this.meanderRepository.metadata.manyToManyRelations.map(
      (relation) => this.quoted(relation.junctionEntityMetadata?.tablePath),
    );
    const meanders = this.quoted(this.meanderRepository.metadata.tablePath);

    await within.query(`TRUNCATE TABLE ${[...links, meanders].join(", ")}`);
  }

  /**
   * Runs `work` in a transaction holding the meander writers' lock, so a second
   * writer waits for the first rather than failing on its rows.
   */
  async inWriteTransaction<Result>(
    work: (manager: EntityManager) => Promise<Result>,
  ): Promise<Result> {
    return this.meanderRepository.manager.transaction(async (manager) => {
      // The lock lives and dies with the transaction, so it survives a pooler.
      await manager.query(
        `SELECT pg_advisory_xact_lock(${String(MEANDER_WRITE_LOCK_KEY)})`,
      );

      return work(manager);
    });
  }

  /**
   * Writes one meander's row, within a given manager's transaction. A Code
   * already held is refused. Its measured attributes are linked by the caller.
   */
  async save(
    record: MeanderRecord,
    within: EntityManager = this.meanderRepository.manager,
  ): Promise<Meander> {
    const { attributes: _measured, ...row } = record;

    return within.save(Meander, row);
  }
}
