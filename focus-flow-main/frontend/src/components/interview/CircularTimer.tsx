import { useEffect, useState } from 'react';

interface CircularTimerProps {
  duration?: number;
  onExpire?: () => void;
  isPaused?: boolean;
}

export function CircularTimer({ duration = 65, onExpire, isPaused = false }: CircularTimerProps) {
  const [timeLeft, setTimeLeft] = useState(duration);

  useEffect(() => {
    setTimeLeft(duration);
  }, [duration]);

  useEffect(() => {
    if (isPaused || timeLeft <= 0) {
      if (timeLeft === 0 && onExpire) onExpire();
      return;
    }
    const timer = setInterval(() => {
      setTimeLeft((prev) => Math.max(0, prev - 1));
    }, 1000);
    return () => clearInterval(timer);
  }, [timeLeft, isPaused, onExpire]);

  const radius = 26;
  const strokeWidth = 5;
  const circumference = 2 * Math.PI * radius;
  const progress = timeLeft / duration;
  const strokeDashoffset = circumference - progress * circumference;
  const isLow = timeLeft <= 15;

  return (
    <div className="relative w-[72px] h-[72px] flex items-center justify-center bg-white border-[3px] border-black shadow-[3px_3px_0px_0px_#000]">
      <svg width="64" height="64" viewBox="0 0 64 64">
        <circle
          cx="32"
          cy="32"
          r={radius}
          fill="#f4f4f5"
          stroke="#e4e4e7"
          strokeWidth={strokeWidth}
        />
        <circle
          cx="32"
          cy="32"
          r={radius}
          fill="none"
          stroke={isLow ? '#FF5555' : '#00E5BC'}
          strokeWidth={strokeWidth}
          strokeDasharray={circumference}
          strokeDashoffset={strokeDashoffset}
          strokeLinecap="butt"
          transform="rotate(-90 32 32)"
          style={{ transition: 'stroke-dashoffset 1s linear' }}
        />
      </svg>
      <span
        className={`absolute text-sm font-black tabular-nums ${
          isLow ? 'text-[#FF5555]' : 'text-black'
        }`}
      >
        {timeLeft}s
      </span>
    </div>
  );
}
