import { Injectable } from "@nestjs/common";

/**
 * Holds no state: the module exists only to host the request helpers, which
 * conformetry's structure rule needs a module folder for; they are exported from `requests.utilities`.
 */
@Injectable()
export class RequestsService {
  // 🏗 Dependency Injection

  constructor() {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  // 🌎 Public Methods
}
