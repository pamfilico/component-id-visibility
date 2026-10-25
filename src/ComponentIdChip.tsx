"use client";

import React, { useState, useEffect } from "react";
import { Chip, Snackbar, Alert } from "@mui/material";
import ContentCopyIcon from "@mui/icons-material/ContentCopy";
import { useComponentId } from "./ComponentIdContext";

interface ComponentIdChipProps {
  componentId: string;
}

const MAX_LABEL_LENGTH = 20;

/** Copy text: the Clipboard API where it exists (a secure context: https, localhost), else a hidden
 *  textarea + execCommand("copy") — e.g. a plain-http local dev host, where
 *  navigator.clipboard is undefined. */
async function copyText(text: string): Promise<void> {
  if (typeof navigator !== "undefined" && navigator.clipboard && window.isSecureContext) {
    await navigator.clipboard.writeText(text);
    return;
  }
  const ta = document.createElement("textarea");
  ta.value = text;
  ta.style.position = "fixed";
  ta.style.opacity = "0";
  document.body.appendChild(ta);
  ta.select();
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

export default function ComponentIdChip({ componentId }: ComponentIdChipProps) {
  const { isVisible } = useComponentId();
  const [snackbarOpen, setSnackbarOpen] = useState(false);
  const [mounted, setMounted] = useState(false);

  // Only render after client-side hydration to avoid hydration mismatch
  useEffect(() => {
    setMounted(true);
  }, []);

  // Only render if component is visible and mounted
  if (!mounted || !isVisible(componentId)) {
    return null;
  }

  const handleClick = async () => {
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
        label={truncateId(componentId)}
        title={componentId}
        icon={<ContentCopyIcon />}
        onClick={handleClick}
        clickable
        size="small"
        sx={{ cursor: "pointer" }}
      />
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
