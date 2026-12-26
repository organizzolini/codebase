import type { TypedDocumentNode as DocumentNode } from "@graphql-typed-document-node/core";
/** Internal type. DO NOT USE DIRECTLY. */
type Exact<T extends { [key: string]: unknown }> = { [K in keyof T]: T[K] };
/** Internal type. DO NOT USE DIRECTLY. */
export type Incremental<T> =
  | T
  | {
      [P in keyof T]?: P extends " $fragmentName" | "__typename" ? T[P] : never;
    };
/** The kind of values an attribute holds. */
export type AttributeValueType =
  "CATEGORY" | "DATE" | "DURATION" | "NUMBER" | "PERIOD" | "TEXT";

/** How a filter condition compares its field with its values. */
export type ConditionOperator =
  | "ALL_OF"
  | "ANY"
  | "AT_LEAST"
  | "AT_MOST"
  | "BETWEEN"
  | "CONTAINS"
  | "GREATER_THAN"
  | "IS"
  | "LESS_THAN"
  | "MATCHES"
  | "MEANS"
  | "SIMILAR_TO"
  | "STARTS_WITH";

export type FilterConditionInput = {
  /** The field's slug. */
  field: string;
  /** How to compare. */
  operator: ConditionOperator;
  /** Each at most 256 characters. BETWEEN includes both ends, either empty when open. IS takes text or option slugs. ANY takes exceptions, possibly none. */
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

export type SelectingInput = {
  /** Attribute slugs to return; at most 128. */
  attributes: Array<string>;
};

export type SortLevelInput = {
  /** The slug to order by. */
  field: string;
  /** Which way to order. */
  order: SortOrder;
};

/** Which way a sort level orders. */
export type SortOrder = "ASCENDING" | "DESCENDING";

export type SortingInput = {
  /** Sort levels, most significant first; at most 8. */
  levels: Array<SortLevelInput>;
};

export type ViewingInput = {
  /** The view's slug. */
  view: string;
};

export type AttributesQueryVariables = Exact<{ [key: string]: never }>;

export type AttributesQuery = {
  attributes: {
    attributes: Array<{
      count: number | null;
      isDisabled: boolean;
      isFilterable: boolean | null;
      isFilteringRequired: boolean;
      isGroupable: boolean | null;
      isMultivalued: boolean | null;
      isSelectable: boolean | null;
      isSelectingDefault: boolean;
      isSortable: boolean | null;
      name: string;
      note: string;
      oeis: Array<string>;
      operators: Array<ConditionOperator>;
      slug: string;
      valueType: AttributeValueType | null;
      groupingSteps: Array<{
        name: string;
        slug: string;
        buckets: Array<{ name: string; slug: string }>;
      }> | null;
      parents: Array<{ order: number; slug: string }> | null;
    }>;
    limits: {
      filterNodes: number;
      groupingFilters: number;
      groupingLevels: number;
      selectingAttributes: number;
      sortingLevels: number;
    };
    metrics: Array<{ name: string; note: string; slug: string }>;
  };
};

export type LevelQueryVariables = Exact<{
  metrics?: Array<string> | string | null | undefined;
  query: QueryInput;
}>;

export type LevelQuery = {
  numbers: {
    groups: {
      headings: Array<{
        count: number;
        filter: string;
        name: string;
        note: string | null;
        metrics: Array<{ slug: string; value: number | null }>;
      }>;
      pageInfo: { page: number; size: number; total: number };
    } | null;
  };
};

export type NumberAttributesQueryVariables = Exact<{ [key: string]: never }>;

export type NumberAttributesQuery = {
  attributes: {
    attributes: Array<{
      name: string;
      note: string;
      slug: string;
      valueType: AttributeValueType | null;
    }>;
  };
};

export type NumberQueryVariables = Exact<{
  value: number;
}>;

export type NumberQuery = {
  number: {
    divisors: Array<number>;
    partners: Array<number>;
    tags: Array<string>;
    value: number;
    fields: Array<{ slug: string; value: number | null }>;
    sequences: Array<{ ending: string; kind: string; terms: Array<number> }>;
  };
};

export type NumbersQueryVariables = Exact<{
  query: QueryInput;
}>;

export type NumbersQuery = {
  numbers: {
    numbers: Array<{
      tags: Array<string>;
      value: number;
      fields: Array<{ slug: string; value: number | null }>;
    }> | null;
    pageInfo: { page: number; size: number; total: number };
  };
};

export const AttributesDocument = {
  kind: "Document",
  definitions: [
    {
      kind: "OperationDefinition",
      operation: "query",
      name: { kind: "Name", value: "Attributes" },
      selectionSet: {
        kind: "SelectionSet",
        selections: [
          {
            kind: "Field",
            name: { kind: "Name", value: "attributes" },
            selectionSet: {
              kind: "SelectionSet",
              selections: [
                {
                  kind: "Field",
                  name: { kind: "Name", value: "attributes" },
                  selectionSet: {
                    kind: "SelectionSet",
                    selections: [
                      { kind: "Field", name: { kind: "Name", value: "count" } },
                      {
                        kind: "Field",
                        name: { kind: "Name", value: "groupingSteps" },
                        selectionSet: {
                          kind: "SelectionSet",
                          selections: [
                            {
                              kind: "Field",
                              name: { kind: "Name", value: "buckets" },
                              selectionSet: {
                                kind: "SelectionSet",
                                selections: [
                                  {
                                    kind: "Field",
                                    name: { kind: "Name", value: "name" },
                                  },
                                  {
                                    kind: "Field",
                                    name: { kind: "Name", value: "slug" },
                                  },
                                ],
                              },
                            },
                            {
                              kind: "Field",
                              name: { kind: "Name", value: "name" },
                            },
                            {
                              kind: "Field",
                              name: { kind: "Name", value: "slug" },
                            },
                          ],
                        },
                      },
                      {
                        kind: "Field",
                        name: { kind: "Name", value: "isDisabled" },
                      },
                      {
                        kind: "Field",
                        name: { kind: "Name", value: "isFilterable" },
                      },
                      {
                        kind: "Field",
                        name: { kind: "Name", value: "isFilteringRequired" },
                      },
                      {
                        kind: "Field",
                        name: { kind: "Name", value: "isGroupable" },
                      },
                      {
                        kind: "Field",
                        name: { kind: "Name", value: "isMultivalued" },
                      },
                      {
                        kind: "Field",
                        name: { kind: "Name", value: "isSelectable" },
                      },
                      {
                        kind: "Field",
                        name: { kind: "Name", value: "isSelectingDefault" },
                      },
                      {
                        kind: "Field",
                        name: { kind: "Name", value: "isSortable" },
                      },
                      { kind: "Field", name: { kind: "Name", value: "name" } },
                      { kind: "Field", name: { kind: "Name", value: "note" } },
                      { kind: "Field", name: { kind: "Name", value: "oeis" } },
                      {
                        kind: "Field",
                        name: { kind: "Name", value: "operators" },
                      },
                      {
                        kind: "Field",
                        name: { kind: "Name", value: "parents" },
                        selectionSet: {
                          kind: "SelectionSet",
                          selections: [
                            {
                              kind: "Field",
                              name: { kind: "Name", value: "order" },
                            },
                            {
                              kind: "Field",
                              name: { kind: "Name", value: "slug" },
                            },
                          ],
                        },
                      },
                      { kind: "Field", name: { kind: "Name", value: "slug" } },
                      {
                        kind: "Field",
                        name: { kind: "Name", value: "valueType" },
                      },
                    ],
                  },
                },
                {
                  kind: "Field",
                  name: { kind: "Name", value: "limits" },
                  selectionSet: {
                    kind: "SelectionSet",
                    selections: [
                      {
                        kind: "Field",
                        name: { kind: "Name", value: "filterNodes" },
                      },
                      {
                        kind: "Field",
                        name: { kind: "Name", value: "groupingFilters" },
                      },
                      {
                        kind: "Field",
                        name: { kind: "Name", value: "groupingLevels" },
                      },
                      {
                        kind: "Field",
                        name: { kind: "Name", value: "selectingAttributes" },
                      },
                      {
                        kind: "Field",
                        name: { kind: "Name", value: "sortingLevels" },
                      },
                    ],
                  },
                },
                {
                  kind: "Field",
                  name: { kind: "Name", value: "metrics" },
                  selectionSet: {
                    kind: "SelectionSet",
                    selections: [
                      { kind: "Field", name: { kind: "Name", value: "name" } },
                      { kind: "Field", name: { kind: "Name", value: "note" } },
                      { kind: "Field", name: { kind: "Name", value: "slug" } },
                    ],
                  },
                },
              ],
            },
          },
        ],
      },
    },
  ],
} as unknown as DocumentNode<AttributesQuery, AttributesQueryVariables>;
export const LevelDocument = {
  kind: "Document",
  definitions: [
    {
      kind: "OperationDefinition",
      operation: "query",
      name: { kind: "Name", value: "Level" },
      variableDefinitions: [
        {
          kind: "VariableDefinition",
          variable: {
            kind: "Variable",
            name: { kind: "Name", value: "metrics" },
          },
          type: {
            kind: "ListType",
            type: {
              kind: "NonNullType",
              type: {
                kind: "NamedType",
                name: { kind: "Name", value: "String" },
              },
            },
          },
        },
        {
          kind: "VariableDefinition",
          variable: {
            kind: "Variable",
            name: { kind: "Name", value: "query" },
          },
          type: {
            kind: "NonNullType",
            type: {
              kind: "NamedType",
              name: { kind: "Name", value: "QueryInput" },
            },
          },
        },
      ],
      selectionSet: {
        kind: "SelectionSet",
        selections: [
          {
            kind: "Field",
            name: { kind: "Name", value: "numbers" },
            arguments: [
              {
                kind: "Argument",
                name: { kind: "Name", value: "metrics" },
                value: {
                  kind: "Variable",
                  name: { kind: "Name", value: "metrics" },
                },
              },
              {
                kind: "Argument",
                name: { kind: "Name", value: "query" },
                value: {
                  kind: "Variable",
                  name: { kind: "Name", value: "query" },
                },
              },
            ],
            selectionSet: {
              kind: "SelectionSet",
              selections: [
                {
                  kind: "Field",
                  name: { kind: "Name", value: "groups" },
                  selectionSet: {
                    kind: "SelectionSet",
                    selections: [
                      {
                        kind: "Field",
                        name: { kind: "Name", value: "headings" },
                        selectionSet: {
                          kind: "SelectionSet",
                          selections: [
                            {
                              kind: "Field",
                              name: { kind: "Name", value: "count" },
                            },
                            {
                              kind: "Field",
                              name: { kind: "Name", value: "filter" },
                            },
                            {
                              kind: "Field",
                              name: { kind: "Name", value: "metrics" },
                              selectionSet: {
                                kind: "SelectionSet",
                                selections: [
                                  {
                                    kind: "Field",
                                    name: { kind: "Name", value: "slug" },
                                  },
                                  {
                                    kind: "Field",
                                    name: { kind: "Name", value: "value" },
                                  },
                                ],
                              },
                            },
                            {
                              kind: "Field",
                              name: { kind: "Name", value: "name" },
                            },
                            {
                              kind: "Field",
                              name: { kind: "Name", value: "note" },
                            },
                          ],
                        },
                      },
                      {
                        kind: "Field",
                        name: { kind: "Name", value: "pageInfo" },
                        selectionSet: {
                          kind: "SelectionSet",
                          selections: [
                            {
                              kind: "Field",
                              name: { kind: "Name", value: "page" },
                            },
                            {
                              kind: "Field",
                              name: { kind: "Name", value: "size" },
                            },
                            {
                              kind: "Field",
                              name: { kind: "Name", value: "total" },
                            },
                          ],
                        },
                      },
                    ],
                  },
                },
              ],
            },
          },
        ],
      },
    },
  ],
} as unknown as DocumentNode<LevelQuery, LevelQueryVariables>;
export const NumberAttributesDocument = {
  kind: "Document",
  definitions: [
    {
      kind: "OperationDefinition",
      operation: "query",
      name: { kind: "Name", value: "NumberAttributes" },
      selectionSet: {
        kind: "SelectionSet",
        selections: [
          {
            kind: "Field",
            name: { kind: "Name", value: "attributes" },
            selectionSet: {
              kind: "SelectionSet",
              selections: [
                {
                  kind: "Field",
                  name: { kind: "Name", value: "attributes" },
                  selectionSet: {
                    kind: "SelectionSet",
                    selections: [
                      { kind: "Field", name: { kind: "Name", value: "name" } },
                      { kind: "Field", name: { kind: "Name", value: "note" } },
                      { kind: "Field", name: { kind: "Name", value: "slug" } },
                      {
                        kind: "Field",
                        name: { kind: "Name", value: "valueType" },
                      },
                    ],
                  },
                },
              ],
            },
          },
        ],
      },
    },
  ],
} as unknown as DocumentNode<
  NumberAttributesQuery,
  NumberAttributesQueryVariables
>;
export const NumberDocument = {
  kind: "Document",
  definitions: [
    {
      kind: "OperationDefinition",
      operation: "query",
      name: { kind: "Name", value: "Number" },
      variableDefinitions: [
        {
          kind: "VariableDefinition",
          variable: {
            kind: "Variable",
            name: { kind: "Name", value: "value" },
          },
          type: {
            kind: "NonNullType",
            type: { kind: "NamedType", name: { kind: "Name", value: "Int" } },
          },
        },
      ],
      selectionSet: {
        kind: "SelectionSet",
        selections: [
          {
            kind: "Field",
            name: { kind: "Name", value: "number" },
            arguments: [
              {
                kind: "Argument",
                name: { kind: "Name", value: "value" },
                value: {
                  kind: "Variable",
                  name: { kind: "Name", value: "value" },
                },
              },
            ],
            selectionSet: {
              kind: "SelectionSet",
              selections: [
                { kind: "Field", name: { kind: "Name", value: "divisors" } },
                {
                  kind: "Field",
                  name: { kind: "Name", value: "fields" },
                  selectionSet: {
                    kind: "SelectionSet",
                    selections: [
                      { kind: "Field", name: { kind: "Name", value: "slug" } },
                      { kind: "Field", name: { kind: "Name", value: "value" } },
                    ],
                  },
                },
                { kind: "Field", name: { kind: "Name", value: "partners" } },
                {
                  kind: "Field",
                  name: { kind: "Name", value: "sequences" },
                  selectionSet: {
                    kind: "SelectionSet",
                    selections: [
                      {
                        kind: "Field",
                        name: { kind: "Name", value: "ending" },
                      },
                      { kind: "Field", name: { kind: "Name", value: "kind" } },
                      { kind: "Field", name: { kind: "Name", value: "terms" } },
                    ],
                  },
                },
                { kind: "Field", name: { kind: "Name", value: "tags" } },
                { kind: "Field", name: { kind: "Name", value: "value" } },
              ],
            },
          },
        ],
      },
    },
  ],
} as unknown as DocumentNode<NumberQuery, NumberQueryVariables>;
export const NumbersDocument = {
  kind: "Document",
  definitions: [
    {
      kind: "OperationDefinition",
      operation: "query",
      name: { kind: "Name", value: "Numbers" },
      variableDefinitions: [
        {
          kind: "VariableDefinition",
          variable: {
            kind: "Variable",
            name: { kind: "Name", value: "query" },
          },
          type: {
            kind: "NonNullType",
            type: {
              kind: "NamedType",
              name: { kind: "Name", value: "QueryInput" },
            },
          },
        },
      ],
      selectionSet: {
        kind: "SelectionSet",
        selections: [
          {
            kind: "Field",
            name: { kind: "Name", value: "numbers" },
            arguments: [
              {
                kind: "Argument",
                name: { kind: "Name", value: "query" },
                value: {
                  kind: "Variable",
                  name: { kind: "Name", value: "query" },
                },
              },
            ],
            selectionSet: {
              kind: "SelectionSet",
              selections: [
                {
                  kind: "Field",
                  name: { kind: "Name", value: "numbers" },
                  selectionSet: {
                    kind: "SelectionSet",
                    selections: [
                      {
                        kind: "Field",
                        name: { kind: "Name", value: "fields" },
                        selectionSet: {
                          kind: "SelectionSet",
                          selections: [
                            {
                              kind: "Field",
                              name: { kind: "Name", value: "slug" },
                            },
                            {
                              kind: "Field",
                              name: { kind: "Name", value: "value" },
                            },
                          ],
                        },
                      },
                      { kind: "Field", name: { kind: "Name", value: "tags" } },
                      { kind: "Field", name: { kind: "Name", value: "value" } },
                    ],
                  },
                },
                {
                  kind: "Field",
                  name: { kind: "Name", value: "pageInfo" },
                  selectionSet: {
                    kind: "SelectionSet",
                    selections: [
                      { kind: "Field", name: { kind: "Name", value: "page" } },
                      { kind: "Field", name: { kind: "Name", value: "size" } },
                      { kind: "Field", name: { kind: "Name", value: "total" } },
                    ],
                  },
                },
              ],
            },
          },
        ],
      },
    },
  ],
} as unknown as DocumentNode<NumbersQuery, NumbersQueryVariables>;
