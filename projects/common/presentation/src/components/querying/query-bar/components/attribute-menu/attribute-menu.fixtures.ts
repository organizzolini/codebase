import { createElement } from "react";

import { BARE_ATTRIBUTE } from "../../query-bar.constants";

import { ValuePanel } from "./components/value-panel/value-panel";

import type { Attribute, RenderValuePanel } from "./attribute-menu.types";

// 🔐 Private Functions

/** An attribute or value that Filter, Group and Sort all offer. */
const toSample = (
  slug: string,
  parents: readonly (readonly [string, number])[] = [],
  facts: Partial<Attribute> = {},
): Attribute => ({
  ...BARE_ATTRIBUTE,
  isFilterable: true,
  isGroupable: true,
  isSortable: true,
  name: slug,
  parents: parents.map(([parent, order]) => ({ order, slug: parent })),
  slug,
  ...facts,
});

const value = (
  slug: string,
  parents: readonly (readonly [string, number])[],
  facts: Partial<Attribute> = {},
): Attribute =>
  toSample(slug, parents, {
    isGroupable: false,
    isSortable: false,
    ...facts,
  });

// 🔑 Public Constants

/** A typed attribute's inputs, as the bar draws them. */
export const renderSampleValuePanel: RenderValuePanel = (binding) =>
  createElement(ValuePanel, binding);

/** `look` has four attributes, `origin` one, `record` the special cases. */
export const SAMPLE_ATTRIBUTES: readonly Attribute[] = [
  toSample("look"),
  toSample("origin"),
  toSample("record"),
  toSample("shape", [["look", 2]]),
  toSample("color", [["look", 1]]),
  toSample("finish", [["look", 3]]),
  toSample("weight", [["look", 4]], {
    groupingSteps: [
      {
        buckets: [
          { name: "0–9", slug: "0" },
          { name: "10–19", slug: "10" },
          { name: "Other", slug: "other" },
        ],
        name: "By ten",
        slug: "weight-by-ten",
      },
      {
        buckets: [
          { name: "0–99", slug: "0" },
          { name: "Other", slug: "other" },
        ],
        name: "By hundred",
        slug: "weight-by-hundred",
      },
    ],
    valueType: "NUMBER",
  }),
  toSample("place", [["origin", 1]]),
  toSample("kind", [["record", 1]], {
    isGroupingRequired: true,
    isSortable: false,
  }),
  toSample("status", [["record", 2]], {
    isFilteringRequired: true,
    isGroupable: false,
    isSortable: false,
  }),
  toSample("label", [["record", 3]], {
    isGroupable: false,
    valueType: "TEXT",
  }),
  toSample("texture", [["record", 4]], { isDisabled: true }),
  value("blue", [["color", 2]]),
  value("red", [["color", 1]]),
  value("gold", [
    ["color", 3],
    ["finish", 2],
  ]),
  value("black", [["color", 4]], { isDisabled: true }),
  value("round", [["shape", 1]]),
  value("square", [["shape", 2]]),
  value("matte", [["finish", 1]]),
  value("north", [["place", 1]]),
  value("solid", [["kind", 1]]),
  value("liquid", [["kind", 2]]),
  value("open", [["status", 1]]),
  value("closed", [["status", 2]]),
  value("rough", [["texture", 1]]),
];
