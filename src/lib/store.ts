import { Idea, ScheduledPost, Note, EnergyLog } from './types';

const KEYS = {
  ideas: 'ideaura_ideas',
  posts: 'ideaura_posts',
  notes: 'ideaura_notes',
  energy: 'ideaura_energy',
  seeded: 'ideaura_seeded',
};

function load<T>(key: string, fallback: T[]): T[] {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch { return fallback; }
}

function save<T>(key: string, data: T[]) {
  localStorage.setItem(key, JSON.stringify(data));
}

// Generate ID
export const uid = () => crypto.randomUUID();

// --- Ideas ---
export const getIdeas = (): Idea[] => load(KEYS.ideas, []);
export const saveIdeas = (ideas: Idea[]) => save(KEYS.ideas, ideas);

// --- Posts ---
export const getPosts = (): ScheduledPost[] => load(KEYS.posts, []);
export const savePosts = (posts: ScheduledPost[]) => save(KEYS.posts, posts);

// --- Notes ---
export const getNotes = (): Note[] => load(KEYS.notes, []);
export const saveNotes = (notes: Note[]) => save(KEYS.notes, notes);

// --- Energy ---
export const getEnergyLogs = (): EnergyLog[] => load(KEYS.energy, []);
export const saveEnergyLogs = (logs: EnergyLog[]) => save(KEYS.energy, logs);

// --- Streak ---
export function calculateStreak(posts: ScheduledPost[]): number {
  const completed = posts
    .filter(p => p.completed)
    .map(p => p.date)
    .sort((a, b) => b.localeCompare(a));

  if (completed.length === 0) return 0;

  let streak = 1;
  let missedAllowance = 1; // soft streak: allow 1 miss
  const today = new Date();

  for (let i = 0; i < completed.length - 1; i++) {
    const curr = new Date(completed[i]);
    const next = new Date(completed[i + 1]);
    const diff = Math.floor((curr.getTime() - next.getTime()) / (1000 * 60 * 60 * 24));

    if (diff === 1) {
      streak++;
    } else if (diff === 2 && missedAllowance > 0) {
      missedAllowance--;
      streak++;
    } else {
      break;
    }
  }

  return streak;
}

// --- Seed data ---
export function seedIfNeeded() {
  if (localStorage.getItem(KEYS.seeded)) return;

  const today = new Date();
  const d = (offset: number) => {
    const dt = new Date(today);
    dt.setDate(dt.getDate() + offset);
    return dt.toISOString().split('T')[0];
  };

  const ideas: Idea[] = [
    { id: uid(), title: '10 Tips for Better Reels', tags: ['Instagram', 'TikTok'], contentType: 'Reel', status: 'Drafted', createdAt: d(-5) },
    { id: uid(), title: 'Why Consistency Beats Talent', tags: ['YouTube', 'Blog'], contentType: 'Video', status: 'Raw', createdAt: d(-3) },
    { id: uid(), title: 'My Morning Routine as a Creator', tags: ['Instagram'], contentType: 'Post', status: 'Posted', createdAt: d(-7) },
  ];

  const posts: ScheduledPost[] = [
    { id: uid(), title: 'Morning Routine Post', platform: 'Instagram', date: d(-2), completed: true },
    { id: uid(), title: 'Reels Tips Draft', platform: 'Instagram', date: d(-1), completed: true },
    { id: uid(), title: 'Consistency Video', platform: 'YouTube', date: d(0), completed: false },
    { id: uid(), title: 'Weekly Blog Update', platform: 'Blog', date: d(1), completed: false },
    { id: uid(), title: 'Behind the Scenes', platform: 'TikTok', date: d(3), completed: false },
  ];

  const notes: Note[] = [
    { id: uid(), title: 'Reels Tips Script', hook: 'Stop scrolling — here are 10 things that actually work.', body: 'Tip 1: Hook in the first second.\nTip 2: Use trending audio.\nTip 3: Keep it under 30 seconds.', cta: 'Save this for later and follow for more creator tips!', createdAt: d(-4) },
  ];

  const energyLogs: EnergyLog[] = Array.from({ length: 7 }, (_, i) => ({
    id: uid(),
    date: d(-6 + i),
    energy: Math.round(50 + Math.random() * 40),
    stress: Math.round(20 + Math.random() * 50),
    motivation: Math.round(40 + Math.random() * 50),
  }));

  saveIdeas(ideas);
  savePosts(posts);
  saveNotes(notes);
  saveEnergyLogs(energyLogs);
  localStorage.setItem(KEYS.seeded, 'true');
}
