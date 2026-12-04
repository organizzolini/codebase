import { Injectable } from "@nestjs/common";

import { refreshFacts } from "./facts.utilities";

import type { EntityManager } from "typeorm";

/**
 * Brings the stored filters and the facts measured over them up to date with the stored events.
 */
@Injectable()
export class FactsService {
  // 🏗 Dependency Injection

  constructor() {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  // 🌎 Public Methods

  /** Upserts the changed facts and deletes the gone, through `manager`. */
  public async refresh(manager: EntityManager): Promise<void> {
    await refreshFacts(manager);
  }
}
