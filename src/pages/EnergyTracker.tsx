import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Zap, TrendingDown, TrendingUp } from 'lucide-react';
import { getEnergyLogs, saveEnergyLogs, uid } from '@/lib/store';
import { EnergyLog } from '@/lib/types';
import { Button } from '@/components/ui/button';
import { Slider } from '@/components/ui/slider';
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';

export default function EnergyTracker() {
  const [searchParams] = useSearchParams();
  const [logs, setLogs] = useState<EnergyLog[]>([]);
  const [showCheckin, setShowCheckin] = useState(false);
  const [form, setForm] = useState({ energy: 70, stress: 30, motivation: 70 });

  const today = new Date().toISOString().split('T')[0];

  useEffect(() => {
    setLogs(getEnergyLogs());
    if (searchParams.get('checkin') === '1') setShowCheckin(true);
  }, []);

  const persist = (updated: EnergyLog[]) => { setLogs(updated); saveEnergyLogs(updated); };

  const saveCheckin = () => {
    const existing = logs.findIndex(l => l.date === today);
    let updated: EnergyLog[];
    if (existing >= 0) {
      updated = logs.map((l, i) => i === existing ? { ...l, ...form } : l);
    } else {
      updated = [...logs, { id: uid(), date: today, ...form }];
    }
    persist(updated);
    setShowCheckin(false);
  };

  const sorted = [...logs].sort((a, b) => a.date.localeCompare(b.date));
  const last7 = sorted.slice(-7);
  const latest = sorted[sorted.length - 1];

  // Insight
  const highEnergyDays = last7.filter(l => l.energy >= 70);
  const insight = highEnergyDays.length >= 4
    ? "You perform best when energy is above 70% — you've been in the zone! 🌟"
    : highEnergyDays.length >= 2
    ? "Some good energy days this week. Try to notice what helps you recharge. 🌿"
    : "Your energy has been low lately. Be gentle with yourself — rest is productive too. 💜";

  const chartData = last7.map(l => ({
    date: new Date(l.date).toLocaleDateString('en', { weekday: 'short' }),
    Energy: l.energy,
    Stress: l.stress,
    Motivation: l.motivation,
  }));

  const todayLog = logs.find(l => l.date === today);

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <h2 className="font-display text-2xl font-semibold text-foreground">Energy ⚡</h2>
        <Button onClick={() => setShowCheckin(!showCheckin)} size="sm" className="rounded-full gap-1 bg-primary text-primary-foreground hover:bg-primary/90">
          <Zap size={16} /> {todayLog ? 'Update' : 'Check-in'}
        </Button>
      </div>

      {/* Check-in */}
      {showCheckin && (
        <div className="glass-card p-5 space-y-5 animate-fade-in">
          <h3 className="font-display text-lg font-semibold text-foreground">How are you feeling today?</h3>
          {[
            { key: 'energy' as const, label: '⚡ Energy', color: 'bg-primary' },
            { key: 'stress' as const, label: '😤 Stress', color: 'bg-accent' },
            { key: 'motivation' as const, label: '🔥 Motivation', color: 'bg-primary' },
          ].map(item => (
            <div key={item.key} className="space-y-2">
              <div className="flex justify-between text-sm">
                <span className="text-foreground font-medium">{item.label}</span>
                <span className="text-muted-foreground">{form[item.key]}%</span>
              </div>
              <Slider
                value={[form[item.key]]}
                onValueChange={([v]) => setForm(f => ({ ...f, [item.key]: v }))}
                max={100}
                step={1}
                className="w-full"
              />
            </div>
          ))}
          <Button onClick={saveCheckin} className="w-full rounded-xl bg-primary text-primary-foreground hover:bg-primary/90">
            Save Check-in
          </Button>
        </div>
      )}

      {/* Insight */}
      <div className="glass-card p-4">
        <p className="text-sm text-foreground leading-relaxed">{insight}</p>
      </div>

      {/* Current Score */}
      {latest && (
        <div className="grid grid-cols-3 gap-3">
          <div className="stat-card items-center text-center">
            <span className="text-2xl font-semibold text-foreground">{latest.energy}%</span>
            <span className="text-xs text-muted-foreground">Energy</span>
          </div>
          <div className="stat-card items-center text-center">
            <span className="text-2xl font-semibold text-foreground">{latest.stress}%</span>
            <span className="text-xs text-muted-foreground">Stress</span>
          </div>
          <div className="stat-card items-center text-center">
            <span className="text-2xl font-semibold text-foreground">{latest.motivation}%</span>
            <span className="text-xs text-muted-foreground">Motivation</span>
          </div>
        </div>
      )}

      {/* Chart */}
      {chartData.length > 1 && (
        <div className="glass-card p-4">
          <h3 className="text-sm font-medium text-foreground mb-3">Last 7 Days</h3>
          <ResponsiveContainer width="100%" height={200}>
            <AreaChart data={chartData}>
              <defs>
                <linearGradient id="energyGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="hsl(262, 60%, 62%)" stopOpacity={0.3} />
                  <stop offset="100%" stopColor="hsl(262, 60%, 62%)" stopOpacity={0} />
                </linearGradient>
                <linearGradient id="motivGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="hsl(330, 60%, 70%)" stopOpacity={0.3} />
                  <stop offset="100%" stopColor="hsl(330, 60%, 70%)" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(270, 20%, 90%)" />
              <XAxis dataKey="date" tick={{ fontSize: 11, fill: 'hsl(260, 10%, 50%)' }} axisLine={false} tickLine={false} />
              <YAxis domain={[0, 100]} tick={{ fontSize: 11, fill: 'hsl(260, 10%, 50%)' }} axisLine={false} tickLine={false} />
              <Tooltip contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 20px rgba(0,0,0,0.08)', fontSize: '12px' }} />
              <Area type="monotone" dataKey="Energy" stroke="hsl(262, 60%, 62%)" fill="url(#energyGrad)" strokeWidth={2} />
              <Area type="monotone" dataKey="Motivation" stroke="hsl(330, 60%, 70%)" fill="url(#motivGrad)" strokeWidth={2} />
              <Area type="monotone" dataKey="Stress" stroke="hsl(0, 60%, 55%)" fill="none" strokeWidth={1.5} strokeDasharray="4 4" />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      )}
    </div>
  );
}
