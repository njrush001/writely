"use client";

import { FileText, Plus, Target, X } from "lucide-react";
import Brand from "./Brand";
import type { WritingDocument } from "@/lib/documents";
import { countWords } from "@/lib/metrics";
import { GOAL_LABELS, type Goals } from "@/lib/types";

interface SidebarProps {
  docs: WritingDocument[];
  activeId: string;
  goals: Goals;
  open: boolean;
  onClose: () => void;
  onOpenDoc: (id: string) => void;
  onNewDoc: () => void;
  onOpenGoals: () => void;
  onDeleteDoc: (id: string) => void;
}

export default function Sidebar({
  docs,
  activeId,
  goals,
  open,
  onClose,
  onOpenDoc,
  onNewDoc,
  onOpenGoals,
  onDeleteDoc,
}: SidebarProps) {
  const recentDocs = [...docs].sort((a, b) => b.updatedAt - a.updatedAt);

  return (
    <>
      <button
        type="button"
        className={`sidebar-backdrop ${open ? "is-open" : ""}`}
        onClick={onClose}
        aria-label="Close documents panel"
        tabIndex={-1}
      />
      <aside
        id="documents-sidebar"
        className={`sidebar ${open ? "is-open" : ""}`}
        aria-label="Documents"
      >
        <div className="sidebar-head">
          <Brand />
          <button
            type="button"
            className="icon-btn sidebar-close"
            onClick={onClose}
            aria-label="Close documents panel"
          >
            <X size={18} />
          </button>
        </div>

        <button type="button" className="new-doc-btn" onClick={onNewDoc}>
          <span className="new-doc-icon">
            <Plus size={17} />
          </span>
          <span>New document</span>
        </button>

        <div className="sidebar-section">
          <p className="sidebar-label">Recents</p>
          <nav className="doc-list" aria-label="Recent documents">
            {recentDocs.map((doc) => {
              const label = doc.title.trim() || "Untitled document";
              const isActive = doc.id === activeId;
              const words = countWords(doc.content);
              const isLast = docs.length <= 1;
              return (
                <button
                  key={doc.id}
                  type="button"
                  className={`doc-item ${isActive ? "is-active" : ""}`}
                  onClick={() => onOpenDoc(doc.id)}
                  aria-current={isActive ? "page" : undefined}
                >
                  <span className="doc-icon">
                    <FileText size={16} />
                  </span>
                  <span className="doc-text">
                    <span className="doc-title">{label}</span>
                    <span className="doc-meta">
                      {words} {words === 1 ? "word" : "words"}
                    </span>
                  </span>
                  <div className="doc-actions">
                    {isActive && (
                      <span className="doc-active-dot" aria-hidden="true" />
                    )}
                    {!isLast && (
                      <button
                        type="button"
                        className="doc-delete-btn"
                        onClick={(event) => {
                          event.stopPropagation();
                          onDeleteDoc(doc.id);
                        }}
                        aria-label={`Delete ${label}`}
                        disabled={isLast}
                      >
                        <X size={12} />
                      </button>
                    )}
                  </div>
                </button>
              );
            })}
          </nav>
        </div>

        <div className="sidebar-spacer" />

        <button type="button" className="goal-summary" onClick={onOpenGoals}>
          <span className="goal-summary-icon">
            <Target size={17} />
          </span>
          <span className="goal-summary-copy">
            <span className="goal-summary-title">Writing goals</span>
            <span className="goal-summary-meta">
              {GOAL_LABELS.domain[goals.domain].replace(" writing", "")} ·{" "}
              {GOAL_LABELS.formality[goals.formality]}
            </span>
          </span>
        </button>

        <div className="profile">
          <span className="avatar" aria-hidden="true">
            MC
          </span>
          <span className="profile-copy">
            <span className="profile-name">Maya Chen</span>
            <span className="profile-plan">Personal workspace</span>
          </span>
        </div>
      </aside>
    </>
  );
}
