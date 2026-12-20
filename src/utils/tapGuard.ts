import React, { useCallback, useRef } from 'react';

interface PointerStartState {
  x: number;
  y: number;
  scrollY: number;
  railEl: HTMLElement | null;
  railScrollLeft: number;
  verticalEl: HTMLElement | null;
  verticalScrollTop: number;
  moved: boolean;
}

const MOVE_THRESHOLD_PX = 8;
const SCROLL_THRESHOLD_PX = 4;

function findVerticalScrollContainer(el: HTMLElement | null): HTMLElement | null {
  let cur = el?.parentElement ?? null;
  while (cur && cur !== document.body && cur !== document.documentElement) {
    if (cur.scrollHeight > cur.clientHeight + 2) {
      const style = window.getComputedStyle(cur);
      if (style.overflowY === 'auto' || style.overflowY === 'scroll') {
        return cur;
      }
    }
    cur = cur.parentElement;
  }
  return null;
}

/**
 * Prevents accidental clicks/taps when the user is scrolling vertically or
 * swiping horizontally across clothes tabs, rails, or product cards.
 */
export function useTapGuard() {
  const startRef = useRef<PointerStartState | null>(null);

  const onPointerDown = useCallback((e: React.PointerEvent<HTMLElement>) => {
    if (e.button !== 0 && e.pointerType === 'mouse') return;
    const railEl = e.currentTarget.closest('.horizontal-rail') as HTMLElement | null;
    const verticalEl = findVerticalScrollContainer(e.currentTarget);
    startRef.current = {
      x: e.clientX,
      y: e.clientY,
      scrollY: window.scrollY,
      railEl,
      railScrollLeft: railEl ? railEl.scrollLeft : 0,
      verticalEl,
      verticalScrollTop: verticalEl ? verticalEl.scrollTop : 0,
      moved: false,
    };
  }, []);

  const onPointerMove = useCallback((e: React.PointerEvent<HTMLElement>) => {
    const start = startRef.current;
    if (!start || start.moved) return;
    if (
      Math.abs(e.clientX - start.x) > MOVE_THRESHOLD_PX ||
      Math.abs(e.clientY - start.y) > MOVE_THRESHOLD_PX
    ) {
      start.moved = true;
    }
  }, []);

  const onPointerCancel = useCallback(() => {
    if (startRef.current) {
      startRef.current.moved = true;
    }
  }, []);

  const guardClick = useCallback(
    (handler: (e: React.MouseEvent<HTMLElement>) => void) =>
      (e: React.MouseEvent<HTMLElement>) => {
        // Keyboard Enter/Space activation has e.detail === 0; always allow it.
        if (e.detail === 0) {
          startRef.current = null;
          handler(e);
          return;
        }

        const start = startRef.current;
        startRef.current = null;

        if (start) {
          const movedTooFar =
            start.moved ||
            Math.abs(e.clientX - start.x) > MOVE_THRESHOLD_PX ||
            Math.abs(e.clientY - start.y) > MOVE_THRESHOLD_PX ||
            Math.abs(window.scrollY - start.scrollY) > SCROLL_THRESHOLD_PX ||
            (start.railEl !== null &&
              Math.abs(start.railEl.scrollLeft - start.railScrollLeft) > SCROLL_THRESHOLD_PX) ||
            (start.verticalEl !== null &&
              Math.abs(start.verticalEl.scrollTop - start.verticalScrollTop) >
                SCROLL_THRESHOLD_PX);

          if (movedTooFar) {
            e.preventDefault();
            e.stopPropagation();
            return;
          }
        }

        handler(e);
      },
    []
  );

  return {
    onPointerDown,
    onPointerMove,
    onPointerCancel,
    guardClick,
  };
}
