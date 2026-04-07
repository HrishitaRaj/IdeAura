import { useEffect, useState, useRef, DragEvent } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Plus, Check, ChevronLeft, ChevronRight, Flame, GripVertical, CalendarDays, LayoutGrid } from 'lucide-react';
import { getPosts, savePosts, uid, calculateStreak } from '@/lib/store';
import { ScheduledPost, Platform } from '@/lib/types';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { motion, AnimatePresence } from 'framer-motion';

const PLATFORMS: Platform[] = ['Instagram', 'YouTube', 'Blog', 'Twitter', 'TikTok', 'LinkedIn'];

const platformColors: Record<Platform, string> = {
  Instagram: 'bg-pink-light text-pink',
  YouTube: 'bg-destructive/10 text-destructive',
  Blog: 'bg-sky text-foreground',
  Twitter: 'bg-sky text-foreground',
  TikTok: 'bg-mint text-foreground',
  LinkedIn: 'bg-lavender-light text-lavender',
};

type ViewMode = 'week' | 'month';

function getWeekDates(offset: number) {
  const today = new Date();
  const start = new Date(today);
  start.setDate(today.getDate() - today.getDay() + 1 + offset * 7);
  return Array.from({ length: 7 }, (_, i) => {
    const d = new Date(start);
    d.setDate(start.getDate() + i);
    return d.toISOString().split('T')[0];
  });
}

function getMonthDates(offset: number) {
  const today = new Date();
  const year = today.getFullYear();
  const month = today.getMonth() + offset;
  const first = new Date(year, month, 1);
  const last = new Date(year, month + 1, 0);
  // Pad to start on Monday
  const startDay = (first.getDay() + 6) % 7; // 0=Mon
  const dates: string[] = [];
  for (let i = -startDay; i <= last.getDate() - 1 + (6 - (last.getDay() + 6) % 7); i++) {
    const d = new Date(year, month, i + 1);
    dates.push(d.toISOString().split('T')[0]);
  }
  return dates;
}

const dayNames = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

