import { useEffect, useRef, useState } from "react";

import { Button } from "@codebase/presentation";

import { LexemeSection } from "../lexeme-sections/components/lexeme-section/lexeme-section";

import { FormsOfKind } from "./components/forms-of-kind/forms-of-kind";
import { TABLE_KINDS } from "./lexeme-forms.constants";

import type { LoadLexemeForms } from "../../lexeme-card.types";
import type { FormsState } from "./lexeme-forms.types";
import type { ReactNode } from "react";

// 🔖 Type

/**
 * The properties LexemeForms accepts.
 */
export interface LexemeFormsProperties {
  className?: string;
  /** Leaves the label to screen readers, where a header says it. */
  isLabelHidden?: boolean;
  lexemeId: string;
  loadForms: LoadLexemeForms;
  partOfSpeech: string;
}

// 🧩 Component

/**
 * A lexeme's declension or conjugation, folded away until opened; its forms load on first open through the route's loader.
 */
export function LexemeForms(
  properties: Readonly<LexemeFormsProperties>,
): ReactNode {
  const { className, lexemeId, loadForms, partOfSpeech } = properties;
  const { isLabelHidden } = properties;

  // 🪝 Hooks
  const [isOpen, setIsOpen] = useState(false);
  const [state, setState] = useState<FormsState>({ status: "idle" });
  const loadingRef = useRef<AbortController>(undefined);

  // 🏗 Setup
  const tableKind = TABLE_KINDS[partOfSpeech];

  // 💪 Handlers
  /**
   * Asks for the forms, unless they are already loaded or on their way.
   */
  function load(): void {
    if (state.status === "loaded" || state.status === "loading") {
      return;
    }

    setState({ status: "loading" });
    loadingRef.current = new AbortController();
    loadForms(lexemeId, loadingRef.current.signal)
      .then((rows) => {
        setState({ rows, status: "loaded" });
      })
      .catch(() => {
        setState({ status: "error" });
      });
  }

  /**
   * Opens or closes the table, loading the forms on the way open.
   */
  function handleToggle(): void {
    setIsOpen(!isOpen);

    if (!isOpen) {
      load();
    }
  }

  // ♻️ Lifecycle
  useEffect(() => () => loadingRef.current?.abort(), []);

  // 🏁 Early Returns
  if (tableKind === undefined) {
    return undefined;
  }

  // 🎨 Markup
  return (
    <div
      className={className}
      data-testid="lexeme-forms"
    >
      <LexemeSection
        isLabelHidden={isLabelHidden}
        label={tableKind}
        onToggle={handleToggle}
        state={isOpen ? "open" : "closed"}
      >
        {state.status === "loading" && (
          <p className="pb-1 text-sm text-muted-foreground">Loading forms…</p>
        )}
        {state.status === "error" && (
          <div className="space-y-2 pb-1 text-sm">
            <p className="text-muted-foreground">
              The forms could not be loaded.
            </p>
            <Button
              onClick={load}
              size="sm"
              variant="outline"
            >
              Try again
            </Button>
          </div>
        )}
        {state.status === "loaded" && (
          <FormsOfKind
            partOfSpeech={partOfSpeech}
            rows={state.rows}
          />
        )}
      </LexemeSection>
    </div>
  );
}
