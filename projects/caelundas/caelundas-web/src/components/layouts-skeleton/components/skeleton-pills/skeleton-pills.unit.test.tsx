import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { SkeletonPills } from "./skeleton-pills";

describe(SkeletonPills, () => {
  it("applies its class name", () => {
    render(<SkeletonPills className="skeleton-pills" />);

    expect(screen.getByTestId("skeleton-pills").className).toBe(
      "skeleton-pills",
    );
  });

  it("draws three pills, unannounced as the skeleton around them is", () => {
    render(<SkeletonPills />);

    expect(screen.getByTestId("skeleton-pills").children).toHaveLength(3);
    expect(screen.queryByRole("status")).toBeNull();
  });
});
