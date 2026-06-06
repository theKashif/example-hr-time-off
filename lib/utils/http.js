// @ts-check

import { serializeError } from "@/lib/errors/hcmErrors";

/**
 * @param {unknown} data
 * @param {number} [status]
 * @param {Record<string, string>} [headers]
 * @returns {Response}
 */
export function jsonResponse(data, status = 200, headers = {}) {
  return Response.json(data, {
    status,
    headers,
  });
}

/**
 * @param {unknown} error
 * @returns {Response}
 */
export function errorResponse(error) {
  const serialized = serializeError(error);
  return jsonResponse({ error: serialized.body }, serialized.status, serialized.headers);
}
