import type * as Schema from './operations';

import { graphql, type GraphQLResponseResolver, type RequestHandlerOptions } from 'msw'
/** Internal type. DO NOT USE DIRECTLY. */
type Exact<T extends { [key: string]: unknown }> = { [K in keyof T]: T[K] };
/** Internal type. DO NOT USE DIRECTLY. */
export type Incremental<T> = T | { [P in keyof T]?: P extends ' $fragmentName' | '__typename' ? T[P] : never };
export type LexemeCardQueryVariables = Exact<{
  id: string;
}>;


export type LexemeCardQuery = { lexeme: { id: string, etymology: string | null, lemma: string, partOfSpeech: string, inflection:
      | { declension: string, degree: string }
      | { adverbType: string, degree: string }
      | { declension: string, gender: string }
      | { case: string }
      | { conjugation: string, other: string | null }
      | Record<PropertyKey, never>
     | null, principalParts: { edges: Array<{ node: { text: Array<string> } }> }, pronunciations: { edges: Array<{ node: { phonetic: string | null, variant: string } }> } | null, translations: { edges: Array<{ node: { data: string } }> } | null, wordForms: { edges: Array<{ node: { id: string, word: string, form:
            | { __typename: 'AdjectivalForm', case: string, gender: string, number: string }
            | { __typename: 'AdverbForm', degree: string }
            | { __typename: 'FiniteVerbForm', mood: string, number: string, person: string, tense: string, voice: string }
            | { __typename: 'GerundForm', case: string }
            | { __typename: 'InfinitiveForm', tense: string, voice: string }
            | { __typename: 'NominalForm', case: string, number: string }
            | { __typename: 'ParticipleForm', tense: string, voice: string }
            | { __typename: 'SupineForm', case: string }
           } }> } } | null };

export type LibraryChildrenQueryVariables = Exact<{
  parentTextId: string;
  search?: string | null | undefined;
  page?: number | null | undefined;
  pageSize?: number | null | undefined;
}>;


export type LibraryChildrenQuery = { libraryChildren: { totalCount: number, pageCount: number, texts: Array<{ childCount: number, matches: Array<{ field: string, start: number, end: number }>, text: { id: string, slug: string, title: string, type: string, collection: Schema.TextCollection | null, edition: string | null, editors: string | null, findSpot: string | null, inscriptionType: string | null, material: string | null, province: string | null, lineCount: number | null, wordCount: number | null } }> } };

export type LibraryFacetsQueryVariables = Exact<{ [key: string]: never; }>;


export type LibraryFacetsQuery = { libraryFacets: { provinces: Array<{ value: string, count: number }>, inscriptionTypes: Array<{ value: string, count: number }>, materials: Array<{ value: string, count: number }> } };

export type LibraryWorksQueryVariables = Exact<{
  authorId: string;
  search?: string | null | undefined;
  filters?: Schema.LibraryFilters | null | undefined;
  sort?: Array<Schema.LibrarySort> | Schema.LibrarySort | null | undefined;
  page?: number | null | undefined;
  pageSize?: number | null | undefined;
}>;


export type LibraryWorksQuery = { libraryWorks: { totalCount: number, pageCount: number, texts: Array<{ childCount: number, matches: Array<{ field: string, start: number, end: number }>, text: { id: string, slug: string, title: string, type: string, collection: Schema.TextCollection | null, edition: string | null, editors: string | null, findSpot: string | null, inscriptionType: string | null, material: string | null, province: string | null, lineCount: number | null, wordCount: number | null } }> } };

export type LibraryTextRowFragment = { childCount: number, matches: Array<{ field: string, start: number, end: number }>, text: { id: string, slug: string, title: string, type: string, collection: Schema.TextCollection | null, edition: string | null, editors: string | null, findSpot: string | null, inscriptionType: string | null, material: string | null, province: string | null, lineCount: number | null, wordCount: number | null } };

export type LibraryQueryVariables = Exact<{
  search?: string | null | undefined;
  filters?: Schema.LibraryFilters | null | undefined;
  sort?: Array<Schema.LibrarySort> | Schema.LibrarySort | null | undefined;
  group?: Array<Schema.LibraryGroupField> | Schema.LibraryGroupField | null | undefined;
  page?: number | null | undefined;
  pageSize?: number | null | undefined;
}>;


export type LibraryQuery = { library: { totalCount: number, pageCount: number, authors: Array<{ workCount: number, author: { id: string, slug: string, name: string, fullName: string | null, era: Schema.AuthorEra | null, startYear: number | null, endYear: number | null }, matches: Array<{ field: string, start: number, end: number }>, works: Array<{ childCount: number, matches: Array<{ field: string, start: number, end: number }>, text: { id: string, slug: string, title: string, type: string, collection: Schema.TextCollection | null, edition: string | null, editors: string | null, findSpot: string | null, inscriptionType: string | null, material: string | null, province: string | null, lineCount: number | null, wordCount: number | null } }> }> } };

