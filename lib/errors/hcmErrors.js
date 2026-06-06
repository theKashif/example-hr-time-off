// @ts-check

/**
 * @typedef {{
 *   code: string,
 *   message: string,
 *   status: number,
 *   details?: Record<string, unknown>,
 *   headers?: Record<string, string>
 * }} HcmErrorShape
 */

export class HcmError extends Error {
  /**
   * @param {HcmErrorShape} options
   */
  constructor({ code, message, status, details = {}, headers = {} }) {
    super(message);
    this.name = "HcmError";
    this.code = code;
    this.status = status;
    this.details = details;
    this.headers = headers;
  }
}

/**
 * @param {Partial<HcmErrorShape> & { code: string, message: string }} options
 * @returns {HcmError}
 */
export function createHcmError(options) {
  return new HcmError({
    status: options.status ?? 500,
    details: options.details ?? {},
    headers: options.headers ?? {},
    code: options.code,
    message: options.message,
  });
}

/**
 * @param {unknown} error
 * @returns {{ status: number, body: Record<string, unknown>, headers: Record<string, string> }}
 */
export function serializeError(error) {
  if (error instanceof HcmError) {
    return {
      status: error.status,
      headers: error.headers,
      body: {
        code: error.code,
        message: error.message,
        details: error.details,
      },
    };
  }

  return {
    status: 500,
    headers: {},
    body: {
      code: "INTERNAL_ERROR",
      message: "Unexpected mock HCM error",
      details: {},
    },
  };
}
