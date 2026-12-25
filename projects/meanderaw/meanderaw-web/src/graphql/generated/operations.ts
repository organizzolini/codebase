import type { TypedDocumentNode as DocumentNode } from '@graphql-typed-document-node/core';
/** Internal type. DO NOT USE DIRECTLY. */
type Exact<T extends { [key: string]: unknown }> = { [K in keyof T]: T[K] };
/** Internal type. DO NOT USE DIRECTLY. */
export type Incremental<T> = T | { [P in keyof T]?: P extends ' $fragmentName' | '__typename' ? T[P] : never };
/** How a filter condition compares its field with its values. */
export type ConditionOperator =
  | 'BETWEEN'
  | 'CONTAINS'
  | 'IS'
  | 'MATCHES'
  | 'MEANS'
  | 'SIMILAR_TO'
  | 'STARTS_WITH';

export type FilterConditionInput = {
  /** The field's slug. */
  field: string;
  /** How to compare. */
  operator: ConditionOperator;
  /** Each at most 256 characters. BETWEEN takes an inclusive start, exclusive end, either empty when open. IS matches exact text or option slug. */
  values: Array<string>;
};

export type FilterNodeInput = {
  /** Every child must hold. */
  and?: Array<FilterNodeInput> | null | undefined;
  /** A comparison of a field. */
  condition?: FilterConditionInput | null | undefined;
  /** The child must not hold. */
  not?: FilterNodeInput | null | undefined;
  /** At least one child must hold. */
  or?: Array<FilterNodeInput> | null | undefined;
};

export type FilteringInput = {
  /** The root of the tree, at most 8 deep and 64 nodes, each condition value one more (a BETWEEN's none). */
  root: FilterNodeInput;
};

export type GroupingInput = {
  /** Filter slugs to keep as headings, as group/filter; a level naming none keeps all. */
  filters?: Array<string> | null | undefined;
  /** Group slugs, outermost first; at most 8. */
  levels: Array<string>;
};

/** How a filter group joins the rules and groups in it. */
export type MeanderFilterCombinator =
  | 'AND'
  | 'OR';

/** Rules and nested groups under one combinator. */
export type MeanderFilterGroupInput = {
  /** How the rules and groups are joined. */
  combinator: MeanderFilterCombinator;
  /** The groups nested in this one. */
  groups?: Array<MeanderFilterGroupInput> | null | undefined;
  /** The rules of this group. */
  rules?: Array<MeanderFilterRuleInput> | null | undefined;
};

/** How a rule compares; a missing value reads as 0 or false. */
export type MeanderFilterOperator =
  | 'BETWEEN'
  | 'EQ'
  | 'GT'
  | 'GTE'
  | 'IS'
  | 'IS_NOT'
  | 'LT'
  | 'LTE'
  | 'NE';

/** A field, an operator and the value it compares. */
export type MeanderFilterRuleInput = {
  /** A shape field (rows, columns, lattice, repeats, isHardcoded) or a characteristic key. */
  field: string;
  /** What is and is_not compare with, for a boolean field. */
  flag?: boolean | null | undefined;
  /** The number a comparison uses, or the two ends of a between, low first. */
  numbers?: Array<number> | null | undefined;
  /** How to compare. */
  operator: MeanderFilterOperator;
  /** What eq and ne compare with, for the lattice. */
  text?: string | null | undefined;
};

/** One level to group meanders by. */
export type MeanderGroupLevelInput = {
  /** rows, columns, rowsColumns, lattice, isHardcoded or a characteristic key. */
  field: string;
};

/** A field to sort by and a direction. */
export type MeanderSortInput = {
  /** Which way to sort. */
  direction?: SortDirection;
  /** A shape field or a characteristic key. */
  field: string;
};

export type PaginationInput = {
  /** The page's place, from 1. */
  page: number;
  /** Rows per page, from 1 to 100. */
  size: number;
};

