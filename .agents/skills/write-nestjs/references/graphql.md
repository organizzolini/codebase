# GraphQL Modules

`nx g conformetry:nestjs-graphql-module --name=<domain>` generates a resolver, a service, a dataloader, entities, and argument types beside the files in [SKILL.md](../SKILL.md). Register the module in the API's root module after `GraphQLModule.forRoot(...)`, then fill in the generated files.

## Resolver

Section comments keep a resolver scannable. Inject the loaders and the service; keep queries thin and put the logic in the service:

```ts
@Resolver(() => Lexeme)
export class LexemeResolver {
  // 🏗 Dependency Injection
  constructor(
    private readonly lexemeLoader: LexemeLoader,
    private readonly lexemeService: LexemeService,
  ) {}

  // 🔎 Queries
  @Query(() => LexemeConnection)
  async lexemes(@Args() args: FindLexemesArgs): Promise<LexemeConnection> {
    return this.lexemeService.findAll(args);
  }

  // 🖋️ Mutations
  // 🔗 Relations
}
```

## One Batch per Relation (DataLoader)

Resolve every relation field through a dataloader, so a list of 100 parents makes one query for their children instead of 100:

```ts
@ResolveField(() => Author)
async author(@Parent() lexeme: Lexeme): Promise<Author | null> {
  return this.authorLoader.byId.load(lexeme.authorId);
}
```

Loading a related entity inside a field resolver without batching is the N+1 problem, and a review will flag it.

## Lists Are Connections or Numbered Pages

A list query returns one of two shapes from `@codebase/interface`. An infinite list returns a Relay connection: `Paginated` and `createEdgeType` build the node's connection and edge types, and `createConnection`, `createEdge`, and `mapConnection` build and map the page, with opaque cursors (`toCursor`, `fromCursor`). A table with page numbers and a total returns a numbered page: `Numbered` builds the node's `<Name>Page` type, and the API's input extends the abstract `NumberedPageInput`; `totalCount` counts the rows of the whole list, and `pageInfo.count` the pages. The [README](../../../../projects/common/interface/README.md#graphql-server) lists every export, and `@codebase/interface/testing` has the oracle for checking a SQL-backed page.

## When the Schema Will Not Generate

Check that every type carries `@ObjectType()` and its fields `@Field()`. The APIs set `playground: false`; explore a schema through an introspection query or the committed `src/schema.gql` (`nx run <api>:graphql-schema:write` regenerates it).

## Schema Changes Ship in Two Steps

A browser calls the API directly, so a web bundle already open in a tab keeps sending the old fields after a deploy. Change a schema a browser calls in two pull requests:

- **Expand**, together with the client's move to the new fields: add the new field or input beside the old one, and give each old field a `deprecationReason` naming its replacement, such as `"Read nodes."`. Make a replaced input field nullable, and have the server read the new one and fall back to the old.
- **Contract**, once the release that deploys the moved client is live: remove the old fields and the fallback.

An application with no entry in `infrastructure/helm/argocd` is not deployed, so no open page needs the wait, and both steps can land together.

One release deploys both projects with no order between them, so a new web can meet the old API. The API waits for its migrations and the web does not, so a release whose migration rewrites a large table leaves the page broken for as long as the migration runs. Ship the API's half of the expand step, migration included, in an earlier release.

**A new meaning breaks the old API as a new field does.** When the new web sends an operator or value the released API refuses, that page fails until the API is up, and no schema comparison shows it. Ship the API's half first, or tell the user before merging.

## Bound What a Client Can Ask For

Cap every list argument and depth a client sends, and answer `BadRequestException` beyond the cap: the API is public, and a link or an "expand all" grows without limit. Cap the same list where the client writes it into a URL, or a reload fails with 414 or 431.
