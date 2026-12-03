/**
 * Micro-interações físicas com Motion (Vanilla JS API — sem React)
 * Efeitos spring naturais para botões, pílulas de filtro, toggles e dropdowns.
 */

import { animate, spring } from 'motion';

export function isReducedMotion(): boolean {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return false;
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

/** Feedback spring criticamente amortecido (Apple HIG: bounce 0, interruptível). */
export function springPress(element: HTMLElement | null): void {
  if (!element || isReducedMotion()) return;
  animate(
    element,
    { scale: [0.97, 1] },
    { type: spring, bounce: 0, duration: 0.28 }
  );
}

/** Anima a entrada de um dropdown ou popover a partir da origem sem overshoot. */
export function springPopoverIn(element: HTMLElement | null): void {
  if (!element || isReducedMotion()) return;
  animate(
    element,
    { opacity: [0, 1], y: [-6, 0], scale: [0.97, 1] },
    { type: spring, bounce: 0, duration: 0.32 }
  );
}

/** Pulso suave de confirmação em indicadores ou chips atualizados. */
export function springHighlight(element: HTMLElement | null): void {
  if (!element || isReducedMotion()) return;
  animate(
    element,
    { scale: [1, 1.03, 1] },
    { type: spring, bounce: 0, duration: 0.34 }
  );
}

let delegationInstalled = false;
let cleanupDelegation: (() => void) | null = null;

/** Instala delegação global de micro-interações táteis (pointer-down imediato + spring bounce: 0). */
export function initMotionMicroInteractions(): () => void {
  if (typeof document === 'undefined' || isReducedMotion()) {
    return () => {};
  }
  if (delegationInstalled && cleanupDelegation) {
    return cleanupDelegation;
  }

  const INTERACTIVE_SELECTOR =
    '.btn, .icon-btn, .choice, .slot, .ct-seg-btn, .ct-filter-pill, .booksy-cat-pill, .folga-day-btn, .day-chip, .slot-btn, .nav-item';

  const onPointerDown = (ev: PointerEvent): void => {
    if (ev.button !== 0) return;
    const target = (ev.target as HTMLElement | null)?.closest?.(INTERACTIVE_SELECTOR) as HTMLElement | null;
    if (!target || (target as HTMLButtonElement).disabled) return;
    animate(target, { scale: 0.97 }, { duration: 0.09, ease: 'easeOut' });
  };

  const onPointerUpOrCancel = (ev: PointerEvent): void => {
    const target = (ev.target as HTMLElement | null)?.closest?.(INTERACTIVE_SELECTOR) as HTMLElement | null;
    if (!target) return;
    animate(target, { scale: 1 }, { type: spring, bounce: 0, duration: 0.28 });
  };

  document.addEventListener('pointerdown', onPointerDown, { passive: true });
  document.addEventListener('pointerup', onPointerUpOrCancel, { passive: true });
  document.addEventListener('pointercancel', onPointerUpOrCancel, { passive: true });

  delegationInstalled = true;
  cleanupDelegation = () => {
    document.removeEventListener('pointerdown', onPointerDown);
    document.removeEventListener('pointerup', onPointerUpOrCancel);
    document.removeEventListener('pointercancel', onPointerUpOrCancel);
    delegationInstalled = false;
    cleanupDelegation = null;
  };
  return cleanupDelegation;
}