export type QueryInput = {
  filtering?: FilteringInput | null | undefined;
  grouping?: GroupingInput | null | undefined;
  pagination: PaginationInput;
  /** Filter slugs of the opened heading, from the top down; at most 8, and no more than the grouping levels. */
  path?: Array<string> | null | undefined;
  selecting?: SelectingInput | null | undefined;
  sorting?: SortingInput | null | undefined;
  viewing?: ViewingInput | null | undefined;
};

/** A strip of the query bar that offers an attribute. */
export type QueryStrip =
  | 'FILTER'
  | 'GROUP'
  | 'SELECT'
  | 'SORT';

export type SelectingInput = {
  /** Attribute slugs to return; at most 128. */
  attributes: Array<string>;
};

/** The direction a sort runs. */
export type SortDirection =
  | 'ASC'
  | 'DESC';

export type SortLevelInput = {
  /** The slug to order by. */
  field: string;
  /** Which way to order. */
  order: SortOrder;
};

/** Which way a sort level orders. */
export type SortOrder =
  | 'ASCENDING'
  | 'DESCENDING';

export type SortingInput = {
  /** Sort levels, most significant first; at most 8. */
  levels: Array<SortLevelInput>;
};

export type ViewingInput = {
  /** The view's slug. */
  view: string;
};

export type AttributesQueryVariables = Exact<{ [key: string]: never; }>;


export type AttributesQuery = { attributes: { attributes: Array<{ count: number | null, isDisabled: boolean, isFilterRequired: boolean, isGroupDefault: boolean, isSelectedDefault: boolean, isSortedDefault: boolean, link: string | null, name: string, note: string, parent: string | null, section: string | null, slug: string, strips: Array<QueryStrip>, value: number | null }>, limits: { filterNodes: number, groupingFilters: number } } };

export type CharacteristicsQueryVariables = Exact<{ [key: string]: never; }>;


export type CharacteristicsQuery = { characteristics: Array<{ category: string, description: string, isPattern: boolean, key: string, meanderCount: number, name: string, valueType: string, valueCounts: Array<{ meanderCount: number, value: number }> }> };

export type LevelQueryVariables = Exact<{
  query: QueryInput;
}>;


export type LevelQuery = { meanders: { groups: { headings: Array<{ count: number, filter: string, name: string, metrics: Array<{ slug: string, value: number | null }> }>, pageInfo: { total: number } } | null } };

export type MeanderGroupsQueryVariables = Exact<{
  filter?: MeanderFilterGroupInput | null | undefined;
  groupBy: Array<MeanderGroupLevelInput> | MeanderGroupLevelInput;
}>;


export type MeanderGroupsQuery = { meanderGroups: Array<{ count: number, field: string, value: string, groups: Array<{ count: number, field: string, value: string, groups: Array<{ count: number, field: string, value: string, groups: Array<{ count: number, field: string, value: string }> }> }> }> };

export type MeandersQueryVariables = Exact<{
  first?: number | null | undefined;
  after?: string | null | undefined;
  offset?: number | null | undefined;
  sort?: Array<MeanderSortInput> | MeanderSortInput | null | undefined;
  filter?: MeanderFilterGroupInput | null | undefined;
  repeats?: number | null | undefined;
}>;


export type MeandersQuery = { meanders: { totalCount: number, pageInfo: { endCursor: string | null, hasNextPage: boolean }, edges: Array<{ cursor: string, node: { code: string, columns: number, id: string, isHardcoded: boolean, lattice: string, repeats: number, rows: number, svg: string, characteristics: Array<{ isPattern: boolean, key: string, name: string, value: number }> } }> } };

export type MeanderRowsQueryVariables = Exact<{
  query: QueryInput;
}>;


export type MeanderRowsQuery = { meanders: { meanders: Array<{ code: string, columns: number, id: string, repeats: number, rows: number, svg: string, attributes: Array<{ slug: string, values: Array<string> }> | null }> | null, pageInfo: { total: number } } };


