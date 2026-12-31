import { Link } from "@tanstack/react-router";

import { Badge } from "@codebase/presentation";

import { toLibrarySearch } from "../../../library-page/library-page.utilities";

import { useReaderHeader } from "./hooks/use-reader-header/use-reader-header";

import type { ReaderText } from "../../reader.types";
import type { ReactNode } from "react";

// 🔖 Type

/**
 * The properties ReaderHeader accepts.
 */
export interface ReaderHeaderProperties {
  className?: string;
  text: ReaderText;
}

// 🧩 Component

/**
 * The subheader beneath a text's title: its author and parent work, then its
 * era, dates, and other characteristics, all centered.
 */
export function ReaderHeader(
  properties: Readonly<ReaderHeaderProperties>,
): ReactNode {
  const { className, text } = properties;
  const { author, parentText } = text;

  // 🪝 Hooks
  const { describeFacts } = useReaderHeader();

  // 🏗 Setup
  const facts = describeFacts(text);

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🏁 Early Returns

  // 🎨 Markup
  return (
    <div
      className={className}
      data-testid="reader-header"
    >
      <div className="space-y-2 text-center">
        <p className="text-sm text-muted-foreground">
          <Link
            className="underline"
            search={toLibrarySearch(author.name)}
            to="/library"
          >
            {author.name}
          </Link>
          {parentText === null ? null : (
            <>
              {" · "}
              <Link
                className="underline"
                params={{ slug: parentText.slug }}
                to="/texts/$slug"
              >
                {parentText.title}
              </Link>
            </>
          )}
        </p>
        {facts.length === 0 ? null : (
          <ul
            aria-label="About this text"
            className="flex flex-wrap justify-center gap-2"
          >
            {facts.map(({ label, value }) => (
              <li key={label}>
                <Badge variant="outline">
                  <span className="text-muted-foreground">{label}</span>
                  {value}
                </Badge>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
