import { Inject } from "@nestjs/common";
import { Query, Resolver } from "@nestjs/graphql";

import { Attributes } from "@codebase/interface/attributes";

import { LibraryAttributesService } from "./library-attributes.service";

import type { GraphQLData } from "@codebase/interface";

/**
 * Serves the library's attributes query.
 */
@Resolver()
export class LibraryAttributesResolver {
  // 🏗 Dependency Injection

  constructor(
    @Inject(LibraryAttributesService)
    private readonly libraryAttributesService: LibraryAttributesService,
  ) {}

  // 🔎 Queries

  /** Everything a library query can name. */
  @Query(() => Attributes, {
    description:
      "Every root, attribute and value a library query can name, its limits, and the metrics of a heading.",
    name: "libraryAttributes",
  })
  public async libraryAttributes(): Promise<GraphQLData<Attributes>> {
    return this.libraryAttributesService.findAll();
  }

  // 🖋️ Mutations

  // 🔗 Relations
}
