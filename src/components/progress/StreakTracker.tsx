import React from 'react';
import { Flame } from 'lucide-react';
import { calculateStreak, getPosts } from '@/lib/store';

export default function StreakTracker() {
  const posts = getPosts();
  const streak = calculateStreak(posts);

  return (
    <div className="glass-card p-6 rounded-3xl flex flex-col md:flex-row items-start md:items-center gap-4">
      <div className="flex-shrink-0 p-4 rounded-xl bg-primary/10 flex items-center justify-center">
        <Flame className="text-primary" size={28} />
      </div>

      <div className="flex-1">
        <div className="text-sm text-muted-foreground">Current Streak</div>
        <div className="text-3xl font-semibold text-foreground mt-1">{streak} <span className="text-base text-muted-foreground">days</span></div>
        <div className="text-sm text-muted-foreground mt-2">Keep the streak going — mark posts as completed to maintain momentum.</div>
      </div>
    </div>
  );
}
