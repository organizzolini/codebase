import { Injectable } from "@nestjs/common";
import { GraphQLError } from "graphql";

/**
 * Builds the errors a dictionary query is refused with.
 */
@Injectable()
export class DictionaryErrorsService {
  // 🏗 Dependency Injection

  constructor() {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  // 🌎 Public Methods

  /** An error that blames the query. */
  public badInput(message: string): GraphQLError {
    return new GraphQLError(message, {
      extensions: { code: "BAD_USER_INPUT" },
    });
  }

  /** A NOT_FOUND error naming what nothing is called. */
  public notFound(kind: string, name: string): GraphQLError {
    return new GraphQLError(`No ${kind} is named ${name}.`, {
      extensions: { code: "NOT_FOUND" },
    });
  }
}
