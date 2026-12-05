// src/utils/sanitize.js
// Strips HTML tags and normalizes whitespace to prevent NoSQL injection
// and XSS vectors when data is later displayed.

const HTML_TAG_RE    = /<[^>]*>/g;
const FIRESTORE_OP   = /[{}$]/g;   // Firestore special characters

/**
 * Sanitize a user-supplied string:
 *   1. Strip HTML tags
 *   2. Remove Firestore operator characters ($, {, })
 *   3. Trim and collapse internal whitespace
 */
export function sanitize(input) {
  if (typeof input !== 'string') return '';
  return input
    .replace(HTML_TAG_RE, '')
    .replace(FIRESTORE_OP, '')
    .trim()
    .replace(/\s+/g, ' ');
}
