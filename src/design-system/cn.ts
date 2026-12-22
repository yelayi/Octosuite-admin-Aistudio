/** Join class names, skipping anything that is not a non-empty string (false, 0, null, undefined). */
export const cn = (...parts: unknown[]) => parts.filter((p): p is string => typeof p === 'string' && p.length > 0).join(' ');
