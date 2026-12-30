import { Injectable } from "@nestjs/common";

import type { CorsOptions } from "@nestjs/common/interfaces/external/cors-options.interface";

/**
 * Works out the CORS options the browser's preflight is answered with.
 */
@Injectable()
export class ApiBootstrapService {
  // 🏗 Dependency Injection

  constructor() {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  // 🌎 Public Methods

  /**
   * CORS options for the allowed origins: `*` allows all, an empty list
   * none. `maxAge` is a preflight's lifetime in seconds.
   */
  public getCorsOptions(
    origins: string[],
    options: Pick<CorsOptions, "maxAge"> = {},
  ): CorsOptions {
    return { ...options, origin: origins.includes("*") ? "*" : origins };
  }
}
