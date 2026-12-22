import React, { useState, useEffect } from 'react';
import { Clock } from 'lucide-react';

const ElapsedTimer = ({ startedAt }) => {
  const [elapsed, setElapsed] = useState(0);

  useEffect(() => {
    const start = new Date(startedAt || Date.now()).getTime();

    const updateTimer = () => {
      const now = Date.now();
      setElapsed(Math.max(0, Math.floor((now - start) / 1000)));
    };

    updateTimer();
    const interval = setInterval(updateTimer, 1000);
    return () => clearInterval(interval);
  }, [startedAt]);

  const minutes = Math.floor(elapsed / 60);
  const seconds = elapsed % 60;
  const timeStr = `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;

  let badgeColor = 'bg-emerald-950/80 text-emerald-400 border-emerald-800';

  if (minutes >= 20) {
    badgeColor = 'bg-rose-950/90 text-rose-300 border-rose-700 animate-pulse';
  } else if (minutes >= 10) {
    badgeColor = 'bg-amber-950/90 text-amber-300 border-amber-700';
  }

  return (
    <div
      className={`flex items-center space-x-1 px-2 py-0.5 rounded text-[11px] font-mono font-bold border ${badgeColor}`}
    >
      <Clock className="w-3 h-3 stroke-[2.5]" />
      <span>{timeStr}</span>
    </div>
  );
};

export default ElapsedTimer;
