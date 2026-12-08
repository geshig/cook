/**
 * Recipes can be loaded ahead with a future created_at (one SQL for a whole
 * month). A recipe counts as published once that moment has passed; rows
 * without a date are old book recipes and always published.
 */
export function isPublished(createdAt: string | null | undefined, now = Date.now()): boolean {
  return !createdAt || new Date(createdAt).getTime() <= now;
}
