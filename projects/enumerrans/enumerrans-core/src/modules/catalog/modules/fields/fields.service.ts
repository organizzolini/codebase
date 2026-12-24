import { Injectable } from "@nestjs/common";

/**
 * Holds no state: the module exists only to host the field table, which
 * conformetry's structure rule needs a module folder for; it is exported from the `.constants` file.
 */
@Injectable()
export class FieldsService {
  // 🏗 Dependency Injection

  constructor() {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  // 🌎 Public Methods
}
