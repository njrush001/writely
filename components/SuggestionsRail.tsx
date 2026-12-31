"use client";

import {
  ArrowRight,
  BookPlus,
  Check,
  CheckCheck,
  Sparkles,
  X,
} from "lucide-react";
import {
  getScoreSummary,
  type WritingMetrics,
} from "@/lib/metrics";
import type { ToneResult } from "@/lib/tone";
import {
  CATEGORY_LABELS,
  type Category,
  type Issue,
  type Tab,
} from "@/lib/types";

export interface SuggestionCounts {
  all: number;
  correctness: number;
  clarity: number;
  delivery: number;
}

interface SuggestionsRailProps {
  hasText: boolean;
  metrics: WritingMetrics;
  issues: Issue[];
  filteredIssues: Issue[];
  tab: Tab;
  selectedId: string | null;
  tone: ToneResult;
  counts: SuggestionCounts;
  onTabChange: (tab: Tab) => void;
  onSelect: (issue: Issue) => void;
  onAccept: (issue: Issue) => void;
  onDismiss: (issue: Issue) => void;
  onAddToDictionary: (issue: Issue) => void;
  onAcceptAll: () => void;
  content: string;
  goals: { formality: string; audience: string };
}

const TABS: { id: Tab; label: string }[] = [
  { id: "all", label: "All" },
  { id: "correctness", label: "Correctness" },
  { id: "clarity", label: "Clarity" },
  { id: "delivery", label: "Delivery" },
];

const RING_RADIUS = 30;
const RING_CIRCUMFERENCE = 2 * Math.PI * RING_RADIUS;

function toneTip(
  toneName: string,
  formality: string,
  audience: string,
): string {
  if (toneName === "Friendly" && formality !== "formal") {
    return "Your warm tone helps build rapport. Keep personal touches, but make sure facts stay clear.";
  }
  if (toneName === "Confident" && formality !== "informal") {
    return "Strong, direct language works well here. Avoid overstatement — let the facts carry the weight.";
  }
  if (toneName === "Formal") {
    return "Polished and professional. Make sure every sentence earns its place — cut filler words.";
  }
  if (toneName === "Casual" && formality === "informal") {
    return "Relaxed and conversational. Good for informal writing. Check that you still hit your main points.";
  }
  if (toneName === "Tentative") {
    return "You hedge a lot. Remove words like “maybe” and “perhaps” to sound more direct and assured.";
  }
  if (audience === "general" && toneName !== "Casual") {
    return "A general audience reads best with plain language. Short sentences and everyday words help.";
  }
  if (formality === "formal" && toneName === "Casual") {
    return "Your tone is casual but your goals are formal. Lighten contractions and choose more precise words.";
  }
  if (formality === "informal" && toneName === "Formal") {
    return "Your tone is formal but your goals are informal. Try shorter sentences and everyday words.";
  }
  return "Your tone fits the writing. Keep an eye on clarity and cut any words that do not add meaning.";
}

function getScoreTitle(score: number, hasText: boolean): string {
  if (!hasText) return "A fresh page";
  if (score >= 90) return "Polished";
  if (score >= 75) return "Nearly there";
  if (score >= 50) return "Needs polish";
  return "Needs attention";
}

