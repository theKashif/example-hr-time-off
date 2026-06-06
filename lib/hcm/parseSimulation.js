// @ts-check

/**
 * @param {URLSearchParams | Record<string, unknown> | undefined} source
 * @returns {import('@/lib/hcm/types').SimulationOptions | undefined}
 */
export function parseSimulation(source) {
  if (!source) return undefined;

  /**
   * @param {string} key
   * @returns {unknown}
   */
  function read(key) {
    if (source instanceof URLSearchParams) {
      return source.get(key);
    }

    return source[key];
  }

  /**
   * @param {unknown} value
   * @returns {boolean | undefined}
   */
  function parseBoolean(value) {
    if (value === undefined || value === null || value === "") return undefined;
    if (typeof value === "boolean") return value;
    return String(value).toLowerCase() === "true";
  }

  /**
   * @param {unknown} value
   * @returns {number | undefined}
   */
  function parseNumber(value) {
    if (value === undefined || value === null || value === "") return undefined;
    const parsed = Number(value);
    return Number.isNaN(parsed) ? undefined : parsed;
  }

  return {
    forceConflict: parseBoolean(read("forceConflict")),
    forceInstability: parseBoolean(read("forceInstability")),
    forceSilentFailure: parseBoolean(read("forceSilentFailure")),
    forceDelayMs: parseNumber(read("forceDelayMs")),
    conflictRate: parseNumber(read("conflictRate")),
    instabilityRate: parseNumber(read("instabilityRate")),
    silentFailureRate: parseNumber(read("silentFailureRate")),
    minDelayMs: parseNumber(read("minDelayMs")),
    maxDelayMs: parseNumber(read("maxDelayMs")),
  };
}
