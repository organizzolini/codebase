import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { DailySummary } from "./daily-summary";

describe(DailySummary, () => {
  it("applies its class name", () => {
    render(
      <DailySummary
        className="daily-summary"
        onSummaryTime={vi.fn()}
        summaryTime={null}
        summaryZone={null}
      />,
    );

    expect(screen.getByTestId("daily-summary").className).toBe("daily-summary");
  });

  it("asks for no time until it is ticked", () => {
    const onSummaryTime = vi.fn();

    render(
      <DailySummary
        onSummaryTime={onSummaryTime}
        summaryTime={null}
        summaryZone={null}
      />,
    );

    expect(screen.queryByLabelText(/^at/u)).toBeNull();

    fireEvent.click(screen.getByRole("checkbox"));

    expect(onSummaryTime).toHaveBeenCalledExactlyOnceWith("08:00");
  });

  it("offers the time it had when it is ticked again", () => {
    const onSummaryTime = vi.fn();
    const properties = { onSummaryTime, summaryZone: "Asia/Tokyo" };
    const { rerender } = render(
      <DailySummary
        {...properties}
        summaryTime="21:15"
      />,
    );

    rerender(
      <DailySummary
        {...properties}
        summaryTime={null}
      />,
    );
    fireEvent.click(screen.getByRole("checkbox"));

    expect(onSummaryTime).toHaveBeenCalledExactlyOnceWith("21:15");
  });

  it("takes another time, and none once it is off", () => {
    const onSummaryTime = vi.fn();

    render(
      <DailySummary
        onSummaryTime={onSummaryTime}
        summaryTime="08:00"
        summaryZone="Asia/Tokyo"
      />,
    );

    fireEvent.change(screen.getByLabelText(/Asia\/Tokyo time/u), {
      target: { value: "21:15" },
    });
    fireEvent.click(screen.getByRole("checkbox"));

    expect(onSummaryTime.mock.calls).toStrictEqual([["21:15"], [null]]);
  });
});
