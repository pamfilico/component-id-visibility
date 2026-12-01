"use client";

import React, { createContext, useContext, useState, useEffect, type ReactNode } from "react";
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
  /** `mode === "ids"` (kept for existing callers). */
  isGlobalVisible: boolean;
  /** Switches component ids on/off (kept for existing callers). */
  toggleVisibility: () => void;
  isVisible: (componentId: string) => boolean;
}

const ComponentIdContext = createContext<
  ComponentIdContextType | undefined
>(undefined);

const STORAGE_KEY = "componentVisibility"; // legacy boolean: ids on/off
const MODE_STORAGE_KEY = "componentVisibilityMode";

export function ComponentIdProvider({
  children,
}: {
  children: ReactNode;
}) {
  const [mode, setModeState] = useState<HighlightMode>("off");

  // Load from localStorage on mount. (Saving happens in setMode, on the user's action — NOT in an
  // effect on mode: such an effect runs on mount with the initial "off" before the loaded value
  // lands, overwriting it; with React's dev double-run the mode is then lost on every page load.)
  useEffect(() => {
    try {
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

  const setMode = (next: HighlightMode) => {
    setModeState(next);
    try {
      localStorage.setItem(MODE_STORAGE_KEY, next);
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next === "ids"));
    } catch {
      // storage blocked: it just won't be remembered
    }
  };

  const toggleVisibility = () => setMode(mode === "ids" ? "off" : "ids");

  const isVisible = (_componentId: string): boolean => {
    return isComponentIdVisibilityEnabled() && mode === "ids";
  };

  return (
    <ComponentIdContext.Provider
      value={{
        mode,
        setMode,
        isGlobalVisible: mode === "ids",
        toggleVisibility,
        isVisible,
      }}
    >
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
