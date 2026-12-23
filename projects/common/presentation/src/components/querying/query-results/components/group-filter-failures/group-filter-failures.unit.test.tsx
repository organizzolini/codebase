import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { CATALOG } from "../../query-results.fixtures";

import { GroupFilterFailures } from "./group-filter-failures";

const FAILURES = { color: new Error("Down."), gone: new Error("Lost.") };

describe(GroupFilterFailures, () => {
  it("applies its class name to each failure", () => {
    render(
      <GroupFilterFailures
        catalog={CATALOG}
        className="mt-4"
        failures={FAILURES}
        onRetry={vi.fn<(group: string) => void>()}
      />,
    );

    expect(
      screen.getAllByTestId("query-failure").map((each) => each.className),
    ).toStrictEqual(["mt-4", "mt-4"]);
  });

  it("names each group, by its slug if the catalog lacks it", () => {
    render(
      <GroupFilterFailures
        catalog={CATALOG}
        failures={FAILURES}
        onRetry={vi.fn<(group: string) => void>()}
      />,
    );

    expect(
      screen.getByText("The filters of Color could not be read"),
    ).toBeDefined();
    expect(
      screen.getByText("The filters of gone could not be read"),
    ).toBeDefined();
    expect(screen.getByText("Down.")).toBeDefined();
  });

  it("asks to read the failed group again", () => {
    const onRetry = vi.fn<(group: string) => void>();
    render(
      <GroupFilterFailures
        catalog={CATALOG}
        failures={{ color: FAILURES.color }}
        onRetry={onRetry}
      />,
    );

    fireEvent.click(screen.getByRole("button", { name: "Try again" }));

    expect(onRetry).toHaveBeenCalledExactlyOnceWith("color");
  });

  it("lets the application describe a failure", () => {
    render(
      <GroupFilterFailures
        catalog={CATALOG}
        describeFailure={() => ({ title: "Not found" })}
        failures={{ color: FAILURES.color }}
        onRetry={vi.fn<(group: string) => void>()}
      />,
    );

    expect(screen.getByText("Not found")).toBeDefined();
    expect(screen.queryByText(/could not be read/u)).toBeNull();
  });

  it("keeps its title where the application gives none", () => {
    render(
      <GroupFilterFailures
        catalog={CATALOG}
        describeFailure={() => ({ title: undefined })}
        failures={{ color: FAILURES.color }}
        onRetry={vi.fn<(group: string) => void>()}
      />,
    );

    expect(
      screen.getByText("The filters of Color could not be read"),
    ).toBeDefined();
  });
});
