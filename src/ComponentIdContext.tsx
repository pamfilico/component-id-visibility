"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { isComponentIdVisibilityEnabled } from "./enabled";

/**
 * What the overlay highlights:
 * - `off`: nothing
 * - `ids`: a chip on every `<ComponentIdChip>` (the component's id)
 * - `todos`: every element tagged `data-todo="<id>"`, outlined with its todo id
 */
export type HighlightMode = "off" | "ids" | "todos";

const MODES: HighlightMode[] = ["off", "ids", "todos"];

interface ComponentIdContextType {
  mode: HighlightMode;
  setMode: (mode: HighlightMode) => void;
  /** Text that narrows what is shown (case-insensitive substring, e.g. "button", "card"); "" = all. */
  filter: string;
  setFilter: (filter: string) => void;
  /** Does this id pass the filter? */
  matchesFilter: (id: string) => boolean;
  /** Distinct component ids mounted on the page (registered by every ComponentIdChip, shown or not). */
  componentIds: string[];
  /** Called by ComponentIdChip on mount; returns the unregister function. */
  registerComponentId: (id: string) => () => void;
  /** `mode === "ids"` (kept for existing callers). */
  isGlobalVisible: boolean;
  /** Switches component ids on/off (kept for existing callers). */
  toggleVisibility: () => void;
  /** Should this component's chip show: ids mode, overlay enabled, and it passes the filter. */
  isVisible: (componentId: string) => boolean;
}

const ComponentIdContext = createContext<
  ComponentIdContextType | undefined
>(undefined);

const STORAGE_KEY = "componentVisibility"; // legacy boolean: ids on/off
const MODE_STORAGE_KEY = "componentVisibilityMode";
const FILTER_STORAGE_KEY = "componentVisibilityFilter";

export function filterMatches(filter: string, id: string): boolean {
  const words = filter.trim().toLowerCase().split(/\s+/).filter(Boolean);
  if (words.length === 0) return true;
  const target = id.toLowerCase();
  return words.some((word) => target.includes(word)); // "button card" = either
}

export function ComponentIdProvider({
  children,
}: {
  children: ReactNode;
}) {
  const [mode, setModeState] = useState<HighlightMode>("off");
  const [filter, setFilterState] = useState("");

  // Load from localStorage on mount. (Saving happens in the setters, on the user's action — NOT in
  // an effect on the state: such an effect runs on mount with the initial value before the loaded
  // one lands, overwriting it; with React's dev double-run the choice is lost on every page load.)
  useEffect(() => {
    try {
      const storedFilter = localStorage.getItem(FILTER_STORAGE_KEY);
      if (storedFilter) setFilterState(storedFilter);
      const stored = localStorage.getItem(MODE_STORAGE_KEY);
      if (stored && (MODES as string[]).includes(stored)) {
        setModeState(stored as HighlightMode);
        return;
      }
      const legacy = localStorage.getItem(STORAGE_KEY);
      if (legacy !== null && JSON.parse(legacy) === true) {
        setModeState("ids");
      }
    } catch {
      // storage blocked or a bad value: start off
    }
  }, []);

  const setMode = useCallback((next: HighlightMode) => {
    setModeState(next);
    try {
      localStorage.setItem(MODE_STORAGE_KEY, next);
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next === "ids"));
    } catch {
      // storage blocked: it just won't be remembered
    }
  }, []);

  const setFilter = useCallback((next: string) => {
    setFilterState(next);
    try {
      localStorage.setItem(FILTER_STORAGE_KEY, next);
    } catch {
      // storage blocked
    }
  }, []);

  // Registry of mounted chips: a count per id (the same id can mount twice), published as a sorted
  // list once per animation frame so a page mounting hundreds of chips re-renders once.
  const registry = useRef(new Map<string, number>());
  const frame = useRef(0);
  const [componentIds, setComponentIds] = useState<string[]>([]);
  const publish = useCallback(() => {
    if (typeof window === "undefined") return;
    cancelAnimationFrame(frame.current);
    frame.current = requestAnimationFrame(() =>
      setComponentIds([...registry.current.keys()].sort())
    );
  }, []);
  const registerComponentId = useCallback(
    (id: string) => {
      registry.current.set(id, (registry.current.get(id) ?? 0) + 1);
      publish();
      return () => {
        const left = (registry.current.get(id) ?? 1) - 1;
        if (left <= 0) registry.current.delete(id);
        else registry.current.set(id, left);
        publish();
      };
    },
    [publish]
  );

  const value = useMemo<ComponentIdContextType>(() => {
    const matchesFilter = (id: string) => filterMatches(filter, id);
    return {
      mode,
      setMode,
      filter,
      setFilter,
      matchesFilter,
      componentIds,
      registerComponentId,
      isGlobalVisible: mode === "ids",
      toggleVisibility: () => setMode(mode === "ids" ? "off" : "ids"),
      isVisible: (componentId: string) =>
        isComponentIdVisibilityEnabled() && mode === "ids" && matchesFilter(componentId),
    };
  }, [mode, setMode, filter, setFilter, componentIds, registerComponentId]);

  return (
    <ComponentIdContext.Provider value={value}>
      {children}
    </ComponentIdContext.Provider>
  );
}

export function useComponentId() {
  const context = useContext(ComponentIdContext);
  if (context === undefined) {
    throw new Error(
      "useComponentId must be used within a ComponentIdProvider"
    );
  }
  return context;
}
