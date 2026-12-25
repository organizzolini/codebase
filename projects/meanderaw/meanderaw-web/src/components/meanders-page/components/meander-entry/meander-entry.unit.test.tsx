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
});