export type SearchEnglishQueryVariables = Exact<{
  query: string;
  first: number;
}>;


export type SearchEnglishQuery = { searchEnglish: { edges: Array<{ node: { distance: number | null, enclitic: string | null, identifiers: Array<string>, score: number, source: Schema.SearchMatchSource, lexeme: { id: string, etymology: string | null, lemma: string, partOfSpeech: string, inflection:
            | { declension: string, degree: string }
            | { adverbType: string, degree: string }
            | { declension: string, gender: string }
            | { case: string }
            | { conjugation: string, other: string | null }
            | Record<PropertyKey, never>
           | null, principalParts: { edges: Array<{ node: { text: Array<string> } }> }, pronunciations: { edges: Array<{ node: { phonetic: string | null, variant: string } }> } | null, translations: { edges: Array<{ node: { data: string } }> } | null, wordForms: { edges: Array<{ node: { id: string, word: string, form:
                  | { __typename: 'AdjectivalForm', case: string, gender: string, number: string }
                  | { __typename: 'AdverbForm', degree: string }
                  | { __typename: 'FiniteVerbForm', mood: string, number: string, person: string, tense: string, voice: string }
                  | { __typename: 'GerundForm', case: string }
                  | { __typename: 'InfinitiveForm', tense: string, voice: string }
                  | { __typename: 'NominalForm', case: string, number: string }
                  | { __typename: 'ParticipleForm', tense: string, voice: string }
                  | { __typename: 'SupineForm', case: string }
                 } }> } } } }> } };

export type SearchLatinQueryVariables = Exact<{
  query: string;
  first: number;
}>;


export type SearchLatinQuery = { searchLatin: { edges: Array<{ node: { distance: number | null, enclitic: string | null, identifiers: Array<string>, score: number, source: Schema.SearchMatchSource, lexeme: { id: string, etymology: string | null, lemma: string, partOfSpeech: string, inflection:
            | { declension: string, degree: string }
            | { adverbType: string, degree: string }
            | { declension: string, gender: string }
            | { case: string }
            | { conjugation: string, other: string | null }
            | Record<PropertyKey, never>
           | null, principalParts: { edges: Array<{ node: { text: Array<string> } }> }, pronunciations: { edges: Array<{ node: { phonetic: string | null, variant: string } }> } | null, translations: { edges: Array<{ node: { data: string } }> } | null, wordForms: { edges: Array<{ node: { id: string, word: string, form:
                  | { __typename: 'AdjectivalForm', case: string, gender: string, number: string }
                  | { __typename: 'AdverbForm', degree: string }
                  | { __typename: 'FiniteVerbForm', mood: string, number: string, person: string, tense: string, voice: string }
                  | { __typename: 'GerundForm', case: string }
                  | { __typename: 'InfinitiveForm', tense: string, voice: string }
                  | { __typename: 'NominalForm', case: string, number: string }
                  | { __typename: 'ParticipleForm', tense: string, voice: string }
                  | { __typename: 'SupineForm', case: string }
                 } }> } } } }> } };

export type TextReaderQueryVariables = Exact<{
  slug: string;
  first: number;
  after?: string | null | undefined;
}>;


export type TextReaderQuery = { text: { id: string, slug: string, title: string, type: string, collection: Schema.TextCollection | null, edition: string | null, editors: string | null, endYear: number | null, findSpot: string | null, inscriptionType: string | null, lineCount: number | null, material: string | null, printYear: number | null, province: string | null, publisher: string | null, startYear: number | null, wordCount: number | null, author: { endYear: number | null, era: Schema.AuthorEra | null, name: string, slug: string, startYear: number | null }, nextText: { slug: string, title: string } | null, parentText: { slug: string, title: string } | null, previousText: { slug: string, title: string } | null, lines: { edges: Array<{ node: { id: string, index: number, label: string, tokens: { edges: Array<{ node: { id: string, index: number, data: string, isPunctuation: boolean } }> } } }>, pageInfo: { endCursor: string | null, hasNextPage: boolean } } } | null };

export type WordCandidatesQueryVariables = Exact<{
  tokenId: string;
}>;


export type WordCandidatesQuery = { wordCandidates: Array<{ definition: string | null, description: string, lemma: string, lexemeId: string, partOfSpeech: string, translations: Array<string> }> };


