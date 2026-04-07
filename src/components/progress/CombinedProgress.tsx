import React from 'react';
import { Flame } from 'lucide-react';
import { calculateStreak, getPosts } from '@/lib/store';
import { getCountsForRange } from '@/lib/progress';
import ProgressChart from './ProgressChart';
import { Button } from '@/components/ui/button';

function isoForDaysAgo(daysAgo: number) {
  const d = new Date();
  d.setDate(d.getDate() - daysAgo);
  return d.toISOString().split('T')[0];
}

export default function CombinedProgress() {
  const posts = getPosts();
  const streak = calculateStreak(posts);

  const today = isoForDaysAgo(0);
  const weekStart = isoForDaysAgo(6);
  const monthStart = isoForDaysAgo(29);

  const weekly = getCountsForRange(weekStart, today);
  const monthly = getCountsForRange(monthStart, today);

  return (
    <div className="bg-gradient-to-r from-white/60 to-white/40 shadow-lg rounded-3xl p-6">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-center">
        {/* Left: Streak */}
        <div className="flex items-center gap-4">
          <div className="flex-shrink-0 rounded-xl p-4 bg-gradient-to-br from-purple-50 to-purple-100 border border-white/50 shadow-sm">
            <Flame className="text-purple-600" size={32} />
          </div>

          <div>
            <div className="text-xs text-muted-foreground">Current Streak</div>
            <div className="flex items-baseline gap-3 mt-1">
              <div className="text-4xl font-extrabold text-foreground">{streak}</div>
              <div className="text-sm text-muted-foreground">days</div>
            </div>
            <div className="text-sm text-muted-foreground mt-2 max-w-xs">Keep the streak going — mark posts as completed to maintain momentum.</div>
          </div>
        </div>

        {/* Middle: mini chart */}
        <div className="col-span-1 md:col-span-1">
          <div className="text-xs text-muted-foreground">Recent (7 days)</div>
          <div className="mt-3 bg-white rounded-2xl p-3 shadow-sm">
            <ProgressChart compact days={7} />
          </div>
        </div>

        {/* Right: summary */}
        <div className="flex flex-col items-start md:items-end">
          <div className="text-xs text-muted-foreground">Summary</div>
          <div className="text-lg font-semibold">Weekly / Monthly</div>

          <div className="mt-3 flex gap-6 items-end">
            <div className="text-center">
              <div className="text-xs text-muted-foreground">Last 7 days</div>
              <div className="text-2xl font-bold mt-1">{weekly}</div>
            </div>
            <div className="text-center">
              <div className="text-xs text-muted-foreground">Last 30 days</div>
              <div className="text-2xl font-bold mt-1">{monthly}</div>
            </div>
          </div>

          <div className="mt-4">
            <Button className="rounded-full px-4 py-2 shadow-md" variant="secondary">Mark Today</Button>
          </div>
        </div>
      </div>
    </div>
  );
}
