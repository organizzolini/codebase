import { Injectable } from "@nestjs/common";

/**
 * Holds no state: the module exists only to host the attribute tables, which
 * conformetry's structure rule needs a module folder for; they are exported from the `.constants` file.
 */
@Injectable()
export class AttributesService {
  // 🏗 Dependency Injection

  constructor() {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  // 🌎 Public Methods
}
