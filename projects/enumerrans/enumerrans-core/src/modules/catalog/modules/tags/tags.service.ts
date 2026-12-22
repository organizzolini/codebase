import { Injectable } from "@nestjs/common";

/**
 * Holds no state: the module exists only to host the tag and OEIS tables, which
 * conformetry's structure rule needs a module folder for; they are exported from the `.constants` files.
 */
@Injectable()
export class TagsService {
  // 🏗 Dependency Injection

  constructor() {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  // 🌎 Public Methods
}
