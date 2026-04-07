import React from 'react';
import { ChartContainer, ChartTooltip, ChartTooltipContent } from '@/components/ui/chart';
import * as Recharts from 'recharts';
import { getPosts } from '@/lib/store';
import { getDailyCompletedCounts } from '@/lib/progress';

function daysInMonth(year: number, monthIndex: number) {
  return new Date(year, monthIndex + 1, 0).getDate();
}

function buildCurrentMonthData() {
  const now = new Date();
  const year = now.getFullYear();
  const month = now.getMonth();
  const totalDays = daysInMonth(year, month);
  const posts = getPosts();

  const data = Array.from({ length: totalDays }, (_, i) => {
    const d = new Date(year, month, i + 1);
    const iso = d.toISOString().split('T')[0];
    const count = posts.filter(p => p.completed && p.date === iso).length;
    return { date: iso, label: String(i + 1), count };
  });

  return data;
}

export default function ProgressChart({ compact = false, days }: { compact?: boolean; days?: number }) {
  const data = days ? getDailyCompletedCounts(days).map(d => ({ date: d.date, label: d.date.split('-')[2], count: d.count })) : buildCurrentMonthData();

  const config = { completed: { label: 'Completed' } } as const;
  const height = compact ? 120 : 220;
  const xAxisAngle = compact ? -45 : -30;
  const xAxisHeight = compact ? 28 : 40;

  return (
    <div className={`glass-card p-4 ${compact ? 'rounded-2xl' : 'p-6 rounded-3xl'}`}>
      <div className="mb-3">
        <div className="text-xs text-muted-foreground">Recent Activity</div>
        <div className={`text-sm ${compact ? 'font-medium' : 'text-lg font-semibold'}`}>Posts Completed (this month)</div>
      </div>

      <ChartContainer config={config} className={`h-[${height}px]`}>
        <Recharts.LineChart data={data} margin={{ top: 8, right: 8, left: 0, bottom: compact ? 6 : 10 }}>
          <Recharts.Defs>
            <linearGradient id="lineGrad" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#7c3aed" stopOpacity={1} />
              <stop offset="100%" stopColor="#4338ca" stopOpacity={1} />
            </linearGradient>
          </Recharts.Defs>
          <Recharts.CartesianGrid strokeDasharray="3 3" stroke="#eef2ff" />
          <Recharts.XAxis
            dataKey="label"
            tick={{ fontSize: compact ? 9 : 11 }}
            interval={0}
            angle={xAxisAngle}
            textAnchor="end"
            height={xAxisHeight}
          />
          <Recharts.YAxis allowDecimals={false} width={28} />
          <ChartTooltip content={<ChartTooltipContent />} />
          <Recharts.Line
            type="monotone"
            dataKey="count"
            stroke="url(#lineGrad)"
            strokeWidth={2}
            dot={{ r: compact ? 2 : 3, stroke: '#7c3aed', fill: '#7c3aed' }}
            activeDot={{ r: compact ? 4 : 6, stroke: '#7c3aed', fill: '#7c3aed' }}
          />
        </Recharts.LineChart>
      </ChartContainer>
    </div>
  );
}
