"use client";

import React, { useState, useEffect, useRef, useCallback } from "react";
import { Chip, Snackbar, Alert } from "@mui/material";
import ContentCopyIcon from "@mui/icons-material/ContentCopy";
import { useComponentId } from "./ComponentIdContext";

interface ComponentIdChipProps {
  componentId: string;
}

const MAX_LABEL_LENGTH = 20;
const HIGHLIGHT_CLASS = "component-id-highlighted";
const HIGHLIGHT_STYLE_ID = "component-id-highlight-style";

function ensureHighlightStyle() {
  if (typeof document === "undefined") return;
  if (document.getElementById(HIGHLIGHT_STYLE_ID)) return;
  const style = document.createElement("style");
  style.id = HIGHLIGHT_STYLE_ID;
  style.textContent = `
    .${HIGHLIGHT_CLASS} {
      outline: 2px solid #1976d2 !important;
      outline-offset: 2px;
      box-shadow: 0 0 0 4px rgba(25, 118, 210, 0.22);
      position: relative;
    }
  `;
  document.head.appendChild(style);
}

/** Copy text: the Clipboard API where it exists (a secure context: https, localhost), else a hidden
 *  textarea + execCommand("copy") — e.g. a plain-http local dev host, where
 *  navigator.clipboard is undefined. */
async function copyText(text: string): Promise<void> {
  try {
    if (typeof navigator !== "undefined" && navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(text);
      return;
    }
  } catch {
    /* http://*.local is not a secure context — Clipboard API is denied. */
  }
  const ta = document.createElement("textarea");
  ta.value = text;
  ta.setAttribute("readonly", "");
  ta.style.position = "fixed";
  ta.style.top = "0";
  ta.style.left = "0";
  ta.style.opacity = "0";
  document.body.appendChild(ta);
  ta.focus();
  ta.select();
  ta.setSelectionRange(0, text.length);
  try {
    if (!document.execCommand("copy")) throw new Error("copy refused");
  } finally {
    document.body.removeChild(ta);
  }
}

function truncateId(id: string): string {
  if (id.length <= MAX_LABEL_LENGTH) {
    return id;
  }
  const headLength = 10;
  const tailLength = 6;
  return `${id.slice(0, headLength)}…${id.slice(-tailLength)}`;
}

function findTarget(componentId: string, from: HTMLElement | null): Element | null {
  if (typeof document === "undefined") return null;
  let node: HTMLElement | null = from;
  while (node) {
    if (node.id === componentId || node.getAttribute("data-testid") === componentId) {
      return node;
    }
    node = node.parentElement;
  }
  const byId = document.getElementById(componentId);
  if (byId) return byId;
  try {
    const byTestId = document.querySelector(`[data-testid="${CSS.escape(componentId)}"]`);
    if (byTestId) return byTestId;
  } catch {
    /* invalid selector */
  }
  return from?.parentElement ?? null;
}

function HighlightTarget({ target }: { target: Element }) {
  useEffect(() => {
    ensureHighlightStyle();
    target.classList.add(HIGHLIGHT_CLASS);
    target.setAttribute("data-component-id-highlight", "true");
    return () => {
      target.classList.remove(HIGHLIGHT_CLASS);
      target.removeAttribute("data-component-id-highlight");
    };
  }, [target]);
  return null;
}

export default function ComponentIdChip({ componentId }: ComponentIdChipProps) {
  const { isVisible } = useComponentId();
  const [snackbarOpen, setSnackbarOpen] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [hovered, setHovered] = useState(false);
  const chipRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setMounted(true);
  }, []);

  const target = hovered ? findTarget(componentId, chipRef.current) : null;

  const handleEnter = useCallback(() => setHovered(true), []);
  const handleLeave = useCallback(() => setHovered(false), []);

  if (!mounted || !isVisible(componentId)) {
    return null;
  }

  const handleClick = async (event: React.MouseEvent) => {
    event.preventDefault();
    event.stopPropagation();
    try {
      await copyText(componentId);
      setSnackbarOpen(true);
    } catch (err) {
      console.error("Failed to copy component ID:", err);
    }
  };

  const handleSnackbarClose = (
    _event?: React.SyntheticEvent | Event,
    reason?: string
  ) => {
    if (reason === "clickaway") {
      return;
    }
    setSnackbarOpen(false);
  };

  return (
    <>
      <Chip
        ref={chipRef}
        label={truncateId(componentId)}
        title={componentId}
        icon={<ContentCopyIcon />}
        onClick={handleClick}
        onMouseDown={(event) => event.stopPropagation()}
        onMouseEnter={handleEnter}
        onMouseLeave={handleLeave}
        clickable
        size="small"
        sx={{ cursor: "pointer", pointerEvents: "auto", zIndex: 2, position: "relative" }}
      />
      {target ? <HighlightTarget target={target} /> : null}
      <Snackbar
        open={snackbarOpen}
        autoHideDuration={2000}
        onClose={handleSnackbarClose}
        anchorOrigin={{ vertical: "bottom", horizontal: "center" }}
      >
        <Alert
          onClose={handleSnackbarClose}
          severity="success"
          sx={{ width: "100%" }}
        >
          Component ID copied to clipboard: {componentId}
        </Alert>
      </Snackbar>
    </>
  );
}
