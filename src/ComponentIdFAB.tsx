"use client";

import React, { useState, useEffect } from "react";
import {
  Badge,
  Divider,
  Fab,
  Link,
  ListItemIcon,
  ListItemText,
  Menu,
  MenuItem,
  Tooltip,
} from "@mui/material";
import VisibilityIcon from "@mui/icons-material/Visibility";
import TagIcon from "@mui/icons-material/Tag";
import ChecklistIcon from "@mui/icons-material/Checklist";
import VisibilityOffIcon from "@mui/icons-material/VisibilityOff";
import CheckIcon from "@mui/icons-material/Check";
import { useComponentId, type HighlightMode } from "./ComponentIdContext";
import { isComponentIdVisibilityEnabled } from "./enabled";
import TodoOverlay, { useTodoCount } from "./TodoOverlay";
import PamfiliMark from "./PamfiliMark";

const OPTIONS: { mode: HighlightMode; label: string; icon: React.ReactNode }[] = [
  { mode: "ids", label: "Component IDs", icon: <TagIcon fontSize="small" /> },
  { mode: "todos", label: "UI todos", icon: <ChecklistIcon fontSize="small" /> },
  { mode: "off", label: "Off", icon: <VisibilityOffIcon fontSize="small" /> },
];

const FAB_ICON: Record<HighlightMode, React.ReactNode> = {
  off: <VisibilityIcon />,
  ids: <TagIcon />,
  todos: <ChecklistIcon />,
};

/**
 * Floating button that picks what the overlay highlights: component ids, UI todos
 * (`data-todo` elements) or nothing. The badge counts the todo ids on the page.
 */
export default function ComponentIdFAB() {
  const { mode, setMode } = useComponentId();
  const [mounted, setMounted] = useState(false);
  const [anchor, setAnchor] = useState<HTMLElement | null>(null);
  const todoCount = useTodoCount(mode === "todos");

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted || !isComponentIdVisibilityEnabled()) {
    return null;
  }

  const choose = (next: HighlightMode) => {
    setMode(next);
    setAnchor(null);
  };

  return (
    <>
      <Tooltip title="Highlight components or UI todos" placement="left">
        <Fab
          color="primary"
          aria-label="choose what to highlight"
          aria-haspopup="menu"
          data-testid="component-id-fab"
          onClick={(event) => setAnchor(event.currentTarget)}
          sx={{ position: "fixed", bottom: 80, right: 24, zIndex: 1001 }}
        >
          <Badge badgeContent={todoCount} color="warning" max={99}>
            {FAB_ICON[mode]}
          </Badge>
        </Fab>
      </Tooltip>
      <Menu
        anchorEl={anchor}
        open={anchor != null}
        onClose={() => setAnchor(null)}
        anchorOrigin={{ vertical: "top", horizontal: "left" }}
        transformOrigin={{ vertical: "bottom", horizontal: "right" }}
        slotProps={{ paper: { sx: { minWidth: 220 } } }}
      >
        {OPTIONS.map((option) => (
          <MenuItem
            key={option.mode}
            selected={mode === option.mode}
            onClick={() => choose(option.mode)}
            data-testid={`component-id-mode-${option.mode}`}
          >
            <ListItemIcon>{option.icon}</ListItemIcon>
            <ListItemText
              primary={option.label}
              secondary={option.mode === "todos" ? `${todoCount} on this page` : undefined}
            />
            {mode === option.mode ? <CheckIcon fontSize="small" sx={{ ml: 1 }} /> : null}
          </MenuItem>
        ))}
        <Divider />
        <Link
          href="https://pamfili.co"
          target="_blank"
          rel="noopener noreferrer"
          underline="hover"
          color="text.secondary"
          data-testid="component-id-built-by"
          sx={{ display: "flex", alignItems: "center", gap: 1, px: 2, py: 1, fontSize: 12 }}
        >
          <PamfiliMark size={18} />
          Built by pamfili.co
        </Link>
      </Menu>
      {mode === "todos" ? <TodoOverlay /> : null}
    </>
  );
}
