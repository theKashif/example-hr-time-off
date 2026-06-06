// @ts-check

/**
 * @param {number} min
 * @param {number} max
 * @returns {number}
 */
export function randomInt(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

/**
 * @param {number} rate
 * @returns {boolean}
 */
export function randomChance(rate) {
  if (rate <= 0) return false;
  if (rate >= 1) return true;
  return Math.random() < rate;
}
