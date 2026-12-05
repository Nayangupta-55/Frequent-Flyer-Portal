export const ANALYTICS_LABEL = 'End-to-End Frequent Flyer Portal';

export function track(action) {
  console.log(`[Analytics] User interacted with ${ANALYTICS_LABEL}: ${action}`);
}

// Strips HTML tags and angle brackets so no markup can reach state or the DOM.
export function sanitize(value) {
  return String(value ?? '')
    .replace(/<[^>]*>/g, '')
    .replace(/[<>]/g, '')
    .replace(/javascript:/gi, '')
    .trim();
}

export function tierOf(points) {
  if (points >= 50000) return 'Platinum';
  if (points >= 25000) return 'Gold';
  if (points >= 10000) return 'Silver';
  return 'Blue';
}

export const TIERS = ['Blue', 'Silver', 'Gold', 'Platinum'];

export function validate({ name, email, points }) {
  const errors = {};
  const cleanName = sanitize(name);
  if (cleanName.length < 2) errors.name = 'Enter the member’s full name (at least 2 characters).';
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(sanitize(email))) errors.email = 'Enter a valid email, like name@example.com.';
  if (!/^\d+$/.test(String(points).trim()) || Number(points) > 10000000) {
    errors.points = 'Enter whole points between 0 and 10,000,000.';
  }
  return errors;
}
