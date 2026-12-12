import { Link } from "@tanstack/react-router";

import { useLibraryAuthorCard } from "../../../../../../../../../../hooks/use-library-author-card/use-library-author-card";
import { JOINED_FIELD } from "../../../../../../../../../../hooks/use-library-author-card/use-library-author-card.constants";
import { LibraryHighlight } from "../../../library-highlight/library-highlight";

import type { LibraryTextRow } from "../../../../../../../../library-page.types";
import type { ReactNode } from "react";

// 🔖 Type

/**
 * Properties for the LibraryTextLink component.
 */
export interface LibraryTextLinkProperties {
  className?: string;
  row: LibraryTextRow;
}

// 🧩 Component

/**
 * A Text in an Author card as one link into the Reader,
 * showing its title and its line and word counts.
 */
export function LibraryTextLink(
  properties: Readonly<LibraryTextLinkProperties>,
): ReactNode {
  const { className, row } = properties;
  const { matches, text } = row;

  // 🪝 Hooks
  const { attributeLine, countsOf } = useLibraryAuthorCard();

  // 🏗 Setup
  const attributes = attributeLine(row);
  const counts = countsOf(text);

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🏁 Early Returns

  // 🎨 Markup
  return (
    <div
      className={className}
      data-testid="library-text-link"
    >
      <Link
        className="block px-4 py-2 hover:bg-muted/50"
        params={{ slug: text.slug }}
        to="/texts/$slug"
      >
        <LibraryHighlight
          className="block break-words text-sm"
          field="title"
          matches={matches}
          value={text.title}
        />
        <span className="block text-xs text-muted-foreground">{counts}</span>
        {attributes.value === "" ? null : (
          <LibraryHighlight
            className="block text-xs text-muted-foreground"
            field={JOINED_FIELD}
            matches={attributes.matches}
            value={attributes.value}
          />
        )}
      </Link>
    </div>
  );
}
