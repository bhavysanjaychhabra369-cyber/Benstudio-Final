import React, { useState, useEffect, useRef } from 'react';

// Easing function for smooth animation
const easeOutCubic = (t: number): number => 1 - Math.pow(1 - t, 3);

interface StatCardProps {
  title: string;
  value: number; // Value to animate to
  change: string;
  isCurrency?: boolean;
  icon?: React.ReactNode;
}

const StatCard: React.FC<StatCardProps> = ({ title, value, change, isCurrency = false, icon }) => {
  const [displayValue, setDisplayValue] = useState(0);
  const animationDuration = 1500; // ms
  const audioRef = useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    // Play the sound when the animation starts
    if (audioRef.current) {
        audioRef.current.currentTime = 0; // Rewind to start
        audioRef.current.play().catch(error => {
            // Autoplay was prevented, which is a common browser restriction.
            // We can ignore this error as the sound is a non-critical enhancement.
            console.log("Stat card sound autoplay was prevented by the browser.");
        });
    }

    let startTimestamp: number | null = null;
    const startValue = 0; // Always starting from 0 has a nice effect on re-renders/refreshes.
    const endValue = value;

    const step = (timestamp: number) => {
      if (!startTimestamp) startTimestamp = timestamp;
      const progress = timestamp - startTimestamp;
      
      const progressRatio = Math.min(progress / animationDuration, 1);
      
      const easedProgress = easeOutCubic(progressRatio);
      
      const currentValue = startValue + (endValue - startValue) * easedProgress;
      setDisplayValue(currentValue);
      
      if (progress < animationDuration) {
        requestAnimationFrame(step);
      } else {
        setDisplayValue(endValue);
      }
    };
    
    requestAnimationFrame(step);

  }, [value]);

  const formatValue = (val: number) => {
    if (isCurrency) {
      return val.toLocaleString('en-US', { style: 'currency', currency: 'USD', minimumFractionDigits: 0, maximumFractionDigits: 0 });
    }
    return Math.round(val).toLocaleString();
  };

  return (
    <div className="flex flex-col gap-2">
      <audio ref={audioRef} src="https://assets.mixkit.co/active_storage/sfx/2003/2003-preview.mp3" preload="auto"></audio>
      <p className="text-sm text-gray-500 dark:text-gray-400">{change}</p>
      <div className="flex items-center gap-3">
        {icon}
        <p className="text-3xl font-bold text-gray-900 dark:text-white tabular-nums tracking-tight">{formatValue(displayValue)}</p>
      </div>
      <a 
        href="#" 
        onClick={(e) => e.preventDefault()} 
        className="text-sm font-semibold text-gray-900 dark:text-white underline decoration-black/20 dark:decoration-white/20 underline-offset-4 hover:decoration-black/40 dark:hover:decoration-white/40 transition-colors"
        aria-label={`More details on ${title}`}
      >
        {title}
      </a>
    </div>
  );
};

export default StatCard;