import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { AttributeIconsContext } from "../../../../../../../calendar-page/components/index-calendar/components/attribute-lead/attribute-lead-icons.constants";
import { CalendarSymbolsContext } from "../../../../../../../calendar-page/components/index-calendar/components/event-glyphs/calendar-symbols.constants";

import { EventGroupTimeline } from "./event-group-timeline";

describe(EventGroupTimeline, () => {
  it("applies its class name", () => {
    render(
      <EventGroupTimeline
        className="event-group-timeline"
        title="Moon"
      />,
    );

    expect(screen.getByTestId("event-group-timeline").className).toBe(
      "event-group-timeline",
    );
  });

  it("leads the name with its symbol", () => {
    render(
      <CalendarSymbolsContext value="emojis">
        <EventGroupTimeline title="Moon" />
      </CalendarSymbolsContext>,
    );

    expect(screen.getByTestId("attribute-lead").textContent).toBe("🌙");
    expect(screen.getByTestId("event-group-timeline").textContent).toContain(
      "Moon",
    );
  });

  it("tints the name with its group's color", () => {
    render(
      <EventGroupTimeline
        color="rgb(255, 0, 0)"
        title="Moon"
      />,
    );

    expect(screen.getByText("Moon").getAttribute("style")).toContain(
      "rgb(255, 0, 0) 32%",
    );
  });

  it("leaves an uncolored name plain", () => {
    render(<EventGroupTimeline title="Moon" />);

    expect(screen.getByText("Moon").getAttribute("style")).toBeNull();
  });

  it("mutes the name of the events with no value", () => {
    render(
      <EventGroupTimeline
        title="No Aspect"
        fallback
      />,
    );

    expect(screen.getByText("No Aspect").className).toContain(
      "text-muted-foreground",
    );
  });

  it("leads each name with a symbol of its own", () => {
    render(
      <AttributeIconsContext value={new Map([["attribute-1", "sun"]])}>
        <EventGroupTimeline
          attributeId="attribute-1"
          title="Unnamed"
        />
        <EventGroupTimeline
          icon="calendar"
          title="Other"
        />
      </AttributeIconsContext>,
    );

    expect(screen.getAllByTestId("attribute-lead")).toHaveLength(2);
  });

  it("draws a group as a toggle button with its caret inside", () => {
    const onToggle = vi.fn();

    render(
      <EventGroupTimeline
        onToggle={onToggle}
        title="Simple"
      />,
    );

    const pill = screen.getByRole("button", { name: "Simple" });

    expect(pill.getAttribute("aria-expanded")).toBe("true");
    expect(pill.querySelector("svg")).not.toBeNull();

    fireEvent.click(pill);

    expect(onToggle).toHaveBeenCalledTimes(1);
  });

  it("reports a closed group as collapsed", () => {
    render(
      <EventGroupTimeline
        onToggle={vi.fn()}
        title="Simple"
        collapsed
      />,
    );

    expect(
      screen
        .getByRole("button", { name: "Simple" })
        .getAttribute("aria-expanded"),
    ).toBe("false");
  });

  it("draws a leaf with no button or caret", () => {
    render(<EventGroupTimeline title="Moon" />);

    expect(screen.queryByRole("button")).toBeNull();
  });

  it("draws nothing for a lane with no name", () => {
    render(<EventGroupTimeline title="" />);

    expect(screen.queryByTestId("attribute-lead")).toBeNull();
    expect(screen.getByTestId("event-group-timeline").textContent).toBe("");
  });

  it("applies its class name to a lane with no name", () => {
    render(
      <EventGroupTimeline
        className="blank"
        title=""
      />,
    );

    expect(screen.getByTestId("event-group-timeline").className).toBe("blank");
  });
});
