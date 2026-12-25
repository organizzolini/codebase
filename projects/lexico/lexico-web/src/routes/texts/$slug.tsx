import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useRef as useReference } from "react";

import { Spinner, useSidebar } from "@codebase/presentation";

import { Reader } from "../../components/reader/reader";
import { readerSearchSchema } from "../../components/reader/reader.constants";
import {
  failNotFound,
  getText,
} from "../../components/reader/reader.utilities";

import type { ReaderSearch } from "../../components/reader/reader.types";
import type { ReactNode } from "react";

// 🧭 Route

/** Reads one text line by line, from the line a URL names. */
export const Route = createFileRoute("/texts/$slug")({
  component: SlugPage,
  head: ({ loaderData }) => {
    const work =
      loaderData === undefined
        ? "a Latin text"
        : `${loaderData.title} by ${loaderData.author.name}`;

    return {
      meta: [
        {
          title:
            loaderData === undefined
              ? "Lexico - Reader"
              : `Lexico - ${loaderData.author.name}: ${loaderData.title}`,
        },
        {
          content: `Read ${work} in Latin, line by line, with every word a click away from its dictionary entry`,
          name: "description",
        },
      ],
    };
  },
  loader: async ({
    abortController: { signal },
    deps,
    params: parameters,
  }: {
    abortController: AbortController;
    deps: ReaderSearch;
    params: { slug: string };
  }) =>
    (await getText({ line: deps.line, slug: parameters.slug }, signal)) ??
    failNotFound(),
  loaderDeps: ({ search }: { search: ReaderSearch }) => ({ line: search.line }),
  pendingComponent: TextPending,
  validateSearch: readerSearchSchema,
});

// 🧩 Component

/**
 * The reader page on a neutral surface, which collapses the application
 * sidebar while it is open and starts over whenever the route opens another text.
 */
function SlugPage(): ReactNode {
  const text = Route.useLoaderData();
  const { line } = Route.useSearch();

  // 🪝 Hooks
  const { open, setOpen } = useSidebar();
  const sidebar = useReference({ open, setOpen });

  // 🏗 Setup

  // 💪 Handlers

  // ♻️ Lifecycle
  useEffect(() => {
    sidebar.current = { open, setOpen };
  });
  // The page reads best without the navigation beside it, so it folds the
  // sidebar away on arrival and puts it back as the reader leaves.
  useEffect(() => {
    const wasOpen = sidebar.current.open;

    sidebar.current.setOpen(false);

    return (): void => {
      sidebar.current.setOpen(wasOpen);
    };
  }, [sidebar]);

  // 🏁 Early Returns

  // 🎨 Markup
  return (
    // A warm paper surface in the light theme and the neutral near-black
    // background in the dark one, so the page follows the theme on <html>.
    <section className="-m-4 grid min-h-svh grid-cols-[minmax(0,1fr)_auto] content-start items-start gap-y-4 bg-amber-50 p-4 text-foreground md:-ml-2 md:pl-2 dark:bg-background">
      <h1 className="mx-auto w-full max-w-4xl text-center text-3xl font-bold">
        {text.title}
        <span className="sr-only"> by {text.author.name}</span>
      </h1>
      <Reader
        key={text.slug}
        className="contents"
        line={line}
        text={text}
      />
    </section>
  );
}

// 🧩 Component

/**
 * What the page shows while its first read is slow.
 */
function TextPending(): ReactNode {
  return (
    <section className="flex justify-center p-8 max-md:pt-10">
      <h1 className="sr-only">Reader</h1>
      <Spinner />
    </section>
  );
}