/**
 * @param resolver A function that accepts [resolver arguments](https://mswjs.io/docs/api/graphql#resolver-argument) and must always return the instruction on what to do with the intercepted request. ([see more](https://mswjs.io/docs/concepts/response-resolver#resolver-instructions))
 * @param options Options object to customize the behavior of the mock. ([see more](https://mswjs.io/docs/api/graphql#handler-options))
 * @see https://mswjs.io/docs/basics/response-resolver
 * @example
 * mockLexemeCardQuery(
 *   ({ query, variables }) => {
 *     const { id } = variables;
 *     return HttpResponse.json({
 *       data: { lexeme }
 *     })
 *   },
 *   requestOptions
 * )
 */
export const mockLexemeCardQuery = (resolver: GraphQLResponseResolver<LexemeCardQuery, LexemeCardQueryVariables>, options?: RequestHandlerOptions) =>
  graphql.query<LexemeCardQuery, LexemeCardQueryVariables>(
    'LexemeCard',
    resolver,
    options
  )

/**
 * @param resolver A function that accepts [resolver arguments](https://mswjs.io/docs/api/graphql#resolver-argument) and must always return the instruction on what to do with the intercepted request. ([see more](https://mswjs.io/docs/concepts/response-resolver#resolver-instructions))
 * @param options Options object to customize the behavior of the mock. ([see more](https://mswjs.io/docs/api/graphql#handler-options))
 * @see https://mswjs.io/docs/basics/response-resolver
 * @example
 * mockLibraryChildrenQuery(
 *   ({ query, variables }) => {
 *     const { parentTextId, search, page, pageSize } = variables;
 *     return HttpResponse.json({
 *       data: { libraryChildren }
 *     })
 *   },
 *   requestOptions
 * )
 */
export const mockLibraryChildrenQuery = (resolver: GraphQLResponseResolver<LibraryChildrenQuery, LibraryChildrenQueryVariables>, options?: RequestHandlerOptions) =>
  graphql.query<LibraryChildrenQuery, LibraryChildrenQueryVariables>(
    'LibraryChildren',
    resolver,
    options
  )

/**
 * @param resolver A function that accepts [resolver arguments](https://mswjs.io/docs/api/graphql#resolver-argument) and must always return the instruction on what to do with the intercepted request. ([see more](https://mswjs.io/docs/concepts/response-resolver#resolver-instructions))
 * @param options Options object to customize the behavior of the mock. ([see more](https://mswjs.io/docs/api/graphql#handler-options))
 * @see https://mswjs.io/docs/basics/response-resolver
 * @example
 * mockLibraryFacetsQuery(
 *   ({ query, variables }) => {
 *     return HttpResponse.json({
 *       data: { libraryFacets }
 *     })
 *   },
 *   requestOptions
 * )
 */
export const mockLibraryFacetsQuery = (resolver: GraphQLResponseResolver<LibraryFacetsQuery, LibraryFacetsQueryVariables>, options?: RequestHandlerOptions) =>
  graphql.query<LibraryFacetsQuery, LibraryFacetsQueryVariables>(
    'LibraryFacets',
    resolver,
    options
  )

/**
 * @param resolver A function that accepts [resolver arguments](https://mswjs.io/docs/api/graphql#resolver-argument) and must always return the instruction on what to do with the intercepted request. ([see more](https://mswjs.io/docs/concepts/response-resolver#resolver-instructions))
 * @param options Options object to customize the behavior of the mock. ([see more](https://mswjs.io/docs/api/graphql#handler-options))
 * @see https://mswjs.io/docs/basics/response-resolver
 * @example
 * mockLibraryWorksQuery(
 *   ({ query, variables }) => {
 *     const { authorId, search, filters, sort, page, pageSize } = variables;
 *     return HttpResponse.json({
 *       data: { libraryWorks }
 *     })
 *   },
 *   requestOptions
 * )
 */
export const mockLibraryWorksQuery = (resolver: GraphQLResponseResolver<LibraryWorksQuery, LibraryWorksQueryVariables>, options?: RequestHandlerOptions) =>
  graphql.query<LibraryWorksQuery, LibraryWorksQueryVariables>(
    'LibraryWorks',
    resolver,
    options
  )

/**
 * @param resolver A function that accepts [resolver arguments](https://mswjs.io/docs/api/graphql#resolver-argument) and must always return the instruction on what to do with the intercepted request. ([see more](https://mswjs.io/docs/concepts/response-resolver#resolver-instructions))
 * @param options Options object to customize the behavior of the mock. ([see more](https://mswjs.io/docs/api/graphql#handler-options))
 * @see https://mswjs.io/docs/basics/response-resolver
 * @example
 * mockLibraryQuery(
 *   ({ query, variables }) => {
 *     const { search, filters, sort, group, page, pageSize } = variables;
 *     return HttpResponse.json({
 *       data: { library }
 *     })
 *   },
 *   requestOptions
 * )
 */
