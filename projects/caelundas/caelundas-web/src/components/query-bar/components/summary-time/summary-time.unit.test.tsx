import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { SummaryTime } from "./summary-time";

/** Renders the field, with what it tells of. */
function draw(): {
  field: HTMLElement;
  onTime: ReturnType<typeof vi.fn>;
  unmount: () => void;
} {
  const onTime = vi.fn();
  const { unmount } = render(
    <SummaryTime
      onTime={onTime}
      time="08:00"
      zone="Asia/Tokyo"
    />,
  );

  return {
    field: screen.getByLabelText("Time of the daily summary"),
    onTime,
    unmount,
  };
}

describe(SummaryTime, () => {
  it("applies its class name", () => {
    render(
      <SummaryTime
        className="summary-time"
        onTime={vi.fn()}
        time="08:00"
        zone="Asia/Tokyo"
      />,
    );

    expect(screen.getByTestId("summary-time").className).toBe("summary-time");
    expect(screen.getByText("Asia/Tokyo time")).toBeDefined();
  });

  it("tells of a time once, when it is left and not while it is typed", () => {
    const { field, onTime } = draw();

    fireEvent.change(field, { target: { value: "02:00" } });
    fireEvent.change(field, { target: { value: "21:15" } });

    expect(onTime).not.toHaveBeenCalled();

    fireEvent.blur(field);

    expect(onTime).toHaveBeenCalledExactlyOnceWith("21:15");
  });

  it("tells of a time on Enter", () => {
    const { field, onTime } = draw();

    fireEvent.change(field, { target: { value: "21:15" } });
    fireEvent.keyDown(field, { key: "Tab" });

    expect(onTime).not.toHaveBeenCalled();

    fireEvent.keyDown(field, { key: "Enter" });

    expect(onTime).toHaveBeenCalledExactlyOnceWith("21:15");
  });

  it("tells of a time when it is taken away unleft, and once if it was left", () => {
    const open = draw();
    fireEvent.change(open.field, { target: { value: "21:15" } });
    open.unmount();

    expect(open.onTime).toHaveBeenCalledExactlyOnceWith("21:15");

    const left = draw();
    fireEvent.change(left.field, { target: { value: "21:15" } });
    fireEvent.blur(left.field);
    left.unmount();

    expect(left.onTime).toHaveBeenCalledExactlyOnceWith("21:15");
  });

  it("goes back to the time set when the one entered is unfinished", () => {
    const { field, onTime } = draw();

    fireEvent.change(field, { target: { value: "" } });
    fireEvent.blur(field);

    expect(onTime).not.toHaveBeenCalled();
    expect(field).toHaveProperty("value", "08:00");
  });
});
