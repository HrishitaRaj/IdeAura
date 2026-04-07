import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Plus, Search, X, Edit2, Trash2 } from 'lucide-react';
import { getIdeas, saveIdeas, uid } from '@/lib/store';
import { Idea, Platform, ContentType, IdeaStatus } from '@/lib/types';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';

const PLATFORMS: Platform[] = ['Instagram', 'YouTube', 'Blog', 'Twitter', 'TikTok', 'LinkedIn'];
const TYPES: ContentType[] = ['Reel', 'Post', 'Video', 'Story', 'Article', 'Thread'];
const STATUSES: IdeaStatus[] = ['Raw', 'Drafted', 'Posted'];

const statusColor: Record<IdeaStatus, string> = {
  Raw: 'bg-peach text-accent-foreground',
  Drafted: 'bg-lavender-light text-primary',
  Posted: 'bg-mint text-secondary-foreground',
};

export default function IdeaVault() {
  const [searchParams] = useSearchParams();
  const [ideas, setIdeas] = useState<Idea[]>([]);
  const [search, setSearch] = useState('');
  const [filterStatus, setFilterStatus] = useState<IdeaStatus | 'All'>('All');
  const [filterPlatform, setFilterPlatform] = useState<Platform | 'All'>('All');
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState<Idea | null>(null);
  const [form, setForm] = useState({ title: '', tags: [] as Platform[], contentType: 'Post' as ContentType, status: 'Raw' as IdeaStatus });

  useEffect(() => {
    setIdeas(getIdeas());
    if (searchParams.get('new') === '1') openNew();
  }, []);

  const persist = (updated: Idea[]) => { setIdeas(updated); saveIdeas(updated); };

  const openNew = () => {
    setEditing(null);
    setForm({ title: '', tags: [], contentType: 'Post', status: 'Raw' });
    setDialogOpen(true);
  };

  const openEdit = (idea: Idea) => {
    setEditing(idea);
    setForm({ title: idea.title, tags: [...idea.tags], contentType: idea.contentType, status: idea.status });
    setDialogOpen(true);
  };

  const handleSave = () => {
    if (!form.title.trim()) return;
    if (editing) {
      persist(ideas.map(i => i.id === editing.id ? { ...i, ...form } : i));
    } else {
      persist([{ id: uid(), ...form, createdAt: new Date().toISOString().split('T')[0] }, ...ideas]);
    }
    setDialogOpen(false);
  };

  const handleDelete = (id: string) => persist(ideas.filter(i => i.id !== id));

  const toggleTag = (tag: Platform) => {
    setForm(f => ({
      ...f,
      tags: f.tags.includes(tag) ? f.tags.filter(t => t !== tag) : [...f.tags, tag],
    }));
  };

  const filtered = ideas.filter(i => {
    if (search && !i.title.toLowerCase().includes(search.toLowerCase())) return false;
    if (filterStatus !== 'All' && i.status !== filterStatus) return false;
    if (filterPlatform !== 'All' && !i.tags.includes(filterPlatform)) return false;
    return true;
  });

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="font-display text-2xl font-semibold text-foreground">Idea Vault 🧠</h2>
        <Button onClick={openNew} size="sm" className="rounded-full gap-1 bg-primary text-primary-foreground hover:bg-primary/90">
          <Plus size={16} /> New
        </Button>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap gap-2">
        <div className="relative flex-1 min-w-[200px]">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
          <Input placeholder="Search ideas..." value={search} onChange={e => setSearch(e.target.value)} className="pl-9 rounded-full bg-card border-border" />
        </div>
        <Select value={filterStatus} onValueChange={v => setFilterStatus(v as IdeaStatus | 'All')}>
          <SelectTrigger className="w-28 rounded-full bg-card border-border"><SelectValue /></SelectTrigger>
          <SelectContent>
            <SelectItem value="All">All Status</SelectItem>
            {STATUSES.map(s => <SelectItem key={s} value={s}>{s}</SelectItem>)}
          </SelectContent>
        </Select>
        <Select value={filterPlatform} onValueChange={v => setFilterPlatform(v as Platform | 'All')}>
          <SelectTrigger className="w-32 rounded-full bg-card border-border"><SelectValue /></SelectTrigger>
          <SelectContent>
            <SelectItem value="All">All Platforms</SelectItem>
            {PLATFORMS.map(p => <SelectItem key={p} value={p}>{p}</SelectItem>)}
          </SelectContent>
        </Select>
      </div>

      {/* Cards */}
      <div className="grid gap-3">
        {filtered.map(idea => (
          <div key={idea.id} className="glass-card p-4 flex items-start justify-between gap-3 animate-fade-in">
            <div className="flex-1 min-w-0">
              <h3 className="font-medium text-foreground truncate">{idea.title}</h3>
              <div className="flex flex-wrap gap-1.5 mt-2">
                <Badge className={`text-xs ${statusColor[idea.status]}`}>{idea.status}</Badge>
                <Badge variant="outline" className="text-xs border-border text-muted-foreground">{idea.contentType}</Badge>
                {idea.tags.map(t => <Badge key={t} variant="secondary" className="text-xs">{t}</Badge>)}
              </div>
            </div>
            <div className="flex gap-1 shrink-0">
              <Button variant="ghost" size="icon" className="h-8 w-8 text-muted-foreground hover:text-foreground" onClick={() => openEdit(idea)}><Edit2 size={14} /></Button>
              <Button variant="ghost" size="icon" className="h-8 w-8 text-muted-foreground hover:text-destructive" onClick={() => handleDelete(idea.id)}><Trash2 size={14} /></Button>
            </div>
          </div>
        ))}
        {filtered.length === 0 && <p className="text-center text-muted-foreground py-8 text-sm">No ideas found. Start capturing your brilliance! ✨</p>}
      </div>

      {/* Dialog */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="rounded-3xl border-border bg-card">
          <DialogHeader>
            <DialogTitle className="font-display">{editing ? 'Edit Idea' : 'New Idea'}</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <Input placeholder="What's the idea?" value={form.title} onChange={e => setForm(f => ({ ...f, title: e.target.value }))} className="rounded-xl bg-background border-border" />
            <div>
              <label className="text-xs text-muted-foreground font-medium mb-1.5 block">Platforms</label>
              <div className="flex flex-wrap gap-1.5">
                {PLATFORMS.map(p => (
                  <Badge
                    key={p}
                    variant={form.tags.includes(p) ? 'default' : 'outline'}
                    className={`cursor-pointer text-xs ${form.tags.includes(p) ? 'bg-primary text-primary-foreground' : 'border-border text-muted-foreground hover:bg-secondary'}`}
                    onClick={() => toggleTag(p)}
                  >{p}</Badge>
                ))}
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-xs text-muted-foreground font-medium mb-1.5 block">Type</label>
                <Select value={form.contentType} onValueChange={v => setForm(f => ({ ...f, contentType: v as ContentType }))}>
                  <SelectTrigger className="rounded-xl bg-background border-border"><SelectValue /></SelectTrigger>
                  <SelectContent>{TYPES.map(t => <SelectItem key={t} value={t}>{t}</SelectItem>)}</SelectContent>
                </Select>
              </div>
              <div>
                <label className="text-xs text-muted-foreground font-medium mb-1.5 block">Status</label>
                <Select value={form.status} onValueChange={v => setForm(f => ({ ...f, status: v as IdeaStatus }))}>
                  <SelectTrigger className="rounded-xl bg-background border-border"><SelectValue /></SelectTrigger>
                  <SelectContent>{STATUSES.map(s => <SelectItem key={s} value={s}>{s}</SelectItem>)}</SelectContent>
                </Select>
              </div>
            </div>
            <Button onClick={handleSave} className="w-full rounded-xl bg-primary text-primary-foreground hover:bg-primary/90">
              {editing ? 'Update' : 'Save Idea'}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
