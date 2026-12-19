import { Injectable } from "@nestjs/common";

import { slugify } from "./database-seeding.utilities";

/** Derives kebab-case slugs from seeded display names across the affirmancy tables. */
@Injectable()
export class DatabaseSeedingService {
  // 🏗 Dependency Injection

  constructor() {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  // 🌎 Public Methods

  /** Turns a name into its kebab-case slug: ASCII, lower case, hyphen separated. */
  public slugify(name: string): string {
    return slugify(name);
  }
}
