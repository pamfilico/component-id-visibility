"use client";

import React, { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { Chip, Snackbar, Alert } from "@mui/material";
import ChecklistIcon from "@mui/icons-material/Checklist";
import { copyText } from "./copyText";
import { useComponentId } from "./ComponentIdContext";

/** The attribute a component carries to link it to a todo: `data-todo="<id>"` (several: space-separated). */
export const TODO_ATTRIBUTE = "data-todo";

/** Above MUI dialogs/drawers (1300) and snackbars (1400), below tooltips (1500): tags inside an open dialog stay visible. */
export const OVERLAY_Z = 1450;

const TODO_COLOR = "#b45309"; // amber: distinct from the blue component-id highlight

type Tagged = { key: string; ids: string[]; rect: DOMRect };

/** Every element on the page tagged with `data-todo`, with its position on screen. */
export function findTodoElements(root: ParentNode = document): Tagged[] {
  const found: Tagged[] = [];
  root.querySelectorAll(`[${TODO_ATTRIBUTE}]`).forEach((el, index) => {
    const ids = (el.getAttribute(TODO_ATTRIBUTE) ?? "").split(/\s+/).filter(Boolean);
    const rect = el.getBoundingClientRect();
    if (ids.length === 0 || (rect.width === 0 && rect.height === 0)) return;
    found.push({ key: `${index}-${ids.join(" ")}`, ids, rect });
  });
  return found;
}

/** Distinct todo ids on the page, sorted (re-read every 0.5 s while active, else every 2 s). */
export function useTodoIds(active: boolean): string[] {
  const [ids, setIds] = useState<string[]>([]);
  useEffect(() => {
    const measure = () => {
      const next = [...new Set(findTodoElements().flatMap((t) => t.ids))].sort();
      setIds((prev) => (prev.join("|") === next.join("|") ? prev : next));
    };
    measure();
    const timer = window.setInterval(measure, active ? 500 : 2000);
    return () => window.clearInterval(timer);
  }, [active]);
  return ids;
}

/** Count of distinct todo ids on the page. */
export function useTodoCount(active: boolean): number {
  return useTodoIds(active).length;
}

/**
 * Outlines every `data-todo` element and pins a chip with its todo id to the element's top-left.
 * Click a chip to copy the id. Positions follow scrolling (any scroll container) and resizing.
 */
export default function TodoOverlay() {
  const { matchesFilter } = useComponentId();
  const [tagged, setTagged] = useState<Tagged[]>([]);
  const [copied, setCopied] = useState<string | null>(null);

  useEffect(() => {
    let frame = 0;
    const measure = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => setTagged(findTodoElements()));
    };
    measure();
    const timer = window.setInterval(measure, 500); // elements that mount later
    window.addEventListener("scroll", measure, true);
    window.addEventListener("resize", measure);
    return () => {
      cancelAnimationFrame(frame);
      window.clearInterval(timer);
      window.removeEventListener("scroll", measure, true);
      window.removeEventListener("resize", measure);
    };
  }, []);

  if (typeof document === "undefined") return null;

  return createPortal(
    <>
      {tagged
        .map((t) => ({ ...t, ids: t.ids.filter(matchesFilter) }))
        .filter((t) => t.ids.length > 0)
        .map(({ key, ids, rect }) => (
        <React.Fragment key={key}>
          <div
            aria-hidden
            style={{
              position: "fixed",
              top: rect.top - 2,
              left: rect.left - 2,
              width: rect.width + 4,
              height: rect.height + 4,
              outline: `2px dashed ${TODO_COLOR}`,
              borderRadius: 4,
              pointerEvents: "none",
              zIndex: OVERLAY_Z,
            }}
          />
          <div
            style={{
              position: "fixed",
              top: Math.max(0, rect.top - 12),
              left: Math.max(0, rect.left),
              display: "flex",
              gap: 4,
              zIndex: OVERLAY_Z + 1,
            }}
          >
            {ids.map((id) => (
              <Chip
                key={id}
                size="small"
                icon={<ChecklistIcon style={{ color: "#fff" }} />}
                label={id}
                title={`${id} — click to copy`}
                clickable
                onClick={async (event) => {
                  event.preventDefault();
                  event.stopPropagation();
                  try {
                    await copyText(id, event.currentTarget as Element);
                    setCopied(id);
                  } catch (err) {
                    console.error("Failed to copy todo id:", err);
                  }
                }}
                onMouseDown={(event) => event.stopPropagation()}
                sx={{
                  height: 20,
                  fontSize: 11,
                  bgcolor: TODO_COLOR,
                  color: "#fff",
                  "&:hover": { bgcolor: "#92400e" },
                  "& .MuiChip-icon": { fontSize: 14 },
                }}
              />
            ))}
          </div>
        </React.Fragment>
      ))}
      <Snackbar
        open={copied != null}
        autoHideDuration={2000}
        onClose={() => setCopied(null)}
        anchorOrigin={{ vertical: "bottom", horizontal: "center" }}
      >
        <Alert onClose={() => setCopied(null)} severity="success" sx={{ width: "100%" }}>
          Todo id copied: {copied}
        </Alert>
      </Snackbar>
    </>,
    document.body
  );
}
