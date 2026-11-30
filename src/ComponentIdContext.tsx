"use client";

import React, { createContext, useContext, useState, useEffect, type ReactNode } from "react";
import { isComponentIdVisibilityEnabled } from "./enabled";

interface ComponentIdContextType {
  isGlobalVisible: boolean;
  toggleVisibility: () => void;
  isVisible: (componentId: string) => boolean;
}

const ComponentIdContext = createContext<
  ComponentIdContextType | undefined
>(undefined);

const STORAGE_KEY = "componentVisibility";

export function ComponentIdProvider({
  children,
}: {
  children: ReactNode;
}) {
  const [isGlobalVisible, setIsGlobalVisible] = useState<boolean>(false);

  // Load from localStorage on mount. (Saving happens in toggleVisibility, on the user's action —
  // NOT in an effect on isGlobalVisible: such an effect runs on mount with the initial `false`
  // before the loaded value lands, overwriting it; with React's dev double-run, the load then
  // re-reads that `false` and the state is switched off on every page load.)
  useEffect(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored !== null) {
        setIsGlobalVisible(JSON.parse(stored) === true);
      }
    } catch {
      // storage blocked or a bad value: start hidden
    }
  }, []);

  const toggleVisibility = () => {
    setIsGlobalVisible((prev) => {
      const next = !prev;
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      } catch {
        // storage blocked: it just won't be remembered
      }
      return next;
    });
  };

  const isVisible = (_componentId: string): boolean => {
    return isComponentIdVisibilityEnabled() && isGlobalVisible;
  };

  return (
    <ComponentIdContext.Provider
      value={{
        isGlobalVisible,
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
