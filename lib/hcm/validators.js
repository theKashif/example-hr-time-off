// @ts-check

import { createHcmError } from "@/lib/errors/hcmErrors";

/**
 * @param {Record<string, unknown>} payload
 * @param {string[]} fields
 */
export function requireFields(payload, fields) {
  for (const field of fields) {
    if (
      payload[field] === undefined ||
      payload[field] === null ||
      payload[field] === ""
    ) {
      throw createHcmError({
        code: "INVALID_PAYLOAD",
        message: `Missing required field: ${field}`,
        status: 400,
      });
    }
  }
}
