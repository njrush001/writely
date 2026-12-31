"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Capacitor } from "@capacitor/core";
import { Clipboard } from "@capacitor/clipboard";
import { Directory, Filesystem } from "@capacitor/filesystem";
import { Share } from "@capacitor/share";
import {
  Check,
  Copy,
  Download,
  Menu,
  RefreshCw,
  SlidersHorizontal,
  Wand2,
} from "lucide-react";
import EditorPane from "./EditorPane";
import GoalsPopover from "./GoalsPopover";
import Sidebar from "./Sidebar";
import SuggestionsRail, {
  type SuggestionCounts,
} from "./SuggestionsRail";
import { checkText } from "@/lib/checker";
import { humanizeText } from "@/lib/humanizer";
import {
  DEFAULT_DOCUMENT_ID,
  SEED_DOCUMENTS,
  type WritingDocument,
} from "@/lib/documents";
import { getMetrics } from "@/lib/metrics";
import { detectTone } from "@/lib/tone";
import {
  DEFAULT_GOALS,
  issueKey,
  type Audience,
  type Domain,
  type Formality,
  type Goals,
  type Issue,
  type Tab,
} from "@/lib/types";

const STORAGE_KEY = "writely.workspace.v1";
const INITIAL_ISSUES = checkText(SEED_DOCUMENTS[0].content, DEFAULT_GOALS);

const FORMALITY_VALUES: Formality[] = ["neutral", "formal", "informal"];
const DOMAIN_VALUES: Domain[] = ["general", "business", "academic"];
const AUDIENCE_VALUES: Audience[] = ["general", "knowledgeable", "expert"];

function normalizeGoals(value: unknown): Goals {
  if (!value || typeof value !== "object") return { ...DEFAULT_GOALS };
  const record = value as Record<string, unknown>;
  return {
    formality: FORMALITY_VALUES.includes(record.formality as Formality)
      ? (record.formality as Formality)
      : DEFAULT_GOALS.formality,
    domain: DOMAIN_VALUES.includes(record.domain as Domain)
      ? (record.domain as Domain)
      : DEFAULT_GOALS.domain,
    audience: AUDIENCE_VALUES.includes(record.audience as Audience)
      ? (record.audience as Audience)
      : DEFAULT_GOALS.audience,
  };
}

function normalizeDocs(value: unknown): WritingDocument[] {
  if (!Array.isArray(value)) return [];
  const seen = new Set<string>();
  const docs: WritingDocument[] = [];
  for (const item of value) {
    if (!item || typeof item !== "object") continue;
    const record = item as Record<string, unknown>;
    if (
      typeof record.id !== "string" ||
      typeof record.title !== "string" ||
      typeof record.content !== "string" ||
      seen.has(record.id)
    ) {
      continue;
    }
    seen.add(record.id);
    docs.push({
      id: record.id,
      title: record.title.slice(0, 100),
      content: record.content,
      updatedAt:
        typeof record.updatedAt === "number" &&
        Number.isFinite(record.updatedAt)
          ? record.updatedAt
          : Date.now(),
    });
    if (docs.length >= 40) break;
  }
  return docs;
}

function normalizeDictionary(value: unknown): string[] {
  if (!Array.isArray(value)) return [];
  const seen = new Set<string>();
  const words: string[] = [];
  for (const item of value) {
    if (typeof item !== "string") continue;
    const word = item.trim().toLowerCase().slice(0, 60);
    if (!word || seen.has(word)) continue;
    seen.add(word);
    words.push(word);
    if (words.length >= 200) break;
  }
  return words;
}

function toBase64(text: string): string {
  const bytes = new TextEncoder().encode(text);
  let binary = "";
  for (let i = 0; i < bytes.length; i += 0x8000) {
    binary += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
  }
  return btoa(binary);
}

