
function toCents(dollarAmount) { //converts dollar amt to cents
  const num = Number(dollarAmount);
  if (Number.isNaN(num)) {
    throw new Error('Invalid amount: not a number');
  }
  return Math.round(num * 100);
}

/**
 * Converts integer cents back to a dollar number for API responses.
 */
function toDollars(cents) {
  return Number((cents / 100).toFixed(2));
}

module.exports = { toCents, toDollars };