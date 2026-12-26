import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { CATALOG } from "../../../../../testing/meanderaw-attributes";
import { MEANDER } from "../../../../../testing/meanders-page-api";

import { MeanderEntry } from "./meander-entry";

describe(MeanderEntry, () => {
  it("applies its class name", () => {
    render(
      <MeanderEntry
        attributes={CATALOG.attributes}
        className="meander-entry"
        layout="list"
        meander={MEANDER}
        repeats={3}
        selected={["pattern", "unseen"]}
      />,
    );

    expect(screen.getByTestId("meander-entry").className).toBe("meander-entry");
    expect(screen.getByText("04x02y6a6a6a6ar3")).toBeDefined();
    expect(screen.getByText("Arcade, Comb")).toBeDefined();
    expect(screen.getByText("—")).toBeDefined();
    expect(screen.queryByText("Columns")).toBeNull();
    expect(screen.getByRole("img").getAttribute("alt")).toBe(
      "Drawing of meander 04x02y6a6a6a6a",
    );
  });

  it("draws a table row's cells", () => {
    render(
      <table>
        <tbody>
          <tr>
            <MeanderEntry
              attributes={CATALOG.attributes}
              layout="table"
              meander={MEANDER}
              repeats={3}
              selected={["columns"]}
            />
          </tr>
        </tbody>
      </table>,
    );

    expect(screen.getByRole("rowheader").textContent).toBe("04x02y6a6a6a6ar3");
    expect(screen.getAllByRole("cell").at(-1)?.textContent).toBe("2");
  });

  it("draws a number's text as it is, an absent count as 0", () => {
    render(
      <MeanderEntry
        attributes={CATALOG.attributes}
        layout="list"
        meander={{
          ...MEANDER,
          attributes: [
            { slug: "rows", values: ["3"] },
            { slug: "columns", values: ["0"] },
          ],
        }}
        repeats={3}
        selected={["rows", "columns"]}
      />,
    );

    expect(screen.getByText("3")).toBeDefined();
    expect(screen.getByText("0")).toBeDefined();
    expect(screen.queryByText("—")).toBeNull();
  });

  it("names a field or value the catalog lacks by its slug", () => {
    render(
      <MeanderEntry
        attributes={CATALOG.attributes}
        layout="list"
        meander={{
          ...MEANDER,
          attributes: [{ slug: "gone", values: ["lost"] }],
        }}
        repeats={3}
        selected={["gone"]}
      />,
    );

    expect(screen.getByText("gone")).toBeDefined();
    expect(screen.getByText("lost")).toBeDefined();
  });

  it("dashes the fields of a meander with no attributes", () => {
    render(
      <MeanderEntry
        attributes={CATALOG.attributes}
        layout="list"
        meander={{ ...MEANDER, attributes: [] }}
        repeats={3}
        selected={["pattern"]}
      />,
    );

    expect(screen.getByText("—")).toBeDefined();
  });
});
