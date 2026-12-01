"use client";

import React, { useState, useEffect } from "react";
import {
  Badge,
  Box,
  Fab,
  IconButton,
  InputAdornment,
  InputBase,
  Link,
  Popover,
  ToggleButton,
  ToggleButtonGroup,
  Tooltip,
  Typography,
} from "@mui/material";
import VisibilityIcon from "@mui/icons-material/Visibility";
import VisibilityOffIcon from "@mui/icons-material/VisibilityOff";
import TagIcon from "@mui/icons-material/Tag";
import ChecklistIcon from "@mui/icons-material/Checklist";
import SearchIcon from "@mui/icons-material/Search";
import CloseIcon from "@mui/icons-material/Close";
import { useComponentId, filterMatches, type HighlightMode } from "./ComponentIdContext";
import { isComponentIdVisibilityEnabled } from "./enabled";
import TodoOverlay, { useTodoIds, OVERLAY_Z } from "./TodoOverlay";
import PamfiliMark from "./PamfiliMark";

const FAB_ICON: Record<HighlightMode, React.ReactNode> = {
  off: <VisibilityIcon />,
  ids: <TagIcon />,
  todos: <ChecklistIcon />,
};

/** "12" or "3/12" when a filter narrows it. */
function countLabel(shown: number, total: number, filtered: boolean) {
  return filtered && shown !== total ? `${shown}/${total}` : String(total);
}

/**
 * Floating button + a small panel: what to highlight (off / component ids / UI todos, each with its
 * count on this page), a filter that narrows both ("button", "card" — any word matches), and the
 * pamfili.co credit.
 */
export default function ComponentIdFAB() {
  const { mode, setMode, filter, setFilter, componentIds } = useComponentId();
  const [mounted, setMounted] = useState(false);
  const [anchor, setAnchor] = useState<HTMLElement | null>(null);
  const todoIds = useTodoIds(mode === "todos" || anchor != null);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted || !isComponentIdVisibilityEnabled()) {
    return null;
  }

  const filtered = filter.trim() !== "";
  const idsShown = componentIds.filter((id) => filterMatches(filter, id)).length;
  const todosShown = todoIds.filter((id) => filterMatches(filter, id)).length;
  const badge = mode === "ids" ? idsShown : mode === "todos" ? todosShown : 0;

  return (
    <>
      <Tooltip title="Highlight component ids or UI todos" placement="left">
        <Fab
          size="medium"
          color="primary"
          aria-label="highlight component ids or UI todos"
          aria-haspopup="dialog"
          data-testid="component-id-fab"
          onClick={(event) => setAnchor(event.currentTarget)}
          sx={{ position: "fixed", bottom: 80, right: 24, zIndex: OVERLAY_Z + 2 }}
        >
          <Badge badgeContent={badge} color="secondary" max={999}>
            {FAB_ICON[mode]}
          </Badge>
        </Fab>
      </Tooltip>
      <Popover
        open={anchor != null}
        anchorEl={anchor}
        onClose={() => setAnchor(null)}
        anchorOrigin={{ vertical: "top", horizontal: "right" }}
        transformOrigin={{ vertical: "bottom", horizontal: "right" }}
        sx={{ zIndex: OVERLAY_Z + 3 }}
        slotProps={{ paper: { sx: { mt: -1, p: 1, width: 248, borderRadius: 2 } } }}
        data-testid="component-id-panel"
      >
        <ToggleButtonGroup
          exclusive
          fullWidth
          size="small"
          value={mode}
          onChange={(_, next: HighlightMode | null) => next && setMode(next)}
          sx={{ "& .MuiToggleButton-root": { py: 0.25, gap: 0.5, textTransform: "none", fontSize: 12 } }}
        >
          <ToggleButton value="off" data-testid="component-id-mode-off" aria-label="off">
            <VisibilityOffIcon sx={{ fontSize: 16 }} />
          </ToggleButton>
          <ToggleButton value="ids" data-testid="component-id-mode-ids" aria-label="component ids">
            <TagIcon sx={{ fontSize: 16 }} />
            {countLabel(idsShown, componentIds.length, filtered)}
          </ToggleButton>
          <ToggleButton value="todos" data-testid="component-id-mode-todos" aria-label="UI todos">
            <ChecklistIcon sx={{ fontSize: 16 }} />
            {countLabel(todosShown, todoIds.length, filtered)}
          </ToggleButton>
        </ToggleButtonGroup>

        <InputBase
          autoFocus
          fullWidth
          value={filter}
          onChange={(event) => setFilter(event.target.value)}
          placeholder="Filter: button, card…"
          inputProps={{ "aria-label": "filter ids", "data-testid": "component-id-filter" }}
          startAdornment={
            <InputAdornment position="start">
              <SearchIcon sx={{ fontSize: 16 }} />
            </InputAdornment>
          }
          endAdornment={
            filtered ? (
              <InputAdornment position="end">
                <IconButton size="small" aria-label="clear filter" onClick={() => setFilter("")} sx={{ p: 0.25 }}>
                  <CloseIcon sx={{ fontSize: 14 }} />
                </IconButton>
              </InputAdornment>
            ) : null
          }
          sx={{
            mt: 1,
            px: 1,
            py: 0.25,
            fontSize: 13,
            border: 1,
            borderColor: "divider",
            borderRadius: 1,
          }}
        />

        <Box sx={{ display: "flex", alignItems: "center", justifyContent: "space-between", mt: 1, px: 0.5 }}>
          <Typography variant="caption" color="text.secondary" sx={{ fontSize: 11 }}>
            {mode === "off" ? "Nothing highlighted" : mode === "ids" ? "Component ids" : "UI todos (data-todo)"}
          </Typography>
          <Link
            href="https://pamfili.co"
            target="_blank"
            rel="noopener noreferrer"
            underline="hover"
            color="text.secondary"
            data-testid="component-id-built-by"
            sx={{ display: "flex", alignItems: "center", gap: 0.5, fontSize: 11 }}
          >
            <PamfiliMark size={14} />
            pamfili.co
          </Link>
        </Box>
      </Popover>
      {mode === "todos" ? <TodoOverlay /> : null}
    </>
  );
}
