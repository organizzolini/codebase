import { createElement } from "react";

import type { QueryCatalog, QueryState } from "./query-bar.types";

// 🔑 Public Constants

/** A small catalog: two of everything, one group's filters not loaded yet. */
export const CATALOG: QueryCatalog = {
  displays: [
    { name: "Compact", slug: "compact" },
    { name: "Notes", slug: "notes" },
  ],
  fields: [
    {
      links: [{ href: "https://oeis.org/A000040", label: "A000040" }],
      name: "Digits",
      note: "How many digits",
      numeric: true,
      slug: "digits",
    },
    { name: "Parity", numeric: false, slug: "parity" },
  ],
  groups: [
    {
      filters: [
        { name: "Even", slug: "even" },
        { name: "Odd", slug: "odd" },
      ],
      name: "Parity",
      note: "Divisible by two or not",
      slug: "parity",
    },
    { name: "Primes", slug: "primes" },
  ],
  layouts: [
    { name: "Table", slug: "table" },
    { name: "Cards", slug: "cards" },
  ],
  selects: [
    {
      children: [
        { name: "Digits", note: "How many digits", slug: "digits" },
        { name: "Parity", slug: "parity" },
      ],
      folder: true,
      name: "Fields",
      slug: "fields",
    },
    {
      children: [
        { name: "Prime", slug: "prime" },
        { name: "Square", slug: "square" },
      ],
      folder: true,
      name: "Tags",
      slug: "tags",
    },
  ],
  views: [
    { name: "Overview", slug: "overview" },
    { name: "Detail", slug: "detail" },
  ],
};

/** A catalog with categories, a tree of filters, icons and a disabled. */
export const NESTED_CATALOG: QueryCatalog = {
  ...CATALOG,
  fields: [
    { category: "Size", name: "Digits", numeric: true, slug: "digits" },
    { category: "Size", name: "Length", numeric: true, slug: "length" },
    { disabled: true, name: "Parity", numeric: false, slug: "parity" },
  ],
  groups: [
    {
      category: "Kinds",
      filters: [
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
      name: "Parity",
      slug: "parity",
    },
  ],
  selects: [
    {
      children: [
        { category: "Shape", name: "Prime", slug: "prime" },
        { category: "Shape", name: "Square", slug: "square" },
      ],
      folder: true,
      name: "Tags",
      slug: "tags",
    },
  ],
};

/** A query with no optional slice set. */
export const EMPTY_QUERY: QueryState = { display: [], layout: "table" };

/** Every slice set, to show strips leave others alone. */
export const FULL_QUERY: QueryState = {
  display: ["notes"],
  filtering: {
    rules: [{ filters: ["even"], group: "parity", operator: "any" }],
  },
  grouping: { levels: [["parity"]] },
  layout: "table",
  pagination: { page: 3, size: 25 },
  selecting: ["digits", "prime"],
  sorting: { levels: [{ field: "digits", order: "ASCENDING" }] },
  viewing: { view: "overview" },
};
