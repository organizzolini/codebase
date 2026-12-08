// 🏷️ Types

/** Plain data shape of a GraphQL class, recursively mapped so literals need no constructor. */
export type GraphQLData<Type> = Type extends
  | ((...parameters: never[]) => unknown)
  | Date
  | ReadonlySet<unknown>
  | RegExp
  ? Type
  : Type extends (infer Element)[]
    ? GraphQLData<Element>[]
    : Type extends readonly (infer Element)[]
      ? readonly GraphQLData<Element>[]
      : Type extends object
        ? { [Key in keyof Type]: GraphQLData<Type[Key]> }
        : Type;