export const AttributesDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"query","name":{"kind":"Name","value":"Attributes"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"attributes"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"attributes"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"count"}},{"kind":"Field","name":{"kind":"Name","value":"isDisabled"}},{"kind":"Field","name":{"kind":"Name","value":"isFilterRequired"}},{"kind":"Field","name":{"kind":"Name","value":"isGroupDefault"}},{"kind":"Field","name":{"kind":"Name","value":"isSelectedDefault"}},{"kind":"Field","name":{"kind":"Name","value":"isSortedDefault"}},{"kind":"Field","name":{"kind":"Name","value":"link"}},{"kind":"Field","name":{"kind":"Name","value":"name"}},{"kind":"Field","name":{"kind":"Name","value":"note"}},{"kind":"Field","name":{"kind":"Name","value":"parent"}},{"kind":"Field","name":{"kind":"Name","value":"section"}},{"kind":"Field","name":{"kind":"Name","value":"slug"}},{"kind":"Field","name":{"kind":"Name","value":"strips"}},{"kind":"Field","name":{"kind":"Name","value":"value"}}]}},{"kind":"Field","name":{"kind":"Name","value":"limits"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"filterNodes"}},{"kind":"Field","name":{"kind":"Name","value":"groupingFilters"}}]}}]}}]}}]} as unknown as DocumentNode<AttributesQuery, AttributesQueryVariables>;
export const CharacteristicsDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"query","name":{"kind":"Name","value":"Characteristics"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"characteristics"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"category"}},{"kind":"Field","name":{"kind":"Name","value":"description"}},{"kind":"Field","name":{"kind":"Name","value":"isPattern"}},{"kind":"Field","name":{"kind":"Name","value":"key"}},{"kind":"Field","name":{"kind":"Name","value":"meanderCount"}},{"kind":"Field","name":{"kind":"Name","value":"name"}},{"kind":"Field","name":{"kind":"Name","value":"valueCounts"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"meanderCount"}},{"kind":"Field","name":{"kind":"Name","value":"value"}}]}},{"kind":"Field","name":{"kind":"Name","value":"valueType"}}]}}]}}]} as unknown as DocumentNode<CharacteristicsQuery, CharacteristicsQueryVariables>;
export const LevelDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"query","name":{"kind":"Name","value":"Level"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"query"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"QueryInput"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"meanders"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"query"},"value":{"kind":"Variable","name":{"kind":"Name","value":"query"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"groups"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"headings"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"count"}},{"kind":"Field","name":{"kind":"Name","value":"filter"}},{"kind":"Field","name":{"kind":"Name","value":"metrics"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"slug"}},{"kind":"Field","name":{"kind":"Name","value":"value"}}]}},{"kind":"Field","name":{"kind":"Name","value":"name"}}]}},{"kind":"Field","name":{"kind":"Name","value":"pageInfo"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"total"}}]}}]}}]}}]}}]} as unknown as DocumentNode<LevelQuery, LevelQueryVariables>;
export const MeanderGroupsDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"query","name":{"kind":"Name","value":"MeanderGroups"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"filter"}},"type":{"kind":"NamedType","name":{"kind":"Name","value":"MeanderFilterGroupInput"}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"groupBy"}},"type":{"kind":"NonNullType","type":{"kind":"ListType","type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"MeanderGroupLevelInput"}}}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"meanderGroups"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"filter"},"value":{"kind":"Variable","name":{"kind":"Name","value":"filter"}}},{"kind":"Argument","name":{"kind":"Name","value":"groupBy"},"value":{"kind":"Variable","name":{"kind":"Name","value":"groupBy"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"count"}},{"kind":"Field","name":{"kind":"Name","value":"field"}},{"kind":"Field","name":{"kind":"Name","value":"value"}},{"kind":"Field","name":{"kind":"Name","value":"groups"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"count"}},{"kind":"Field","name":{"kind":"Name","value":"field"}},{"kind":"Field","name":{"kind":"Name","value":"value"}},{"kind":"Field","name":{"kind":"Name","value":"groups"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"count"}},{"kind":"Field","name":{"kind":"Name","value":"field"}},{"kind":"Field","name":{"kind":"Name","value":"value"}},{"kind":"Field","name":{"kind":"Name","value":"groups"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"count"}},{"kind":"Field","name":{"kind":"Name","value":"field"}},{"kind":"Field","name":{"kind":"Name","value":"value"}}]}}]}}]}}]}}]}}]} as unknown as DocumentNode<MeanderGroupsQuery, MeanderGroupsQueryVariables>;
export const MeandersDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"query","name":{"kind":"Name","value":"Meanders"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"first"}},"type":{"kind":"NamedType","name":{"kind":"Name","value":"Int"}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"after"}},"type":{"kind":"NamedType","name":{"kind":"Name","value":"String"}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"offset"}},"type":{"kind":"NamedType","name":{"kind":"Name","value":"Int"}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"sort"}},"type":{"kind":"ListType","type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"MeanderSortInput"}}}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"filter"}},"type":{"kind":"NamedType","name":{"kind":"Name","value":"MeanderFilterGroupInput"}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"repeats"}},"type":{"kind":"NamedType","name":{"kind":"Name","value":"Int"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","alias":{"kind":"Name","value":"meanders"},"name":{"kind":"Name","value":"galleryMeanders"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"first"},"value":{"kind":"Variable","name":{"kind":"Name","value":"first"}}},{"kind":"Argument","name":{"kind":"Name","value":"after"},"value":{"kind":"Variable","name":{"kind":"Name","value":"after"}}},{"kind":"Argument","name":{"kind":"Name","value":"offset"},"value":{"kind":"Variable","name":{"kind":"Name","value":"offset"}}},{"kind":"Argument","name":{"kind":"Name","value":"sort"},"value":{"kind":"Variable","name":{"kind":"Name","value":"sort"}}},{"kind":"Argument","name":{"kind":"Name","value":"filter"},"value":{"kind":"Variable","name":{"kind":"Name","value":"filter"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"totalCount"}},{"kind":"Field","name":{"kind":"Name","value":"pageInfo"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"endCursor"}},{"kind":"Field","name":{"kind":"Name","value":"hasNextPage"}}]}},{"kind":"Field","name":{"kind":"Name","value":"edges"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"cursor"}},{"kind":"Field","name":{"kind":"Name","value":"node"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"code"}},{"kind":"Field","name":{"kind":"Name","value":"columns"}},{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"isHardcoded"}},{"kind":"Field","name":{"kind":"Name","value":"lattice"}},{"kind":"Field","name":{"kind":"Name","value":"repeats"}},{"kind":"Field","name":{"kind":"Name","value":"rows"}},{"kind":"Field","name":{"kind":"Name","value":"svg"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"repeats"},"value":{"kind":"Variable","name":{"kind":"Name","value":"repeats"}}}]},{"kind":"Field","name":{"kind":"Name","value":"characteristics"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"isPattern"}},{"kind":"Field","name":{"kind":"Name","value":"key"}},{"kind":"Field","name":{"kind":"Name","value":"name"}},{"kind":"Field","name":{"kind":"Name","value":"value"}}]}}]}}]}}]}}]}}]} as unknown as DocumentNode<MeandersQuery, MeandersQueryVariables>;
export const MeanderRowsDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"query","name":{"kind":"Name","value":"MeanderRows"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"query"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"QueryInput"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"meanders"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"query"},"value":{"kind":"Variable","name":{"kind":"Name","value":"query"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"meanders"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"attributes"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"slug"}},{"kind":"Field","name":{"kind":"Name","value":"values"}}]}},{"kind":"Field","name":{"kind":"Name","value":"code"}},{"kind":"Field","name":{"kind":"Name","value":"columns"}},{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"repeats"}},{"kind":"Field","name":{"kind":"Name","value":"rows"}},{"kind":"Field","name":{"kind":"Name","value":"svg"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"repeats"},"value":{"kind":"IntValue","value":"1"}}]}]}},{"kind":"Field","name":{"kind":"Name","value":"pageInfo"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"total"}}]}}]}}]}}]} as unknown as DocumentNode<MeanderRowsQuery, MeanderRowsQueryVariables>;