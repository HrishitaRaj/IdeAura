import { useEffect, useState } from 'react';
import { Plus, Trash2, Edit2, Save } from 'lucide-react';
import { getNotes, saveNotes, uid, getIdeas } from '@/lib/store';
import { ChecklistItem } from '@/lib/types';
import { Note } from '@/lib/types';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';

export default function NotesPage() {
  const [notes, setNotes] = useState<Note[]>([]);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [form, setForm] = useState<any>({ title: '', hook: '', body: '', cta: '', ideaId: undefined, checklist: [] as ChecklistItem[] });
  const [autoSaveTimer, setAutoSaveTimer] = useState<number | null>(null);

  useEffect(() => {
    const loaded = getNotes();
    setNotes(loaded);
    if (loaded.length > 0) {
      setActiveId(loaded[0].id);
      setForm({
        title: loaded[0].title,
        hook: loaded[0].hook,
        body: loaded[0].body,
        cta: loaded[0].cta,
        ideaId: loaded[0].ideaId,
        checklist: (loaded[0] as any).checklist ?? [],
      });
    }
  }, []);

  const persist = (updated: Note[]) => { setNotes(updated); saveNotes(updated); };

  const selectNote = (note: Note) => {
    setActiveId(note.id);
    setForm({ title: note.title, hook: note.hook, body: note.body, cta: note.cta });
  };

  const createNew = () => {
    const n: Note = { id: uid(), title: 'Untitled', hook: '', body: '', cta: '', createdAt: new Date().toISOString().split('T')[0] };
    (n as any).checklist = [];
    const updated = [n, ...notes];
    persist(updated);
    selectNote(n);
  };

  const saveActive = () => {
    if (!activeId) return;
    // Save previous version for basic undo/versioning
    try {
      const prev = notes.find(n => n.id === activeId);
      if (prev) {
        const key = `note_versions_${activeId}`;
        const raw = localStorage.getItem(key);
        const arr = raw ? JSON.parse(raw) : [];
        arr.unshift(prev);
        localStorage.setItem(key, JSON.stringify(arr.slice(0, 10))); // keep last 10
      }
    } catch {}

    persist(notes.map(n => n.id === activeId ? { ...n, ...form } : n));
  };

  const deleteNote = (id: string) => {
    const updated = notes.filter(n => n.id !== id);
    persist(updated);
    if (activeId === id) {
      if (updated.length > 0) selectNote(updated[0]);
      else { setActiveId(null); setForm({ title: '', hook: '', body: '', cta: '' }); }
    }
  };

  const active = notes.find(n => n.id === activeId);

  const ideas = getIdeas();

  // Auto-save on form changes (debounced)
  useEffect(() => {
    if (!activeId) return;
    if (autoSaveTimer) window.clearTimeout(autoSaveTimer);
    const t = window.setTimeout(() => saveActive(), 1000);
    setAutoSaveTimer(t as unknown as number);
    return () => { window.clearTimeout(t); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [form, activeId]);

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="font-display text-2xl font-semibold text-foreground">Notes ✍️</h2>
        <Button onClick={createNew} size="sm" className="rounded-full gap-1 bg-primary text-primary-foreground hover:bg-primary/90">
          <Plus size={16} /> New
        </Button>
      </div>

      <div className="flex gap-4 min-h-[400px]">
        {/* Sidebar */}
        <div className="w-48 shrink-0 space-y-1 hidden sm:block">
          {notes.map(n => (
            <button
              key={n.id}
              onClick={() => selectNote(n)}
              className={`w-full text-left p-3 rounded-xl text-sm transition-all ${n.id === activeId ? 'bg-secondary text-secondary-foreground font-medium' : 'text-muted-foreground hover:bg-secondary/50'}`}
            >
              <span className="truncate block">{n.title || 'Untitled'}</span>
              <span className="text-[10px] text-muted-foreground">{n.createdAt}</span>
            </button>
          ))}
        </div>

        {/* Mobile note list */}
        {!active && (
          <div className="sm:hidden w-full space-y-2">
            {notes.map(n => (
              <button key={n.id} onClick={() => selectNote(n)} className="w-full text-left glass-card p-3 text-sm">
                <span className="font-medium text-foreground">{n.title || 'Untitled'}</span>
              </button>
            ))}
          </div>
        )}

        {/* Editor */}
        {active && (
          <div className="flex-1 glass-card p-5 space-y-4">
            <div className="flex items-center justify-between">
              <Input
                value={form.title}
                onChange={e => setForm(f => ({ ...f, title: e.target.value }))}
                placeholder="Note title"
                className="text-lg font-semibold border-none bg-transparent p-0 h-auto focus-visible:ring-0 text-foreground placeholder:text-muted-foreground"
              />
              <div className="flex gap-1">
                <Button variant="ghost" size="icon" className="h-8 w-8 text-muted-foreground hover:text-foreground" onClick={saveActive}><Save size={14} /></Button>
                <Button variant="ghost" size="icon" className="h-8 w-8 text-muted-foreground hover:text-destructive sm:hidden" onClick={() => { setActiveId(null); }}><Edit2 size={14} /></Button>
                <Button variant="ghost" size="icon" className="h-8 w-8 text-muted-foreground hover:text-destructive" onClick={() => deleteNote(active.id)}><Trash2 size={14} /></Button>
              </div>
            </div>

            <div className="space-y-3">
              <div>
                <label className="text-xs text-muted-foreground font-medium mb-1 block">🪝 Hook</label>
                <Textarea rows={2} value={form.hook} onChange={e => setForm(f => ({ ...f, hook: e.target.value }))} placeholder="Grab their attention..." className="rounded-xl bg-background border-border resize-none" />
              </div>
              <div>
                <label className="text-xs text-muted-foreground font-medium mb-1 block">🔗 Linked Idea</label>
                <select value={form.ideaId ?? ''} onChange={e => setForm(f => ({ ...f, ideaId: e.target.value || undefined }))} className="w-full rounded-xl bg-background border-border p-2">
                  <option value="">(none)</option>
                  {ideas.map(i => <option key={i.id} value={i.id}>{i.title}</option>)}
                </select>
              </div>
              <div>
                <label className="text-xs text-muted-foreground font-medium mb-1 block">✅ Checklist</label>
                <div className="space-y-2">
                  {(form.checklist || []).map((it: ChecklistItem, idx: number) => (
                    <div key={it.id} className="flex items-center gap-2">
                      <input type="checkbox" checked={it.done} onChange={() => setForm(f => ({ ...f, checklist: (f.checklist || []).map((ci: ChecklistItem, j:number) => j===idx?{...ci, done:!ci.done}:ci) }))} />
                      <input value={it.text} onChange={e => setForm(f => ({ ...f, checklist: (f.checklist || []).map((ci: ChecklistItem, j:number) => j===idx?{...ci, text:e.target.value}:ci) }))} className="flex-1 rounded-md p-2 bg-background border-border" />
                      <button onClick={() => setForm(f => ({ ...f, checklist: (f.checklist || []).filter((_:any, j:number)=>j!==idx) }))} className="text-sm text-destructive">Remove</button>
                    </div>
                  ))}
                  <div className="flex gap-2">
                    <input placeholder="Add an item" onKeyDown={e => { if (e.key === 'Enter') { const text = (e.target as HTMLInputElement).value.trim(); if (text) { setForm(f => ({ ...f, checklist: [...(f.checklist||[]), { id: uid(), text, done: false }] })); (e.target as HTMLInputElement).value=''; } } }} className="flex-1 rounded-md p-2 bg-background border-border" />
                  </div>
                </div>
              </div>
              <div>
                <label className="text-xs text-muted-foreground font-medium mb-1 block">📝 Body</label>
                <Textarea rows={6} value={form.body} onChange={e => setForm(f => ({ ...f, body: e.target.value }))} placeholder="The main content..." className="rounded-xl bg-background border-border resize-none" />
              </div>
              <div>
                <label className="text-xs text-muted-foreground font-medium mb-1 block">🎯 CTA</label>
                <Textarea rows={2} value={form.cta} onChange={e => setForm(f => ({ ...f, cta: e.target.value }))} placeholder="What should they do next?" className="rounded-xl bg-background border-border resize-none" />
              </div>
            </div>
          </div>
        )}

        {!active && notes.length === 0 && (
          <div className="flex-1 flex items-center justify-center text-muted-foreground text-sm">
            Create your first note to get started ✨
          </div>
        )}
      </div>
    </div>
  );
}
