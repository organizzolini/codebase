import type { EntityManager } from "typeorm";

// 🏷️ Types

/** A module's seeding service: it loads its rows through the caller's transaction. */
export interface SeedingService {
  /** Loads the module's rows through `entityManager`, adding and updating but never deleting. */
  seed(entityManager: EntityManager): Promise<void>;
}
