"use client";

import { useEffect, useMemo, useRef, type ReactNode, type RefObject, Fragment } from "react";
import { PenLine, Shield } from "lucide-react";
import type { WritingMetrics } from "@/lib/metrics";
import type { Issue } from "@/lib/types";

interface EditorPaneProps {
  title: string;
  content: string;
  issues: Issue[];
  selectedId: string | null;
  metrics: WritingMetrics;
  saveState: "saved" | "saving";
  onTitleChange: (value: string) => void;
  onContentChange: (value: string) => void;
  onSelectIssue: (issue: Issue | null) => void;
  textareaRef: RefObject<HTMLTextAreaElement | null>;
  overlayRef: RefObject<HTMLDivElement | null>;
  onScrollIssueIntoView: (issueId: string) => void;
}

function buildSegments(
  content: string,
  issues: Issue[],
  selectedId: string | null,
): ReactNode[] {
  const nodes: ReactNode[] = [];
  let cursor = 0;

  for (const issue of issues) {
    if (issue.start < cursor || issue.end > content.length) continue;
    if (issue.start > cursor) {
      nodes.push(
        <Fragment key={`text-${cursor}`}>
          {content.slice(cursor, issue.start)}
        </Fragment>,
      );
    }
    nodes.push(
      <mark
        key={issue.id}
        data-issue-id={issue.id}
        tabIndex={-1}
        className={`issue issue-${issue.category} ${
          issue.id === selectedId ? "is-selected" : ""
        }`}
        aria-label={issue.rule}
      >
        {content.slice(issue.start, issue.end)}
      </mark>,
    );
    cursor = issue.end;
  }

  if (cursor < content.length) {
    nodes.push(
      <Fragment key={`text-${cursor}`}>{content.slice(cursor)}</Fragment>,
    );
  }

  nodes.push(
    <span key="overlay-end" className="overlay-end">
      {"\u200b"}
    </span>,
  );

  return nodes;
}

export default function EditorPane({
  title,
  content,
  issues,
  selectedId,
  metrics,
  saveState,
  onTitleChange,
  onContentChange,
  onSelectIssue,
  textareaRef,
  overlayRef,
  onScrollIssueIntoView,
}: EditorPaneProps) {
  const segments = useMemo(
    () => buildSegments(content, issues, selectedId),
    [content, issues, selectedId],
  );

  const caretGuideRef = useRef<HTMLDivElement>(null);
  const lastCaretPos = useRef<number>(-1);

  function syncSelectionFromCaret() {
    const el = textareaRef.current;
    if (!el) return;
    const { selectionStart, selectionEnd } = el;
    lastCaretPos.current = selectionStart;

    const issue =
      selectionStart === selectionEnd
        ? issues.find(
            (item) => selectionStart > item.start && selectionStart < item.end,
          ) ??
          issues.find(
            (item) => selectionStart >= item.start && selectionStart <= item.end,
          )
        : issues.find(
            (item) => selectionStart >= item.start && selectionEnd <= item.end,
          );

    onSelectIssue(issue ?? null);
    updateCaretGuide(el);
  }

  function updateCaretGuide(el: HTMLTextAreaElement) {
    const guide = caretGuideRef.current;
    if (!guide) return;
    if (el.selectionStart === el.selectionEnd) {
      guide.classList.remove("is-visible");
      return;
    }
    const rect = el.getBoundingClientRect();
    const charWidth = rect.width / Math.max(1, el.value.length);
    const x = rect.left + el.selectionStart * charWidth;
    guide.style.left = `${x}px`;
    guide.classList.add("is-visible");
  }

  function handleOverlayClick(event: React.MouseEvent<HTMLDivElement>) {
    const target = event.target as HTMLElement;
    const mark = target.closest("[data-issue-id]");
    if (!mark) {
      onSelectIssue(null);
      return;
    }
    const issueId = mark.getAttribute("data-issue-id");
    if (!issueId) return;
    const issue = issues.find((item) => item.id === issueId);
    onSelectIssue(issue ?? null);
    onScrollIssueIntoView(issueId);
  }

  useEffect(() => {
    const el = textareaRef.current;
    if (!el || !selectedId) return;
    const mark = overlayRef.current?.querySelector<HTMLElement>(
      `[data-issue-id="${selectedId}"]`,
    );
    mark?.scrollIntoView({ block: "center", behavior: "smooth" });
  }, [selectedId, overlayRef, textareaRef]);

  useEffect(() => {
    const el = textareaRef.current;
    if (!el) return;
    const observer = new ResizeObserver(() => updateCaretGuide(el));
    observer.observe(el);
    return () => observer.disconnect();
  }, [textareaRef]);

  return (
    <section className="editor-pane" aria-label="Document editor">
      <div className="document-sheet">
        <div className="sheet-topline">
          <span className="sheet-label">
            <PenLine size={14} />
            Draft
          </span>
          <span
            className={`save-pill ${saveState === "saving" ? "is-saving" : ""}`}
            role="status"
          >
            <span className="save-dot" aria-hidden="true" />
            {saveState === "saving" ? "Saving…" : "All changes saved"}
          </span>
        </div>

        <input
          id="document-title"
          className="title-input"
          value={title}
          onChange={(event) => onTitleChange(event.target.value)}
          placeholder="Untitled document"
          aria-label="Document title"
          maxLength={100}
          autoComplete="off"
          spellCheck={false}
        />

        <div className="editor-shell">
          <div
            className="editor-overlay"
            ref={overlayRef}
            aria-hidden="true"
            onClick={handleOverlayClick}
          >
            {segments}
          </div>
          <textarea
            ref={textareaRef}
            className="editor-input"
            value={content}
            onChange={(event) => onContentChange(event.target.value)}
            onClick={syncSelectionFromCaret}
            onKeyUp={syncSelectionFromCaret}
            onScroll={syncSelectionFromCaret}
            placeholder="Start writing, or paste your text here…"
            aria-label="Document text"
            spellCheck={false}
            autoCorrect="off"
            autoCapitalize="off"
            wrap="soft"
            rows={1}
          />
          <div
            ref={caretGuideRef}
            className="caret-guide"
            aria-hidden="true"
          />
        </div>

        <div className="editor-meta">
          <div className="meta-stats">
            <span>
              <strong>{metrics.words}</strong>{" "}
              {metrics.words === 1 ? "word" : "words"}
            </span>
            <span className="meta-sep" aria-hidden="true" />
            <span>
              <strong>{metrics.characters}</strong> characters
            </span>
            <span className="meta-sep" aria-hidden="true" />
            <span>
              <strong>{metrics.readingMinutes}</strong> min read
            </span>
          </div>
          <span className="privacy-note">
            <Shield size={13} aria-hidden="true" />
            Checked on this device
          </span>
        </div>
      </div>
    </section>
  );
}
