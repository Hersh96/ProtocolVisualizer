import { useEffect } from "react";
import type { ProtocolId } from "@/types/protocol";

/**
 * Writes the active protocol onto <html data-protocol="...">, which flips the
 * --accent CSS variables defined in index.css. One attribute recolors every
 * neon line, glow and badge in the app.
 */
export function useAccentTheme(protocol: ProtocolId): void {
  useEffect(() => {
    const root = document.documentElement;
    root.setAttribute("data-protocol", protocol);
    return () => {
      // Leave the last protocol in place on unmount; no cleanup needed.
    };
  }, [protocol]);
}