export default function WritingWorkspace() {
  const [docs, setDocs] = useState<WritingDocument[]>(SEED_DOCUMENTS);
  const [activeId, setActiveId] = useState(DEFAULT_DOCUMENT_ID);
  const [goals, setGoals] = useState<Goals>({ ...DEFAULT_GOALS });
  const [dictionary, setDictionary] = useState<string[]>([]);
  const [dismissed, setDismissed] = useState<Set<string>>(
    () => new Set<string>(),
  );
  const [selectedId, setSelectedId] = useState<string | null>(
    INITIAL_ISSUES[0]?.id ?? null,
  );
  const [tab, setTab] = useState<Tab>("all");
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [goalsOpen, setGoalsOpen] = useState(false);
  const [hydrated, setHydrated] = useState(false);
  const [saveState, setSaveState] = useState<"saved" | "saving">("saved");
  const [isChecking, setIsChecking] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  const toastTimer = useRef<number | null>(null);
  const recheckTimer = useRef<number | null>(null);
  const goalsAnchorRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const overlayRef = useRef<HTMLDivElement>(null);

  const activeDoc = docs.find((doc) => doc.id === activeId) ?? docs[0];
  const title = activeDoc?.title ?? "";
  const content = activeDoc?.content ?? "";
  const hasText = content.trim().length > 0;

  const rawIssues = useMemo(
    () => checkText(content, goals, dictionary),
    [content, goals, dictionary],
  );
  const activeIssues = useMemo(
    () => rawIssues.filter((issue) => !dismissed.has(issueKey(issue))),
    [rawIssues, dismissed],
  );
  const filteredIssues = useMemo(
    () =>
      tab === "all"
        ? activeIssues
        : activeIssues.filter((issue) => issue.category === tab),
    [activeIssues, tab],
  );
  const counts = useMemo<SuggestionCounts>(() => {
    const next: SuggestionCounts = {
      all: activeIssues.length,
      correctness: 0,
      clarity: 0,
      delivery: 0,
    };
    for (const issue of activeIssues) next[issue.category] += 1;
    return next;
  }, [activeIssues]);
  const metrics = useMemo(
    () => getMetrics(content, activeIssues),
    [content, activeIssues],
  );
  const tone = useMemo(() => detectTone(content), [content]);

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as {
          docs?: unknown;
          activeId?: unknown;
          goals?: unknown;
          dictionary?: unknown;
        };
        const storedDocs = normalizeDocs(parsed.docs);
        if (storedDocs.length > 0) {
          const nextGoals = normalizeGoals(parsed.goals);
          const nextDictionary = normalizeDictionary(parsed.dictionary);
          const nextActiveId =
            typeof parsed.activeId === "string" &&
            storedDocs.some((doc) => doc.id === parsed.activeId)
              ? parsed.activeId
              : storedDocs[0].id;
          const nextActiveDoc =
            storedDocs.find((doc) => doc.id === nextActiveId) ?? storedDocs[0];
          const firstIssue =
            checkText(nextActiveDoc.content, nextGoals, nextDictionary)[0] ?? null;
          setDocs(storedDocs);
          setActiveId(nextActiveId);
          setGoals(nextGoals);
          setDictionary(nextDictionary);
          setDismissed(new Set());
          setTab("all");
          setSelectedId(firstIssue?.id ?? null);
        }
      }
    } catch {
      // Keep the starter documents when saved data cannot be read.
    }
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    const timer = window.setTimeout(() => {
      try {
        window.localStorage.setItem(
          STORAGE_KEY,
          JSON.stringify({ docs, activeId, goals, dictionary }),
        );
      } catch {
        // The workspace still works when storage is unavailable.
      }
      setSaveState("saved");
    }, 420);
    return () => window.clearTimeout(timer);
  }, [docs, activeId, goals, dictionary, hydrated]);

  useEffect(() => {
    return () => {
      if (toastTimer.current) window.clearTimeout(toastTimer.current);
      if (recheckTimer.current) window.clearTimeout(recheckTimer.current);
    };
  }, []);

  useEffect(() => {
    if (selectedId && !activeIssues.some((issue) => issue.id === selectedId)) {
      setSelectedId(null);
    }
  }, [activeIssues, selectedId]);

  useEffect(() => {
    if (!goalsOpen) return;
    function handlePointerDown(event: PointerEvent) {
      if (
        goalsAnchorRef.current &&
        !goalsAnchorRef.current.contains(event.target as Node)
      ) {
        setGoalsOpen(false);
      }
    }
    document.addEventListener("pointerdown", handlePointerDown);
    return () => document.removeEventListener("pointerdown", handlePointerDown);
  }, [goalsOpen]);

  useEffect(() => {
    if (!sidebarOpen && !goalsOpen) return;
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setSidebarOpen(false);
        setGoalsOpen(false);
      }
    }
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [sidebarOpen, goalsOpen]);

  function showToast(message: string) {
    setToast(message);
    if (toastTimer.current) window.clearTimeout(toastTimer.current);
    toastTimer.current = window.setTimeout(() => setToast(null), 2400);
  }

  function updateActive(
    patch: Partial<Pick<WritingDocument, "title" | "content">>,
  ) {
    setDocs((prev) =>
      prev.map((doc) =>
        doc.id === activeId
          ? { ...doc, ...patch, updatedAt: Date.now() }
          : doc,
      ),
    );
    setSaveState("saving");
  }

  function handleTitleChange(value: string) {
    updateActive({ title: value });
  }

  function handleContentChange(value: string) {
    updateActive({ content: value });
  }

  function openDoc(id: string) {
    const doc = docs.find((item) => item.id === id);
    if (!doc) return;
    const firstIssue = checkText(doc.content, goals, dictionary)[0] ?? null;
    setActiveId(id);
    setDismissed(new Set());
    setTab("all");
    setSelectedId(firstIssue?.id ?? null);
    setSidebarOpen(false);
  }

  function deleteDoc(id: string) {
    if (docs.length <= 1) {
      showToast("Keep at least one document");
      return;
    }
    if (id === activeId) {
      const remaining = docs.filter((d) => d.id !== id);
      const nextId = remaining[0].id;
      setDocs((prev) => prev.filter((d) => d.id !== id));
      setActiveId(nextId);
      setDismissed(new Set());
      setSelectedId(null);
      setTab("all");
      const firstIssue = checkText(remaining[0].content, goals, dictionary)[0] ?? null;
      setSelectedId(firstIssue?.id ?? null);
    } else {
      setDocs((prev) => prev.filter((d) => d.id !== id));
    }
    setSaveState("saving");
    showToast("Document deleted");
  }

  function newDocument() {
    const now = Date.now();
    const doc: WritingDocument = {
      id: `doc-${now.toString(36)}-${Math.random().toString(36).slice(2, 6)}`,
      title: "",
      content: "",
      updatedAt: now,
    };
    setDocs((prev) => [doc, ...prev]);
    setActiveId(doc.id);
    setDismissed(new Set());
    setSelectedId(null);
    setTab("all");
    setSidebarOpen(false);
    setGoalsOpen(false);
    setSaveState("saving");
    window.setTimeout(
      () => document.getElementById("document-title")?.focus(),
      60,
    );
  }

  function handleTabChange(nextTab: Tab) {
    setTab(nextTab);
    const scoped =
      nextTab === "all"
        ? activeIssues
        : activeIssues.filter((issue) => issue.category === nextTab);
    setSelectedId(scoped[0]?.id ?? null);
  }

  function scrollToIssue(issueId: string) {
    window.requestAnimationFrame(() => {
      const mark = overlayRef.current?.querySelector<HTMLElement>(
        `[data-issue-id="${issueId}"]`,
      );
      mark?.scrollIntoView({ block: "center", behavior: "smooth" });
    });
  }

  function handleCardSelect(issue: Issue) {
    setSelectedId(issue.id);
    scrollToIssue(issue.id);
  }

  function handleEditorSelect(issue: Issue | null) {
    if (!issue) {
      setSelectedId(null);
      return;
    }
    setSelectedId(issue.id);
    setTab(issue.category);
  }

  function acceptIssue(issue: Issue) {
    if (content.slice(issue.start, issue.end) !== issue.original) return;
    const nextContent =
      content.slice(0, issue.start) +
      issue.replacement +
      content.slice(issue.end);
    updateActive({ content: nextContent });

    const nextIssues = checkText(nextContent, goals, dictionary).filter(
      (item) => !dismissed.has(issueKey(item)),
    );
    const scoped =
      tab === "all"
        ? nextIssues
        : nextIssues.filter((item) => item.category === tab);
    const nextSelected =
      scoped.find((item) => item.start >= issue.start) ??
      scoped[scoped.length - 1] ??
      null;
    setSelectedId(nextSelected?.id ?? null);
  }

  function dismissIssue(issue: Issue) {
    const nextDismissed = new Set(dismissed);
    nextDismissed.add(issueKey(issue));
    setDismissed(nextDismissed);

    const remaining = rawIssues.filter(
      (item) => !nextDismissed.has(issueKey(item)),
    );
    const scoped =
      tab === "all"
        ? remaining
        : remaining.filter((item) => item.category === tab);
    const nextSelected =
      scoped.find((item) => item.start > issue.start) ??
      scoped[scoped.length - 1] ??
      null;
    setSelectedId(nextSelected?.id ?? null);
  }

  function humanize() {
    if (!hasText) {
      showToast("Write some text first");
      return;
    }
    const nextContent = humanizeText(content, goals);
    if (nextContent === content) {
      showToast("This text already reads naturally");
      return;
    }
    updateActive({ content: nextContent });
    setDismissed(new Set());
    const nextIssues = checkText(nextContent, goals, dictionary);
    setTab("all");
    setSelectedId(nextIssues[0]?.id ?? null);
    showToast("Text humanized");
  }

  function addToDictionary(issue: Issue) {
    const word = issue.original.trim().toLowerCase();
    if (!word) return;
    setDictionary((prev) => (prev.includes(word) ? prev : [...prev, word]));
    if (dismissed.has(issueKey(issue))) {
      const nextDismissed = new Set(dismissed);
      nextDismissed.delete(issueKey(issue));
      setDismissed(nextDismissed);
    }
    setSaveState("saving");
    showToast(`“${word}” added to your dictionary`);
  }

  function acceptAll() {
    const targets = [...filteredIssues].sort((a, b) => b.start - a.start);
    if (targets.length === 0) return;

    let nextContent = content;
    let applied = 0;
    for (const issue of targets) {
      if (nextContent.slice(issue.start, issue.end) !== issue.original) {
        continue;
      }
      nextContent =
        nextContent.slice(0, issue.start) +
        issue.replacement +
        nextContent.slice(issue.end);
      applied += 1;
    }
    if (applied === 0) return;

    updateActive({ content: nextContent });
    const nextIssues = checkText(nextContent, goals, dictionary).filter(
      (item) => !dismissed.has(issueKey(item)),
    );
    const scoped =
      tab === "all"
        ? nextIssues
        : nextIssues.filter((item) => item.category === tab);
    setSelectedId(scoped[0]?.id ?? null);
    showToast(`${applied} suggestion${applied === 1 ? "" : "s"} applied`);
  }

  function handleGoalsChange(next: Goals) {
    setGoals(next);
    setSaveState("saving");
    const nextIssues = checkText(content, next, dictionary).filter(
      (item) => !dismissed.has(issueKey(item)),
    );
    const scoped =
      tab === "all"
        ? nextIssues
        : nextIssues.filter((item) => item.category === tab);
    setSelectedId(scoped[0]?.id ?? null);
  }

  function recheck() {
    if (isChecking) return;
    setIsChecking(true);
    setDismissed(new Set());
    const scoped =
      tab === "all"
        ? rawIssues
        : rawIssues.filter((item) => item.category === tab);
    setSelectedId(scoped[0]?.id ?? null);
    if (recheckTimer.current) window.clearTimeout(recheckTimer.current);
    recheckTimer.current = window.setTimeout(() => {
      setIsChecking(false);
      showToast("Suggestions refreshed");
    }, 520);
  }

  async function handleCopy() {
    if (!content) {
      showToast("Nothing to copy yet");
      return;
    }
    try {
      if (Capacitor.isNativePlatform()) {
        await Clipboard.write({ string: content });
      } else {
        await navigator.clipboard.writeText(content);
      }
      showToast("Copied to clipboard");
    } catch {
      showToast(
        "Could not access the clipboard. Select the text and copy it instead.",
      );
    }
  }

  async function handleExport() {
    const displayTitle = title.trim() || "Untitled document";
    const safeTitle =
      displayTitle
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-+|-+$/g, "") || "untitled-document";
    const fileText = `${displayTitle}\n\n${content}`;

    if (Capacitor.isNativePlatform()) {
      // Android WebView blocks browser downloads, so write the file and open the share sheet.
      try {
        const file = await Filesystem.writeFile({
          path: `${safeTitle}.txt`,
          data: toBase64(fileText),
          directory: Directory.Cache,
        });
        await Share.share({
          title: displayTitle,
          files: [file.uri],
          dialogTitle: "Export document",
        });
      } catch {
        showToast("Could not export the document. Try again.");
      }
      return;
    }

    const blob = new Blob([fileText], {
      type: "text/plain;charset=utf-8",
    });
    const url = window.URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = `${safeTitle}.txt`;
    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();
    window.URL.revokeObjectURL(url);
    showToast("Document exported as a text file");
  }

  return (
    <div className="app-frame">
      <Sidebar
        docs={docs}
        activeId={activeId}
        goals={goals}
        open={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
        onOpenDoc={openDoc}
        onNewDoc={newDocument}
        onOpenGoals={() => {
          setSidebarOpen(false);
          setGoalsOpen(true);
        }}
        onDeleteDoc={deleteDoc}
      />

      <div className="main-column">
        <header className="topbar">
          <div className="topbar-left">
            <button
              type="button"
              className="icon-btn mobile-menu"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open documents"
              aria-controls="documents-sidebar"
              aria-expanded={sidebarOpen}
            >
              <Menu size={20} />
            </button>
            <div className="breadcrumb" aria-label="Current document">
              <span className="crumb-root">Documents</span>
              <span className="crumb-slash" aria-hidden="true">
                /
              </span>
              <span className="crumb-current">
                {title.trim() || "Untitled document"}
              </span>
            </div>
          </div>

          <div className="topbar-actions">
            <button
              type="button"
              className="icon-btn"
              onClick={recheck}
              disabled={isChecking}
              aria-label="Check the document again"
              aria-busy={isChecking}
              title="Check again"
            >
              <RefreshCw size={18} className={isChecking ? "spin" : ""} />
            </button>
            <span className="action-divider" aria-hidden="true" />
            <button
              type="button"
              className="btn btn-ghost"
              onClick={humanize}
              aria-label="Humanize the document text"
              title="Remove filler and hedging, use active voice, vary sentence length, and adjust contractions"
            >
              <Wand2 size={16} aria-hidden="true" />
              <span>Humanize</span>
            </button>
            <button
              type="button"
              className="btn btn-ghost"
              onClick={handleCopy}
              aria-label="Copy document text"
            >
              <Copy size={16} aria-hidden="true" />
              <span>Copy</span>
            </button>
            <button
              type="button"
              className="btn btn-ghost"
              onClick={handleExport}
              aria-label="Export document as text"
            >
              <Download size={16} aria-hidden="true" />
              <span>Export</span>
            </button>

            <div className="goals-anchor" ref={goalsAnchorRef}>
              <button
                type="button"
                className={`btn btn-goals ${goalsOpen ? "is-open" : ""}`}
                onClick={() => setGoalsOpen((open) => !open)}
                aria-expanded={goalsOpen}
                aria-haspopup="dialog"
                aria-controls="goals-popover"
                aria-label="Writing goals"
              >
                <SlidersHorizontal size={16} aria-hidden="true" />
                <span>Goals</span>
              </button>
              {goalsOpen && (
                <GoalsPopover
                  goals={goals}
                  onChange={handleGoalsChange}
                  onClose={() => setGoalsOpen(false)}
                />
              )}
            </div>
          </div>
        </header>

        <main className="workspace">
          <EditorPane
            title={title}
            content={content}
            issues={activeIssues}
            selectedId={selectedId}
            metrics={metrics}
            saveState={saveState}
            onTitleChange={handleTitleChange}
            onContentChange={handleContentChange}
            onSelectIssue={handleEditorSelect}
            textareaRef={textareaRef}
            overlayRef={overlayRef}
            onScrollIssueIntoView={scrollToIssue}
          />

          <SuggestionsRail
            hasText={hasText}
            metrics={metrics}
            issues={activeIssues}
            filteredIssues={filteredIssues}
            tab={tab}
            selectedId={selectedId}
            tone={tone}
            counts={counts}
            onTabChange={handleTabChange}
            onSelect={handleCardSelect}
            onAccept={acceptIssue}
            onDismiss={dismissIssue}
            onAddToDictionary={addToDictionary}
            onAcceptAll={acceptAll}
            content={content}
            goals={{ formality: goals.formality, audience: goals.audience }}
          />
        </main>
      </div>

      {toast && (
        <div className="toast" role="status" aria-live="polite">
          <Check size={15} aria-hidden="true" />
          <span>{toast}</span>
        </div>
      )}
    </div>
  );
}
