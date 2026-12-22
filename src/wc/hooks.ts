import { useCallback, useState } from 'react';
import { getWcCore } from './core';

/**
 * Library hooks and helpers with local fallbacks, usable like normal imports.
 * The library core is loaded before the app renders (see core.ts), so the choice
 * between library and fallback is fixed for the whole session (safe for hooks).
 */

export interface UnsavedChanges {
  showModal: boolean;
  isDirty: boolean;
  requestLeave: (onLeave: () => void) => void;
  handleCancel: () => void;
  handleConfirm: () => void;
}

/** Minimal local version of the library's useUnsavedChanges. */
const useLocalUnsavedChanges = (isDirty: boolean): UnsavedChanges => {
  const [pending, setPending] = useState<(() => void) | null>(null);
  const requestLeave = useCallback(
    (onLeave: () => void) => {
      if (isDirty) setPending(() => onLeave);
      else onLeave();
    },
    [isDirty],
  );
  return {
    showModal: pending !== null,
    isDirty,
    requestLeave,
    handleCancel: () => setPending(null),
    handleConfirm: () => {
      pending?.();
      setPending(null);
    },
  };
};

/** Warns before leaving a form with unsaved changes (library `useUnsavedChanges`). */
export const useUnsavedChanges = (isDirty: boolean): UnsavedChanges =>
  (getWcCore()?.useUnsavedChanges ?? useLocalUnsavedChanges)(isDirty);

/**
 * Translate function for library components that take a `t` prop.
 * Uses the library's translations (they contain the library's keys), else returns the key.
 */
const useLibraryStore = (): any => getWcCore()?.useTranslation?.() ?? null;
export const useLibraryT = (): ((key: string, variables?: any) => string) => {
  const state = useLibraryStore();
  return state?.t ?? ((key: string) => key);
};

/** Library toast (`toast.success/error/info`), or null without the library. */
export const getWcToast = (): { success: (m: string) => void; error: (m: string) => void; info?: (m: string) => void } | null =>
  getWcCore()?.toast ?? null;

/** Library date formatting (browser local time, de/en), with Intl fallbacks. */
export const formatDate = (date: string | number | Date, language: string = 'de'): string =>
  getWcCore()?.formatDate?.(date, language) ?? new Date(date).toLocaleDateString(language);

export const formatDateTime = (date: string | number | Date, language: string = 'de'): string =>
  getWcCore()?.formatDateTime?.(date, language) ?? new Date(date).toLocaleString(language);

/** Converts a browser-local "YYYY-MM-DDTHH:mm" value to UTC for API queries. */
export const convertLocalToUtc = (value: string): string =>
  getWcCore()?.convertLocalToUtc?.(value) ?? new Date(value).toISOString().slice(0, 16);
