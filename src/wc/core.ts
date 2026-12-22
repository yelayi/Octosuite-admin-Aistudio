/**
 * Loads the shared web component library's `core` module once, before the app renders
 * (see src/index.tsx). After that, its providers, hooks and helpers can be used
 * synchronously through getWcCore().
 *
 * If the library server is unreachable, startup continues after the timeout and
 * getWcCore() returns null, so every caller must handle the "no library" case.
 */

let core: any = null;
let designSystem: any = null;
let loaded = false;

const DEFAULT_TIMEOUT_MS = 6000;

export async function initWcLibrary(timeoutMs = DEFAULT_TIMEOUT_MS): Promise<void> {
  if (loaded) return;
  loaded = true;
  try {
    const timeout = new Promise<never>((_, reject) =>
      setTimeout(() => reject(new Error(`timed out after ${timeoutMs} ms`)), timeoutMs),
    );
    // The design system loads alongside core: the admin's own UI primitives render it
    // synchronously (src/components/UI.tsx), so it must be ready before the first render.
    const [mod, dsMod]: any[] = await Promise.race([
      Promise.all([import('web_component_library/core'), import('web_component_library/design-system')]),
      timeout,
    ]);
    // The module exposes named exports and a default "core" object with the same members.
    core = { ...(mod?.default ?? {}), ...mod };
    designSystem = dsMod?.Button ? dsMod : (dsMod?.default ?? null);
    console.info('[wc-library] core and design system loaded.');
  } catch (error) {
    core = null;
    designSystem = null;
    console.warn(
      '[wc-library] Could not load the shared web component library. ' +
        'Is it running (npm run dev in Docker-wc-library, port 3003)? Using local components.',
      error,
    );
  }
}

/** The library's core exports, or null when the library could not be loaded. */
export const getWcCore = (): any => core;

/**
 * The library's design system (web_component_library/design-system), or null when the
 * library could not be loaded. Fixed for the whole session once startup is done.
 */
export const getWcDesignSystem = (): any => designSystem;

/** True when the shared library is available in this session. */
export const isWcLibraryAvailable = (): boolean => core !== null;
