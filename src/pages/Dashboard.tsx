import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Lightbulb, Calendar, Zap, Plus, TrendingUp, Flame } from 'lucide-react';
import { getIdeas, getPosts, getEnergyLogs, calculateStreak } from '@/lib/store';
import { Button } from '@/components/ui/button';
import CombinedProgress from '@/components/progress/CombinedProgress';
import Onboarding from '@/components/onboarding/Onboarding';
import { useAuth } from '@/lib/auth-context';
import { isOnboardingShown } from '@/lib/onboarding';

export default function Dashboard() {
  const [stats, setStats] = useState({ ideas: 0, postsThisWeek: 0, streak: 0, latestEnergy: 0 });

  useEffect(() => {
    const ideas = getIdeas();
    const posts = getPosts();
    const energy = getEnergyLogs();
    const now = new Date();
    const weekAgo = new Date(now);
    weekAgo.setDate(weekAgo.getDate() - 7);

    const postsThisWeek = posts.filter(p => p.completed && new Date(p.date) >= weekAgo).length;
    const streak = calculateStreak(posts);
    const sorted = [...energy].sort((a, b) => b.date.localeCompare(a.date));
    const latestEnergy = sorted[0]?.energy ?? 0;

    setStats({ ideas: ideas.length, postsThisWeek, streak, latestEnergy });
  }, []);

  return (
    <div className="space-y-6">
      {/* Greeting */}
      <div className="gradient-bg rounded-3xl p-6">
        <h2 className="font-display text-2xl font-semibold text-foreground">Welcome back ✨</h2>
        <p className="text-muted-foreground mt-1 text-sm">Your creative space is ready. Let's make something great today.</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 gap-3">
        <div className="stat-card">
          <span className="text-xs text-muted-foreground font-medium">Total Ideas</span>
          <span className="text-2xl font-semibold text-foreground">{stats.ideas}</span>
          <Lightbulb size={16} className="text-primary" />
        </div>
        <div className="stat-card">
          <span className="text-xs text-muted-foreground font-medium">Posts This Week</span>
          <span className="text-2xl font-semibold text-foreground">{stats.postsThisWeek}</span>
          <TrendingUp size={16} className="text-primary" />
        </div>
        <div className="stat-card">
          <span className="text-xs text-muted-foreground font-medium">Current Streak</span>
          <span className="text-2xl font-semibold text-foreground">{stats.streak} 🔥</span>
          <Flame size={16} className="text-primary" />
        </div>
        <div className="stat-card">
          <span className="text-xs text-muted-foreground font-medium">Energy Level</span>
          <div className="flex items-center gap-2">
            <span className="text-2xl font-semibold text-foreground">{stats.latestEnergy}%</span>
          </div>
          <Zap size={16} className="text-primary" />
        </div>
      </div>

      {/* Progress widgets */}
      <div>
        <CombinedProgress />
      </div>
      { /* show onboarding for new logged-in users */ }
      {(() => {
        try {
          const { user } = useAuth();
          return user && !isOnboardingShown() ? <Onboarding /> : null;
        } catch {
          return null;
        }
      })()}
      <div className="space-y-2">
        <h3 className="font-display text-lg font-semibold text-foreground">Quick Actions</h3>
        <div className="flex flex-wrap gap-2">
          <Button asChild variant="outline" className="rounded-full gap-2 border-border bg-card hover:bg-secondary">
            <Link to="/ideas?new=1"><Plus size={16} /> Add Idea</Link>
          </Button>
          <Button asChild variant="outline" className="rounded-full gap-2 border-border bg-card hover:bg-secondary">
            <Link to="/calendar?new=1"><Calendar size={16} /> Add Post</Link>
          </Button>
          <Button asChild variant="outline" className="rounded-full gap-2 border-border bg-card hover:bg-secondary">
            <Link to="/energy?checkin=1"><Zap size={16} /> Check-in Energy</Link>
          </Button>
        </div>
      </div>
    </div>
  );
}
