import { Injectable } from "@nestjs/common";

/**
 * Prepares scraped text for the database.
 */
@Injectable()
export class StoredTextService {
  // 🏗 Dependency Injection

  constructor() {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  // 🌎 Public Methods

  /** Drops NUL characters, which a Postgres `text` column cannot hold. */
  public stripNulCharacters(text: string): string {
    return text.replaceAll("\u0000", "");
  }
}