export default function ContentCalendar() {
  const [searchParams] = useSearchParams();
  const [posts, setPosts] = useState<ScheduledPost[]>([]);
  const [offset, setOffset] = useState(0);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [form, setForm] = useState({ title: '', platform: 'Instagram' as Platform, date: '' });
  const [viewMode, setViewMode] = useState<ViewMode>('week');
  const [draggedPost, setDraggedPost] = useState<string | null>(null);
  const [dragOverDate, setDragOverDate] = useState<string | null>(null);

  const today = new Date().toISOString().split('T')[0];
  const dates = viewMode === 'week' ? getWeekDates(offset) : getMonthDates(offset);

  const currentMonth = (() => {
    if (viewMode === 'week') {
      const first = new Date(dates[0]);
      const last = new Date(dates[6]);
      if (first.getMonth() === last.getMonth()) return first.toLocaleDateString('en', { month: 'long', year: 'numeric' });
      return `${first.toLocaleDateString('en', { month: 'short' })} – ${last.toLocaleDateString('en', { month: 'short', year: 'numeric' })}`;
    }
    const mid = new Date(dates[Math.floor(dates.length / 2)]);
    return mid.toLocaleDateString('en', { month: 'long', year: 'numeric' });
  })();

  useEffect(() => {
    setPosts(getPosts());
    if (searchParams.get('new') === '1') {
      setForm({ title: '', platform: 'Instagram', date: today });
      setDialogOpen(true);
    }
  }, []);

  const persist = (updated: ScheduledPost[]) => { setPosts(updated); savePosts(updated); };

  const addPost = () => {
    if (!form.title.trim() || !form.date) return;
    persist([...posts, { id: uid(), ...form, completed: false }]);
    setDialogOpen(false);
  };

  const toggleComplete = (id: string) => {
    persist(posts.map(p => p.id === id ? { ...p, completed: !p.completed } : p));
  };

  // Drag and drop
  const handleDragStart = (e: DragEvent, postId: string) => {
    setDraggedPost(postId);
    e.dataTransfer.effectAllowed = 'move';
  };

  const handleDragOver = (e: DragEvent, date: string) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
    setDragOverDate(date);
  };

  const handleDragLeave = () => setDragOverDate(null);

  const handleDrop = (e: DragEvent, targetDate: string) => {
    e.preventDefault();
    setDragOverDate(null);
    if (!draggedPost) return;
    persist(posts.map(p => p.id === draggedPost ? { ...p, date: targetDate } : p));
    setDraggedPost(null);
  };

  const streak = calculateStreak(posts);

  // Check if a date is in current month (for month view fading)
  const isCurrentMonth = (dateStr: string) => {
    if (viewMode === 'week') return true;
    const mid = new Date(dates[Math.floor(dates.length / 2)]);
    const d = new Date(dateStr);
    return d.getMonth() === mid.getMonth();
  };

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <h2 className="font-display text-2xl font-semibold text-foreground">Calendar 📅</h2>
        <div className="flex items-center gap-2">
          <Badge variant="secondary" className="gap-1 text-sm"><Flame size={14} /> {streak} day streak</Badge>
          <Button onClick={() => { setForm({ title: '', platform: 'Instagram', date: today }); setDialogOpen(true); }} size="sm" className="rounded-full gap-1 bg-primary text-primary-foreground hover:bg-primary/90">
            <Plus size={16} /> Add
          </Button>
        </div>
      </div>

      {/* View toggle + Nav */}
      <div className="flex items-center justify-between">
        <Button variant="ghost" size="icon" onClick={() => setOffset(o => o - 1)} className="text-muted-foreground hover:text-foreground">
          <ChevronLeft size={18} />
        </Button>
        <div className="flex items-center gap-3">
          <span className="text-sm font-medium text-foreground">{currentMonth}</span>
          <div className="flex bg-muted rounded-xl p-0.5">
            <button
              onClick={() => { setViewMode('week'); setOffset(0); }}
              className={`flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${viewMode === 'week' ? 'bg-card text-foreground shadow-sm' : 'text-muted-foreground'}`}
            >
              <CalendarDays size={12} /> Week
            </button>
            <button
              onClick={() => { setViewMode('month'); setOffset(0); }}
              className={`flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${viewMode === 'month' ? 'bg-card text-foreground shadow-sm' : 'text-muted-foreground'}`}
            >
              <LayoutGrid size={12} /> Month
            </button>
          </div>
        </div>
        <Button variant="ghost" size="icon" onClick={() => setOffset(o => o + 1)} className="text-muted-foreground hover:text-foreground">
          <ChevronRight size={18} />
        </Button>
      </div>

      {/* Day headers */}
      <div className="grid grid-cols-7 gap-1.5">
        {dayNames.map(d => (
          <div key={d} className="text-center text-[10px] font-semibold text-muted-foreground uppercase tracking-wider py-1">
            {d}
          </div>
        ))}
      </div>

      {/* Calendar grid */}
      <motion.div
        key={`${viewMode}-${offset}`}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.2 }}
        className="grid grid-cols-7 gap-1.5"
      >
        {dates.map((date) => {
          const dayPosts = posts.filter(p => p.date === date);
          const isToday = date === today;
          const inMonth = isCurrentMonth(date);
          const isDragOver = dragOverDate === date;

          return (
            <div
              key={date}
              className={`rounded-2xl p-2 flex flex-col transition-all duration-200 border ${
                viewMode === 'week' ? 'min-h-[140px]' : 'min-h-[90px]'
              } ${isToday ? 'border-primary/40 bg-primary/5' : isDragOver ? 'border-primary/30 bg-primary/5' : 'border-border/50 bg-card/60'} ${
                !inMonth ? 'opacity-40' : ''
              }`}
              onDragOver={(e) => handleDragOver(e, date)}
              onDragLeave={handleDragLeave}
              onDrop={(e) => handleDrop(e, date)}
            >
              <div className={`text-right mb-1 ${viewMode === 'month' ? 'text-xs' : 'text-sm'}`}>
                <span className={`inline-flex items-center justify-center ${
                  isToday ? 'bg-primary text-primary-foreground rounded-full w-6 h-6 text-xs font-bold' : 'font-medium text-foreground'
                }`}>
                  {new Date(date + 'T00:00:00').getDate()}
                </span>
              </div>
              <div className="space-y-1 flex-1 overflow-hidden">
                {dayPosts.map(post => (
                  <div
                    key={post.id}
                    draggable
                    onDragStart={(e) => handleDragStart(e, post.id)}
                    onClick={() => toggleComplete(post.id)}
                    className={`group flex items-center gap-1 p-1.5 rounded-lg cursor-pointer transition-all text-[10px] leading-tight ${
                      post.completed
                        ? 'bg-mint/60 line-through text-muted-foreground'
                        : `${platformColors[post.platform]} hover:shadow-sm`
                    }`}
                  >
                    <GripVertical size={8} className="opacity-0 group-hover:opacity-50 shrink-0 cursor-grab" />
                    {post.completed && <Check size={10} className="shrink-0" />}
                    <span className="truncate font-medium">{post.title}</span>
                  </div>
                ))}
              </div>
            </div>
          );
        })}
      </motion.div>

      {/* Add dialog */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="rounded-3xl border-border bg-card">
          <DialogHeader><DialogTitle className="font-display">Schedule a Post</DialogTitle></DialogHeader>
          <div className="space-y-4">
            <div>
              <label className="text-xs font-medium text-muted-foreground mb-1.5 block">Title</label>
              <Input placeholder="What are you posting?" value={form.title} onChange={e => setForm(f => ({ ...f, title: e.target.value }))} className="rounded-xl bg-background border-border" />
            </div>
            <div>
              <label className="text-xs font-medium text-muted-foreground mb-1.5 block">Platform</label>
              <Select value={form.platform} onValueChange={v => setForm(f => ({ ...f, platform: v as Platform }))}>
                <SelectTrigger className="rounded-xl bg-background border-border"><SelectValue /></SelectTrigger>
                <SelectContent>{PLATFORMS.map(p => <SelectItem key={p} value={p}>{p}</SelectItem>)}</SelectContent>
              </Select>
            </div>
            <div>
              <label className="text-xs font-medium text-muted-foreground mb-1.5 block">Date</label>
              <Input type="date" value={form.date} onChange={e => setForm(f => ({ ...f, date: e.target.value }))} className="rounded-xl bg-background border-border" />
            </div>
            <Button onClick={addPost} className="w-full rounded-xl bg-primary text-primary-foreground hover:bg-primary/90">Schedule</Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
