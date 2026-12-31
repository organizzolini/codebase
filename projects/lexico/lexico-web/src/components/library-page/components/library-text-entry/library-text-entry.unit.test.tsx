import { render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { LIBRARY_ATTRIBUTES, toText } from "../../../../../testing/library-api";
import { RouterWrapper } from "../../../../../testing/router-wrapper";
import { toLibraryCatalog } from "../../library-page.utilities";

import { LibraryTextEntry } from "./library-text-entry";

import type { LibraryTextEntryProperties } from "./library-text-entry";

const { attributes } = toLibraryCatalog(LIBRARY_ATTRIBUTES);

const COLUMNS = [
  { name: "Title", slug: "title" },
  { name: "Era", slug: "era" },
  { name: "Province", slug: "province" },
  { name: "Author years", slug: "author-years" },
];

const TEXT = toText("Rome", {
  matches: [
    { end: 3, field: "title", start: 0 },
    { end: 3, field: "province", start: 0 },
  ],
  // In another order than the columns, as the API may answer.
  properties: [
    { slug: "author-years", values: ["-43", "17"] },
    { slug: "province", values: ["roma"] },
    { slug: "era", values: [] },
    { slug: "word-count", values: ["12"] },
  ],
});

/** Draws a text, as a card unless told otherwise. */
function renderEntry(
  overrides: Partial<LibraryTextEntryProperties> = {},
): void {
  const entry = (
    <LibraryTextEntry
      attributes={attributes}
      columns={COLUMNS}
      layout="list"
      text={TEXT}
      {...overrides}
    />
  );

  render(
    overrides.layout === "table" ? (
      <table>
        <tbody>
          <tr>{entry}</tr>
        </tbody>
      </table>
    ) : (
      entry
    ),
    { wrapper: RouterWrapper },
  );
}

describe(LibraryTextEntry, () => {
  it("applies its class name", () => {
    render(
      <LibraryTextEntry
        attributes={attributes}
        className="library-text-entry"
        columns={COLUMNS}
        layout="list"
        text={TEXT}
      />,
      { wrapper: RouterWrapper },
    );

    expect(screen.getByTestId("library-text-entry").className).toBe(
      "library-text-entry",
    );
  });

  it("links the title to the Reader", () => {
    renderEntry();

    expect(
      screen.getByRole("link", { name: "Rome" }).getAttribute("href"),
    ).toBe(`/texts/${encodeURIComponent(TEXT.slug)}`);
  });

  it("draws a cell for each column, in words, blank where nothing is known", () => {
    renderEntry({ layout: "table" });

    expect(screen.getByRole("rowheader").textContent).toBe("Rome");
    expect(
      screen.getAllByRole("cell").map((cell) => cell.textContent),
    ).toStrictEqual(["", "Roma", "43 BCE–17 CE"]);
  });

  it("names what a card shows, leaving out what is not known or not a column", () => {
    renderEntry();
    const card = within(screen.getByTestId("library-text-entry"));

    expect(card.getByText("Province:").parentElement?.textContent).toBe(
      "Province: Roma",
    );
    expect(card.queryByText("Era:")).toBeNull();
    expect(card.queryByText("Word count:")).toBeNull();
  });

  it.each(["list", "table"] as const)(
    "sets what a search matched in bold in a %s",
    (layout) => {
      renderEntry({ layout });

      expect(screen.getAllByText("Rom", { selector: "strong" })).toHaveLength(
        2,
      );
    },
  );
});
