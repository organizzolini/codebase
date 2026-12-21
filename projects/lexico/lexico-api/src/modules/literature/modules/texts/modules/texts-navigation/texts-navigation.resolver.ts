import { Inject } from "@nestjs/common";
import { Parent, ResolveField, Resolver } from "@nestjs/graphql";

import { TextType } from "../text-queries/text-queries.entities";

import { TextsNavigationService } from "./texts-navigation.service";

/** Resolves ancestor and sibling navigation fields on `Text`. */
@Resolver(() => TextType)
export class TextsNavigationResolver {
  // 🏗 Dependency Injection

  public constructor(
    @Inject(TextsNavigationService)
    private readonly textsNavigationService: TextsNavigationService,
  ) {}

  // 🔎 Queries

  // 🖋️ Mutations

  // 🔗 Relations

  /** Resolves a text's ancestors, root first: empty for a top-level text. */
  @ResolveField(() => [TextType], { name: "ancestors" })
  public async ancestors(@Parent() text: TextType): Promise<TextType[]> {
    return this.textsNavigationService.findAncestors(text.id);
  }

  /**
   * Resolves a text's next sibling under the same parent, null at the last
   * sibling and for a top-level text.
   */
  @ResolveField(() => TextType, { name: "nextText", nullable: true })
  public async nextText(@Parent() text: TextType): Promise<null | TextType> {
    return this.textsNavigationService.findNextText(text.id);
  }

  /**
   * Resolves a text's previous sibling under the same parent, null at the first
   * sibling and for a top-level text.
   */
  @ResolveField(() => TextType, { name: "previousText", nullable: true })
  public async previousText(
    @Parent() text: TextType,
  ): Promise<null | TextType> {
    return this.textsNavigationService.findPreviousText(text.id);
  }
}
