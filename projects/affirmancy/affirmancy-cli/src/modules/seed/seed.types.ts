// 🏷️ Types

import type { Type } from "@nestjs/common";
import type { EntityManager } from "typeorm";

/** A seeding service of the database package: it loads its rows through the caller's transaction. */
export interface SeedingService {
  /** Loads the module's rows through `entityManager`, adding and updating but never deleting. */
  seed(entityManager: EntityManager): Promise<void>;
}

/** One module's seeding, in the order the command runs it. */
export interface SeedStep {
  /** What the step loads, as the log names it. */
  readonly name: string;

  /** The seeding service `affirmancy-db` exports for the module. */
  readonly service: Type<SeedingService>;
}
