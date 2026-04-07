import { getPosts, savePosts } from './store';

export type DailyCount = { date: string; count: number };

// Toggle completion for a scheduled post by id
export function togglePostCompletion(id: string) {
  const posts = getPosts();
  const idx = posts.findIndex(p => p.id === id);
  if (idx === -1) return;
  posts[idx].completed = !posts[idx].completed;
  savePosts(posts);
}

// Mark a post as completed by ISO-date (yyyy-mm-dd) if a scheduled post exists for that date
export function markCompletedByDate(dateIso: string) {
  const posts = getPosts();
  const found = posts.find(p => p.date === dateIso);
  if (!found) return false;
  if (!found.completed) {
    found.completed = true;
    savePosts(posts);
  }
  return true;
}

// Get daily completed counts for the last `days` days (including today)
export function getDailyCompletedCounts(days = 30): DailyCount[] {
  const posts = getPosts();
  const result: DailyCount[] = [];
  const today = new Date();

  for (let i = days - 1; i >= 0; i--) {
    const d = new Date(today);
    d.setDate(d.getDate() - i);
    const iso = d.toISOString().split('T')[0];
    const count = posts.filter(p => p.completed && p.date === iso).length;
    result.push({ date: iso, count });
  }

  return result;
}

// Weekly and monthly aggregation helpers
export function getCountsForRange(startIso: string, endIso: string) {
  const posts = getPosts();
  return posts.filter(p => p.completed && p.date >= startIso && p.date <= endIso).length;
}
