"use client";

import { useEffect } from "react";

// Asks before the page is left with work not yet sent: closing or reloading
// the tab (the browser's own question) and any link of the page, the menus
// included, which a link's own handler would not cover.
export function useLeaveGuard(active: boolean, message: string | undefined) {
  useEffect(() => {
    if (!active || !message) {
      return;
    }
    const warn = (event: BeforeUnloadEvent) => event.preventDefault();
    const onClick = (event: MouseEvent) => {
      const link = event.target instanceof Element ? event.target.closest("a[href]") : null;
      if (!link || link.getAttribute("target") === "_blank" || event.metaKey || event.ctrlKey || event.shiftKey || event.button !== 0) {
        return;
      }
      if (!window.confirm(message)) {
        event.preventDefault();
        event.stopPropagation();
      }
    };
    window.addEventListener("beforeunload", warn);
    document.addEventListener("click", onClick, true);
    return () => {
      window.removeEventListener("beforeunload", warn);
      document.removeEventListener("click", onClick, true);
    };
  }, [active, message]);
}
