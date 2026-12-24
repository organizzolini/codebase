import { createElement } from "react";

import type {
  QueryCatalog,
  QueryFilterRule,
  QueryState,
} from "./query-bar.types";

// 🔑 Public Constants

/** A small catalog: one attribute's options not loaded yet. */
export const CATALOG: QueryCatalog = {
  attributes: [
    {
      continuous: { kind: "number" },
      links: [{ href: "https://oeis.org/A000040", label: "A000040" }],
      name: "Digits",
      note: "How many digits",
      select: { heading: "Fields" },
      slug: "digits",
      strips: ["filter", "select", "sort"],
    },
    {
      // Text, so selected among the fields and filtered by what it contains.
      continuous: { kind: "text", operators: ["CONTAINS"] },
      discrete: {
        options: [
          { name: "Even", slug: "even" },
          { name: "Odd", slug: "odd" },
        ],
      },
      name: "Parity",
      note: "Divisible by two or not",
      select: { heading: "Fields" },
      slug: "parity",
      strips: ["filter", "group", "select", "sort"],
    },
    {
      discrete: {},
      name: "Primes",
      slug: "primes",
      strips: ["filter", "group"],
    },
    {
      name: "Prime",
      select: { heading: "Tags" },
      slug: "prime",
      strips: ["select"],
    },
    {
      name: "Square",
      select: { heading: "Tags" },
      slug: "square",
      strips: ["select"],
    },
  ],
  displays: [
    { name: "Compact", slug: "compact" },
    { name: "Notes", slug: "notes" },
  ],
  layouts: [
    { name: "Table", slug: "table" },
    { name: "Cards", slug: "cards" },
  ],
  views: [
    { name: "Overview", slug: "overview" },
    { name: "Detail", slug: "detail" },
  ],
};

/** A catalog with categories, a tree of options, icons and a disabled. */
export const NESTED_CATALOG: QueryCatalog = {
  ...CATALOG,
  attributes: [
    {
      category: "Size",
      continuous: { kind: "number" },
      name: "Digits",
      select: { heading: "Fields" },
      slug: "digits",
      strips: ["filter", "select", "sort"],
    },
    {
      category: "Size",
      continuous: { kind: "number" },
      name: "Length",
      select: { heading: "Fields" },
      slug: "length",
      strips: ["filter", "select", "sort"],
    },
    { disabled: true, name: "Weight", slug: "weight", strips: ["sort"] },
    {
      category: "Kinds",
      discrete: {
        options: [
          {
            children: [
              { name: "Two", slug: "two" },
              { name: "Four", slug: "four" },
            ],
            icon: createElement("svg", { "data-testid": "even-icon" }),
            name: "Even",
            slug: "even",
          },
          { name: "Odd", slug: "odd" },
        ],
      },
      name: "Parity",
      slug: "parity",
      strips: ["filter", "group"],
    },
    {
      category: "Shape",
      name: "Prime",
      select: { heading: "Tags" },
      slug: "prime",
      strips: ["select"],
    },
    {
      category: "Shape",
      name: "Square",
      select: { heading: "Tags" },
      slug: "square",
      strips: ["select"],
    },
  ],
};

/** The default of the required filter. */
export const ROWS: QueryFilterRule = {
  field: "rows",
  operator: "IS",
  values: ["4"],
};

/** A catalog that requires a filter on Rows. */
export const REQUIRED_CATALOG: QueryCatalog = {
  ...CATALOG,
  attributes: [
    ...CATALOG.attributes,
    {
      discrete: {
        options: [
          { name: "Three", slug: "3" },
          { name: "Four", slug: "4" },
          { name: "Five", slug: "5" },
        ],
      },
      name: "Rows",
      required: { rule: ROWS },
      slug: "rows",
      strips: ["filter"],
    },
  ],
};

/** A query with no optional slice set. */
export const EMPTY_QUERY: QueryState = { display: [], layout: "table" };

/** Every slice set, to show strips leave others alone. */
export const FULL_QUERY: QueryState = {
  display: ["notes"],
  filtering: {
    rules: [{ field: "parity", operator: "IS", values: ["even"] }],
  },
  grouping: { levels: ["parity"] },
  layout: "table",
  pagination: { page: 3, size: 25 },
  selecting: { attributes: ["digits", "prime"] },
  sorting: { levels: [{ field: "digits", order: "ASCENDING" }] },
  viewing: { view: "overview" },
};

/** A catalog with text to search: one attribute takes every text operator. */
export const SEARCH_CATALOG: QueryCatalog = {
  ...CATALOG,
  attributes: [
    ...CATALOG.attributes,
    {
      continuous: {
        kind: "text",
        operators: [
          "MEANS",
          "SIMILAR_TO",
          "CONTAINS",
          "STARTS_WITH",
          "IS",
          "MATCHES",
        ],
      },
      name: "Title",
      slug: "title",
      strips: ["filter", "sort"],
    },
  ],
  search: [{ field: "title", operator: "MATCHES" }],
};

/** Attributes under attributes, with two parents and a cycle. */
export const TREE_CATALOG: QueryCatalog = {
  ...CATALOG,
  attributes: [
    { name: "Size", slug: "size", strips: [] },
    { name: "Shape", slug: "shape", strips: [] },
    {
      discrete: {
        options: [
          { name: "Odd", slug: "odd" },
          { name: "Even", slug: "even" },
          { name: "Zero", slug: "zero" },
        ],
      },
      name: "Parity",
      parents: ["size"],
      slug: "parity",
      strips: ["group", "select", "sort"],
    },
    {
      discrete: {
        options: [
          { name: "Two", slug: "two" },
          { name: "Four", slug: "four" },
        ],
      },
      name: "Even",
      parents: ["parity"],
      slug: "even",
      strips: ["group", "select", "sort"],
    },
    {
      discrete: { options: [] },
      name: "Square",
      parents: ["size", "shape"],
      slug: "square",
      strips: ["group", "select", "sort"],
    },
    {
      discrete: { options: [] },
      name: "Prime",
      parents: ["length"],
      slug: "prime",
      strips: ["group", "select", "sort"],
    },
    {
      discrete: { options: [] },
      name: "Length",
      parents: ["prime", "unknown"],
      slug: "length",
      strips: ["group", "select", "sort"],
    },
  ],
};
