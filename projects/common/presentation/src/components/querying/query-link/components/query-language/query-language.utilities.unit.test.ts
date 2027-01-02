import { describe, expect, it } from "vitest";

import { readLinkFiltering } from "./query-language.utilities";

const RULE = { field: "body", operator: "IS", values: ["body-one"] };
const MARCH = {
  field: "date",
  operator: "BETWEEN",
  values: ["2027-03-01", "2027-03-31"],
};

/** A link whose filter holds these rules, as a router writes it. */
function toLink(...rules: readonly object[]): string {
  return `?${new URLSearchParams({
    filtering: JSON.stringify({ rules }),
    layout: "table",
  }).toString()}`;
}

describe(readLinkFiltering, () => {
  it("reads the rules and days, alternatives joined", () => {
    const other = { ...RULE, values: ["body-two"] };

    expect(
      readLinkFiltering(
        toLink(MARCH, { ...RULE, either: "a" }, { ...other, either: "a" }),
      ),
    ).toStrictEqual({
      root: {
        and: [
          { condition: MARCH },
          { or: [{ condition: RULE }, { condition: other }] },
        ],
      },
    });
  });

  it("reads the same filter wherever its days stand", () => {
    expect(readLinkFiltering(toLink(RULE, MARCH))).toStrictEqual(
      readLinkFiltering(toLink(MARCH, RULE)),
    );
  });

  it("leaves out days that are a current period", () => {
    expect(
      readLinkFiltering(toLink({ ...MARCH, values: ["this-month"] }, RULE)),
    ).toStrictEqual({ root: { and: [{ condition: RULE }] } });
  });

  it.each([
    ["no filter", "?layout=table"],
    ["nothing", ""],
    ["days alone", toLink(MARCH)],
    ["an unfinished rule alone", toLink({ ...RULE, values: [] })],
    ["a filter cut short", toLink(RULE).slice(0, 40)],
    ["a rule that is none", toLink(RULE, { field: "sign" })],
  ])("reads nothing of a link with %s", (_title, link) => {
    expect(readLinkFiltering(link)).toBeUndefined();
  });
});