export default function SuggestionsRail({
  hasText,
  metrics,
  issues,
  filteredIssues,
  tab,
  selectedId,
  tone,
  counts,
  onTabChange,
  onSelect,
  onAccept,
  onDismiss,
  onAddToDictionary,
  onAcceptAll,
  content,
  goals,
}: SuggestionsRailProps) {
  const ringClass =
    metrics.score >= 88 ? "is-high" : metrics.score >= 70 ? "is-mid" : "is-low";
  const dashOffset =
    RING_CIRCUMFERENCE * (1 - Math.min(100, Math.max(0, metrics.score)) / 100);

  const filteredIsEmpty = filteredIssues.length === 0;
  const everythingIsClear = issues.length === 0;
  const activeCategory = tab === "all" ? null : (tab as Category);

  const emptyTitle = !hasText
    ? "Nothing to check yet"
    : everythingIsClear
      ? "You're all clear"
      : activeCategory
        ? `No ${CATEGORY_LABELS[activeCategory].toLowerCase()} issues`
        : "You're all clear";
  const emptyCopy = !hasText
    ? "Write or paste some text, and suggestions will appear here."
    : everythingIsClear
      ? "No open suggestions. Keep writing — we'll check as you go."
      : "Other suggestions are waiting in a different category.";

  return (
    <aside className="insights-rail" aria-label="Writing suggestions">
      <div className="score-card">
        <div
          className={`score-ring ${ringClass}`}
          role="img"
          aria-label={`Document score ${metrics.score} out of 100`}
        >
          <svg viewBox="0 0 72 72" aria-hidden="true">
            <circle className="ring-track" cx="36" cy="36" r={RING_RADIUS} />
            <circle
              className="ring-value"
              cx="36"
              cy="36"
              r={RING_RADIUS}
              strokeDasharray={RING_CIRCUMFERENCE}
              strokeDashoffset={dashOffset}
              transform="rotate(-90 36 36)"
            />
          </svg>
          <span className="score-number">{metrics.score}</span>
        </div>
        <div className="score-copy">
          <p className="eyebrow">Document score</p>
          <h2>{getScoreTitle(metrics.score, hasText)}</h2>
          <p className="score-note">
            {getScoreSummary(metrics.score, hasText)}
          </p>
        </div>
      </div>

      <div className="rail-tabs" role="tablist" aria-label="Filter suggestions">
        {TABS.map((item) => {
          const isActive = tab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              role="tab"
              aria-selected={isActive}
              className={`rail-tab ${isActive ? "is-active" : ""}`}
              onClick={() => onTabChange(item.id)}
            >
              {item.id !== "all" && (
                <span
                  className={`cat-dot dot-${item.id}`}
                  aria-hidden="true"
                />
              )}
              <span>{item.label}</span>
              <span className="tab-count">{counts[item.id]}</span>
            </button>
          );
        })}
      </div>

      <div className="list-head">
        <div className="list-head-title">
          <h2>{activeCategory ? CATEGORY_LABELS[activeCategory] : "Suggestions"}</h2>
          <span className="list-count">{filteredIssues.length}</span>
        </div>
        {filteredIssues.length > 0 && (
          <button type="button" className="accept-all" onClick={onAcceptAll}>
            <CheckCheck size={15} aria-hidden="true" />
            Accept all
          </button>
        )}
      </div>

      <div className="suggestion-list" key={tab}>
        {filteredIsEmpty ? (
          <div className="rail-empty">
            <span
              className={`empty-icon ${everythingIsClear && hasText ? "is-clear" : ""}`}
              aria-hidden="true"
            >
              {everythingIsClear && hasText ? (
                <Check size={24} />
              ) : (
                <Sparkles size={24} />
              )}
            </span>
            <h3>{emptyTitle}</h3>
            <p>{emptyCopy}</p>
          </div>
        ) : (
          filteredIssues.map((issue) => {
            const isSelected = issue.id === selectedId;
            const oldText = issue.original.trim() || "∅";
            const newText = issue.replacement.trim() || "∅";
            const contextStart = Math.max(0, issue.start - 35);
            const contextEnd = Math.min(content.length, issue.end + 35);
            const beforeSnippet =
              contextStart > 0
                ? content.slice(contextStart, issue.start)
                : "";
            const afterSnippet =
              contextEnd < content.length
                ? content.slice(issue.end, contextEnd)
                : "";
            return (
              <article
                key={issue.id}
                className={`issue-card cat-${issue.category} ${
                  isSelected ? "is-selected" : ""
                }`}
                onClick={() => onSelect(issue)}
              >
                <div className="issue-top">
                  <span
                    className={`cat-dot dot-${issue.category}`}
                    aria-hidden="true"
                  />
                  <span className="issue-rule">{issue.rule}</span>
                  {isSelected && (
                    <span className="issue-loc">
                      {issue.start + 1}–{issue.end}
                    </span>
                  )}
                </div>

                {beforeSnippet && (
                  <p className="issue-context issue-context-before">
                    …{beforeSnippet.trim()}
                  </p>
                )}

                <div className="diff">
                  <span className="diff-old">{oldText}</span>
                  <ArrowRight
                    size={14}
                    className="diff-arrow"
                    aria-hidden="true"
                  />
                  <span className="diff-new">{newText}</span>
                </div>

                {afterSnippet && (
                  <p className="issue-context issue-context-after">
                    {afterSnippet.trim()}…
                  </p>
                )}

                <p className="issue-message">{issue.message}</p>

                <div className="issue-actions">
                  <button
                    type="button"
                    className="btn-accept"
                    onClick={(event) => {
                      event.stopPropagation();
                      onAccept(issue);
                    }}
                  >
                    <Check size={15} aria-hidden="true" />
                    Accept
                  </button>
                  {issue.rule === "Spelling" && (
                    <button
                      type="button"
                      className="btn-dismiss"
                      title="Add to dictionary"
                      aria-label={`Add “${oldText}” to dictionary`}
                      onClick={(event) => {
                        event.stopPropagation();
                        onAddToDictionary(issue);
                      }}
                    >
                      <BookPlus size={15} aria-hidden="true" />
                      Dictionary
                    </button>
                  )}
                  <button
                    type="button"
                    className="btn-dismiss"
                    onClick={(event) => {
                      event.stopPropagation();
                      onDismiss(issue);
                    }}
                  >
                    <X size={15} aria-hidden="true" />
                    Dismiss
                  </button>
                </div>
              </article>
            );
          })
        )}
      </div>

      <div className="tone-card">
        <div className="tone-head">
          <span className="tone-icon" aria-hidden="true">
            <Sparkles size={14} />
          </span>
          <span className="eyebrow">Tone</span>
        </div>

        {tone.enoughText ? (
          <>
            <div className="tone-title-row">
              <h3>{tone.name}</h3>
              <span className="tone-confidence">
                {tone.confidence}% confidence
              </span>
            </div>
            <p className="tone-desc">{tone.description}</p>
            <div className="tone-bars">
              {tone.breakdown.map((slice) => (
                <div className="tone-row" key={slice.name}>
                  <span className="tone-name">{slice.name}</span>
                  <span className="tone-track">
                    <span
                      className={`tone-fill tone-fill-${slice.name.toLowerCase()}`}
                      style={{ width: `${slice.value}%` }}
                    />
                  </span>
                </div>
              ))}
            </div>
            <div className="tone-tip">
              <span className="tone-tip-label">Tip</span>
              <p className="tone-tip-text">{toneTip(tone.name, goals.formality, goals.audience)}</p>
            </div>
          </>
        ) : (
          <p className="tone-empty">{tone.description}</p>
        )}
      </div>
    </aside>
  );
}
