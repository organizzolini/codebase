import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { GroupBaseButton } from "./group-base-button";

describe(GroupBaseButton, () => {
  it("writes the grouping selected from its menu", async () => {
    expect.hasAssertions();

    const onValueChange = vi.fn<(value: string[]) => void>();
    render(
      <GroupBaseButton
        hint={undefined}
        items={[{ label: "Type", value: "type" }]}
        onValueChange={onValueChange}
        value={[]}
      />,
    );
    fireEvent.click(screen.getByRole("button", { name: "Group" }));
    fireEvent.click(await screen.findByText("Type"));

    expect(onValueChange).toHaveBeenCalledWith(["type"]);
  });
});
