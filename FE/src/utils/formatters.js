/**
 * formatters.js — Utility functions for formatting currencies, dates, numbers, and percentages.
 */

/**
 * Format a numeric amount as a currency string safely.
 * Handles numeric values, strings with currency symbols or commas, null/undefined, and edge cases.
 *
 * @param {number|string} amount - The amount to format.
 * @param {string} [currency='USD'] - The ISO 4217 currency code (e.g., 'USD', 'INR', 'EUR').
 * @param {string} [locale='en-US'] - The BCP 47 language tag (e.g., 'en-US', 'en-IN').
 * @returns {string} Formatted currency string (e.g., "$120.00", "₹120.00").
 */
export function formatCurrency(amount, currency = 'INR', locale = 'en-IN') {
  if (amount === null || amount === undefined || amount === '' || typeof amount === 'symbol') {
    amount = 0;
  }

  let numericAmount;
  if (typeof amount === 'string') {
    const cleaned = amount.replace(/[^0-9.-]+/g, '');
    numericAmount = Number(cleaned);
  } else if (typeof amount === 'object') {
    numericAmount = Number(amount.valueOf ? amount.valueOf() : NaN);
  } else {
    numericAmount = Number(amount);
  }

  const validAmount = isNaN(numericAmount) || !isFinite(numericAmount) ? 0 : numericAmount;

  try {
    return new Intl.NumberFormat(locale, {
      style: 'currency',
      currency: currency,
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    }).format(validAmount);
  } catch (error) {
    // Robust fallback for unsupported locales or currency codes
    if (currency === 'USD') {
      return `$${validAmount.toFixed(2)}`;
    }
    if (currency === 'EUR') {
      return `€${validAmount.toFixed(2)}`;
    }
    if (currency === 'GBP') {
      return `£${validAmount.toFixed(2)}`;
    }
    return `₹${validAmount.toFixed(2)}`;
  }
}

/**
 * Format an ISO-style date string, timestamp, or Date object into a readable string safely.
 *
 * @param {string|number|Date} dateInput - The date to format (e.g., '2026-08-20', ISO string, timestamp, or Date).
 * @param {string|Intl.DateTimeFormatOptions} [formatType='medium'] - Format style: 'short', 'medium', 'long', 'iso', or Intl options object.
 * @param {string} [locale='en-US'] - The BCP 47 language tag.
 * @returns {string} Formatted date string or empty string if input is invalid or missing.
 */
export function formatDate(dateInput, formatType = 'medium', locale = 'en-US') {
  if (!dateInput && dateInput !== 0) {
    return '';
  }

  let date;

  if (typeof dateInput === 'string') {
    const trimmed = dateInput.trim();
    if (!trimmed) {
      return '';
    }

    // Match YYYY-MM-DD date-only strings and construct locally to prevent timezone offset shifts
    if (/^\d{4}-\d{2}-\d{2}$/.test(trimmed)) {
      const [year, month, day] = trimmed.split('-').map(Number);
      date = new Date(year, month - 1, day);
    } else {
      date = new Date(trimmed);
    }
  } else if (dateInput instanceof Date) {
    date = new Date(dateInput.getTime());
  } else if (typeof dateInput === 'number') {
    date = new Date(dateInput);
  } else {
    return '';
  }

  if (isNaN(date.getTime())) {
    return '';
  }

  if (formatType === 'iso') {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  }

  let options;
  if (typeof formatType === 'object' && formatType !== null) {
    options = formatType;
  } else {
    switch (formatType) {
      case 'short':
        options = { month: 'numeric', day: 'numeric', year: 'numeric' };
        break;
      case 'long':
        options = { month: 'long', day: 'numeric', year: 'numeric' };
        break;
      case 'full':
        options = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' };
        break;
      case 'medium':
      default:
        options = { month: 'short', day: 'numeric', year: 'numeric' };
        break;
    }
  }

  try {
    return new Intl.DateTimeFormat(locale, options).format(date);
  } catch (error) {
    return date.toLocaleDateString();
  }
}

export default {
  formatCurrency,
  formatDate
};
