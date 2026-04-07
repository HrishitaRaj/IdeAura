import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Calendar } from 'lucide-react';
import { getCountsForRange, markCompletedByDate } from '@/lib/progress';

function isoForDaysAgo(daysAgo: number) {
  const d = new Date();
  d.setDate(d.getDate() - daysAgo);
  return d.toISOString().split('T')[0];
}

export default function ProgressSummary() {
  const [message, setMessage] = useState('');

  const weekStart = isoForDaysAgo(6);
  const today = isoForDaysAgo(0);
  const monthStart = isoForDaysAgo(29);

  const weekly = getCountsForRange(weekStart, today);
  const monthly = getCountsForRange(monthStart, today);

  const markToday = () => {
    const ok = markCompletedByDate(today);
    setMessage(ok ? 'Marked today as completed.' : 'No scheduled post for today.');
    setTimeout(() => setMessage(''), 2500);
    setTimeout(() => window.location.reload(), 500);
  };

  return (
    <div className="glass-card p-6 rounded-3xl relative">
      <div className="flex items-start justify-between gap-4">
        <div className="flex-1">
          <div className="text-xs text-muted-foreground">Summary</div>
          <div className="text-lg font-semibold">Weekly / Monthly</div>

          <div className="mt-4 grid grid-cols-2 gap-4">
            <div className="flex flex-col">
              <div className="text-xs text-muted-foreground">Last 7 days</div>
              <div className="text-3xl font-semibold mt-1">{weekly}</div>
            </div>
            <div className="flex flex-col">
              <div className="text-xs text-muted-foreground">Last 30 days</div>
              <div className="text-3xl font-semibold mt-1">{monthly}</div>
            </div>
          </div>
        </div>

        <div className="flex-shrink-0 ml-4">
          <Button onClick={markToday} className="rounded-full px-4 py-2" variant="secondary">
            <Calendar size={14} />
            <span className="ml-2">Mark Today</span>
          </Button>
          {message && <div className="text-sm text-muted-foreground mt-2">{message}</div>}
        </div>
      </div>
    </div>
  );
}
