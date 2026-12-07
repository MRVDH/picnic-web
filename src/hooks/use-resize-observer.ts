import { type RefObject, useLayoutEffect } from "react";

/**
 * Calls `onResize` before the first paint and whenever the element changes
 * size. Pass a stable callback (`useCallback`), or the observer restarts on
 * every render.
 */
export function useResizeObserver(ref: RefObject<Element | null>, onResize: () => void): void {
  useLayoutEffect(() => {
    const element = ref.current;
    if (!element) return;
    onResize();
    const observer = new ResizeObserver(onResize);
    observer.observe(element);
    return () => observer.disconnect();
  }, [ref, onResize]);
}
