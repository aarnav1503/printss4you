export { appRequest as apiRequest } from '../utils/apiClient';

export function statusSlug(status = '') {
  return `st-${String(status).toLowerCase().replace(/[^a-z0-9]+/g, '-')}`;
}

export function formatShortDate(iso) {
  if (!iso) return '';
  try {
    return new Date(iso).toLocaleDateString('en-IN', {
      day: 'numeric',
      month: 'short',
    });
  } catch {
    return '';
  }
}
