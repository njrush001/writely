"use client";

import { RotateCcw, X } from "lucide-react";
import type { Goals } from "@/lib/types";
import { DEFAULT_GOALS } from "@/lib/types";


interface GoalsPopoverProps {
  goals: Goals;
  onChange: (next: Goals) => void;
  onClose: () => void;
}

interface GoalGroupConfig {
  key: keyof Goals;
  label: string;
  hint: string;
  options: { value: string; label: string; desc: string }[];
}

const GROUPS: GoalGroupConfig[] = [
  {
    key: "formality",
    label: "Formality",
    hint: "Controls how formal the suggestions sound.",
    options: [
      {
        value: "neutral",
        label: "Neutral",
        desc: "Balanced tone. Standard everyday writing.",
      },
      {
        value: "formal",
        label: "Formal",
        desc: "Expands contractions and prefers precise wording.",
      },
      {
        value: "informal",
        label: "Informal",
        desc: "Suggests relaxed, conversational words.",
      },
    ],
  },
  {
    key: "domain",
    label: "Domain",
    hint: "Adds wording tips for a type of writing.",
    options: [
      { value: "general", label: "General", desc: "Everyday writing with no special style." },
      { value: "business", label: "Business", desc: "Direct, professional wording for work." },
      { value: "academic", label: "Academic", desc: "Formal, precise wording for papers." },
    ],
  },
  {
    key: "audience",
    label: "Audience",
    hint: "Controls how technical the words can be.",
    options: [
      { value: "general", label: "General", desc: "Plain language for a broad readership." },
      { value: "knowledgeable", label: "Knowledgeable", desc: "Assumes some background knowledge." },
      { value: "expert", label: "Expert", desc: "Keeps technical terms and jargon." },
    ],
  },
];

export default function GoalsPopover({
  goals,
  onChange,
  onClose,
}: GoalsPopoverProps) {
  function resetToDefaults() {
    onChange({ ...DEFAULT_GOALS });
  }

  const isDefault =
    goals.formality === DEFAULT_GOALS.formality &&
    goals.domain === DEFAULT_GOALS.domain &&
    goals.audience === DEFAULT_GOALS.audience;

  return (
    <div
      id="goals-popover"
      className="goals-popover"
      role="dialog"
      aria-label="Writing goals"
    >
      <div className="goals-popover-head">
        <div>
          <p className="eyebrow">Tailor your feedback</p>
          <h2>Writing goals</h2>
          {!isDefault && (
            <p className="goals-custom-flag">
              Custom settings are active
            </p>
          )}
        </div>
        <button
          type="button"
          className="icon-btn icon-btn-sm"
          onClick={onClose}
          aria-label="Close writing goals"
        >
          <X size={16} />
        </button>
      </div>

      <p className="goals-intro">
        Suggestions adapt to your goals as you write.
      </p>

      <div className="goal-groups">
        {GROUPS.map((group) => (
          <fieldset className="goal-group" key={group.key}>
            <legend>{group.label}</legend>
            <div className="goal-options">
              {group.options.map((option) => {
                const isActive = goals[group.key] === option.value;
                return (
                  <button
                    key={option.value}
                    type="button"
                    className={`goal-option ${isActive ? "is-active" : ""}`}
                    aria-pressed={isActive}
                    onClick={() =>
                      onChange({ ...goals, [group.key]: option.value } as Goals)
                    }
                  >
                    <span className="goal-opt-label">{option.label}</span>
                    {isActive && (
                      <span className="goal-opt-desc">{option.desc}</span>
                    )}
                  </button>
                );
              })}
            </div>
            <p className="goal-hint">{group.hint}</p>
          </fieldset>
        ))}
      </div>

      {!isDefault && (
        <button
          type="button"
          className="goal-reset"
          onClick={resetToDefaults}
          aria-label="Reset goals to defaults"
        >
          <RotateCcw size={13} aria-hidden="true" />
          Reset to defaults
        </button>
      )}
    </div>
  );
}