export const mockLibraryQuery = (resolver: GraphQLResponseResolver<LibraryQuery, LibraryQueryVariables>, options?: RequestHandlerOptions) =>
  graphql.query<LibraryQuery, LibraryQueryVariables>(
    'Library',
    resolver,
    options
  )

/**
 * @param resolver A function that accepts [resolver arguments](https://mswjs.io/docs/api/graphql#resolver-argument) and must always return the instruction on what to do with the intercepted request. ([see more](https://mswjs.io/docs/concepts/response-resolver#resolver-instructions))
 * @param options Options object to customize the behavior of the mock. ([see more](https://mswjs.io/docs/api/graphql#handler-options))
 * @see https://mswjs.io/docs/basics/response-resolver
 * @example
 * mockSearchEnglishQuery(
 *   ({ query, variables }) => {
 *     const { query, first } = variables;
 *     return HttpResponse.json({
 *       data: { searchEnglish }
 *     })
 *   },
 *   requestOptions
 * )
 */
export const mockSearchEnglishQuery = (resolver: GraphQLResponseResolver<SearchEnglishQuery, SearchEnglishQueryVariables>, options?: RequestHandlerOptions) =>
  graphql.query<SearchEnglishQuery, SearchEnglishQueryVariables>(
    'SearchEnglish',
    resolver,
    options
  )

/**
 * @param resolver A function that accepts [resolver arguments](https://mswjs.io/docs/api/graphql#resolver-argument) and must always return the instruction on what to do with the intercepted request. ([see more](https://mswjs.io/docs/concepts/response-resolver#resolver-instructions))
 * @param options Options object to customize the behavior of the mock. ([see more](https://mswjs.io/docs/api/graphql#handler-options))
 * @see https://mswjs.io/docs/basics/response-resolver
 * @example
 * mockSearchLatinQuery(
 *   ({ query, variables }) => {
 *     const { query, first } = variables;
 *     return HttpResponse.json({
 *       data: { searchLatin }
 *     })
 *   },
 *   requestOptions
 * )
 */
export const mockSearchLatinQuery = (resolver: GraphQLResponseResolver<SearchLatinQuery, SearchLatinQueryVariables>, options?: RequestHandlerOptions) =>
  graphql.query<SearchLatinQuery, SearchLatinQueryVariables>(
    'SearchLatin',
    resolver,
    options
  )

/**
 * @param resolver A function that accepts [resolver arguments](https://mswjs.io/docs/api/graphql#resolver-argument) and must always return the instruction on what to do with the intercepted request. ([see more](https://mswjs.io/docs/concepts/response-resolver#resolver-instructions))
 * @param options Options object to customize the behavior of the mock. ([see more](https://mswjs.io/docs/api/graphql#handler-options))
 * @see https://mswjs.io/docs/basics/response-resolver
 * @example
 * mockTextReaderQuery(
 *   ({ query, variables }) => {
 *     const { slug, first, after } = variables;
 *     return HttpResponse.json({
 *       data: { text }
 *     })
 *   },
 *   requestOptions
 * )
 */
export const mockTextReaderQuery = (resolver: GraphQLResponseResolver<TextReaderQuery, TextReaderQueryVariables>, options?: RequestHandlerOptions) =>
  graphql.query<TextReaderQuery, TextReaderQueryVariables>(
    'TextReader',
    resolver,
    options
  )

/**
 * @param resolver A function that accepts [resolver arguments](https://mswjs.io/docs/api/graphql#resolver-argument) and must always return the instruction on what to do with the intercepted request. ([see more](https://mswjs.io/docs/concepts/response-resolver#resolver-instructions))
 * @param options Options object to customize the behavior of the mock. ([see more](https://mswjs.io/docs/api/graphql#handler-options))
 * @see https://mswjs.io/docs/basics/response-resolver
 * @example
 * mockWordCandidatesQuery(
 *   ({ query, variables }) => {
 *     const { tokenId } = variables;
 *     return HttpResponse.json({
 *       data: { wordCandidates }
 *     })
 *   },
 *   requestOptions
 * )
 */
export const mockWordCandidatesQuery = (resolver: GraphQLResponseResolver<WordCandidatesQuery, WordCandidatesQueryVariables>, options?: RequestHandlerOptions) =>
  graphql.query<WordCandidatesQuery, WordCandidatesQueryVariables>(
    'WordCandidates',
    resolver,
    options
  )
