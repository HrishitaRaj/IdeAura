import React, { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { isOnboardingShown, setOnboardingShown } from '@/lib/onboarding';

const steps = [
  {
    title: 'Add Ideas',
    body: 'Use the "Add Idea" button to capture new content ideas. You can tag and save drafts here.',
  },
  {
    title: 'Schedule Posts',
    body: 'Open the Calendar to schedule posts for platforms. Mark them completed to track progress.',
  },
  {
    title: 'Track Energy',
    body: 'Use Check-in Energy to log daily energy and motivation metrics. This helps plan creative days.',
  },
  {
    title: "Your Profile",
    body: 'Click the avatar at top-right to access account settings or sign out.',
  },
];

export default function Onboarding({ onFinish }: { onFinish?: () => void }) {
  const [visible, setVisible] = useState(false);
  const [index, setIndex] = useState(0);

  useEffect(() => {
    if (!isOnboardingShown()) setVisible(true);
  }, []);

  if (!visible) return null;

  function finish() {
    setOnboardingShown();
    setVisible(false);
    onFinish?.();
  }

  function skip() {
    finish();
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={skip} />

      <div className="relative max-w-2xl w-[92%] bg-background shadow-xl rounded-2xl p-6 z-10">
        <div className="flex items-start justify-between gap-4">
          <div>
            <div className="text-sm text-muted-foreground">{index + 1} / {steps.length}</div>
            <h3 className="text-lg font-semibold mt-1">{steps[index].title}</h3>
            <p className="text-sm text-muted-foreground mt-2">{steps[index].body}</p>
          </div>

          <div className="flex flex-col items-end gap-2">
            <button className="text-sm text-muted-foreground" onClick={skip}>Skip</button>
            <div className="text-xs text-muted-foreground">Tip</div>
          </div>
        </div>

        <div className="mt-6 flex items-center justify-between">
          <div className="flex gap-2">
            {steps.map((_, i) => (
              <div key={i} className={`h-2 w-8 rounded-full ${i === index ? 'bg-primary' : 'bg-border'}`} />
            ))}
          </div>

          <div className="flex gap-2">
            <Button variant="ghost" onClick={() => setIndex(i => Math.max(0, i - 1))} disabled={index === 0}>Back</Button>
            {index < steps.length - 1 ? (
              <Button onClick={() => setIndex(i => Math.min(steps.length - 1, i + 1))}>Next</Button>
            ) : (
              <Button onClick={finish}>Got it</Button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
