"use client";

/** Where the fallback textarea goes: inside the open modal (MUI Dialog/Drawer/Popover) the click came
 *  from, else the topmost open one, else <body>. A modal's focus trap pulls focus back from anything
 *  outside it, so a textarea in <body> loses its selection and execCommand copies nothing. */
function copyHost(from?: Element | null): HTMLElement {
  const modal = '[role="dialog"], [role="presentation"].MuiModal-root, .MuiPopover-root';
  const own = from?.closest?.(modal);
  if (own instanceof HTMLElement) return own;
  const open = document.querySelectorAll<HTMLElement>(".MuiModal-root:not(.MuiModal-hidden)");
  return open.length > 0 ? open[open.length - 1] : document.body;
}

/** Copy text: the Clipboard API where it exists (a secure context: https, localhost), else a hidden
 *  textarea + execCommand("copy") — e.g. a plain-http local dev host, where
 *  navigator.clipboard is undefined. Pass the clicked element so the textarea lands inside its
 *  dialog (see copyHost). */
export async function copyText(text: string, from?: Element | null): Promise<void> {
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
  const host = copyHost(from);
  host.appendChild(ta);
  ta.focus();
  ta.select();
  ta.setSelectionRange(0, text.length);
  try {
    if (!document.execCommand("copy")) throw new Error("copy refused");
  } finally {
    ta.remove();
  }
}
