import { Injectable } from "@nestjs/common";

import { createGraphqlCodegenConfig } from "./graphql-client.utilities";

import type { GraphqlCodegenOptions } from "./graphql-client.types";
import type { CodegenConfig } from "@graphql-codegen/cli";

/**
 * Injectable access to the shared code generator configuration, for a Nest
 * provider that builds one.
 */
@Injectable()
export class GraphqlClientService {
  // 🏗 Dependency Injection

  constructor() {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  // 🌎 Public Methods

  /** Builds the code generator configuration for an API's schema. */
  public createCodegenConfig(
    options: Readonly<GraphqlCodegenOptions>,
  ): CodegenConfig {
    return createGraphqlCodegenConfig(options);
  }
}
