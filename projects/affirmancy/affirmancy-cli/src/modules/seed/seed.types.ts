// 🏷️ Types

import type { SeedingService } from "@codebase/affirmancy-db";
import type { Type } from "@nestjs/common";

/** One module's seeding, in the order the command runs it. */
export interface SeedStep {
  /** What the step loads, as the log names it. */
  readonly name: string;

  /** The seeding service `affirmancy-db` exports for the module. */
  readonly service: Type<SeedingService>;
}
