import {
  toPathKey,
  withOpen,
} from "../../../../hooks/use-open-paths/use-open-paths.utilities";

import type { LevelQuery } from "../../../../../../graphql/generated/operations";
import type { HeadingEntry, UseHeadingsProperties } from "./use-headings.types";

// 🌎 Public Functions

/** Each heading with its path, whether it is open, and what toggles it. */
export function toHeadingEntries(
  headings: LevelQuery["level"]["headings"] | undefined,
  level: Pick<UseHeadingsProperties, "onChange" | "path" | "value">,
): HeadingEntry[] {
  const { onChange, path, value } = level;

  return (headings ?? []).map((heading) => {
    const opened = [...path, heading.filter];

    return {
      heading,
      isOpen: value.open?.[toPathKey(opened)] !== undefined,
      onOpenChange: (isOpen: boolean): void => {
        onChange(withOpen(value, opened, isOpen), {
          replace: true,
          resetScroll: false,
        });
      },
      path: opened,
    };
  });
}

// 🔏 Private Functions
