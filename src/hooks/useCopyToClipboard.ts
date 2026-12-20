import { useCallback, useRef, useState } from "react";

export function useCopyToClipboard(resetDelayMs = 1800) {
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const timerRef = useRef<number | null>(null);

  const copy = useCallback(
    async (key: string, text: string): Promise<boolean> => {
      try {
        if (typeof navigator !== "undefined" && "clipboard" in navigator) {
          await navigator.clipboard.writeText(text);
        } else {
          return false;
        }
        setCopiedKey(key);
        if (timerRef.current !== null) {
          window.clearTimeout(timerRef.current);
        }
        timerRef.current = window.setTimeout(() => {
          setCopiedKey(null);
        }, resetDelayMs);
        return true;
      } catch {
        return false;
      }
    },
    [resetDelayMs],
  );

  return { copiedKey, copy };
}
