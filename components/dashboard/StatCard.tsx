import React, { useState, useEffect, useRef } from 'react';

// Custom hook for counting animation
const useCountUp = (endValueStr: string, duration: number = 2000, onAnimationEnd?: () => void) => {
    const [count, setCount] = useState('0');
    const animationFrameId = useRef<number | null>(null);
    const hasAnimated = useRef(false);

    // Function to parse the string value into a number and extract prefix/suffix
    const parseValue = (val: string) => {
        const numberPart = parseFloat(val.replace(/[^0-9.-]+/g, ""));
        const prefix = val.match(/^[^\d,.]+/)?.[0] || '';
        const suffix = val.match(/[\d,. ]([^\d,. ]+)$/)?.[1] || '';
        return { number: isNaN(numberPart) ? 0 : numberPart, prefix, suffix };
    };

    // Function to format the number back into a string with prefix, suffix, and commas
    const formatNumber = (num: number, prefix: string, suffix: string, originalValue: string) => {
        const hasDecimal = originalValue.includes('.');
        const localeString = num.toLocaleString('en-US', {
            minimumFractionDigits: hasDecimal ? 2 : 0,
            maximumFractionDigits: hasDecimal ? 2 : 0,
        });
        return `${prefix}${localeString}${suffix}`;
    };

    useEffect(() => {
        if (hasAnimated.current) return;

        const { number: endValue, prefix, suffix } = parseValue(endValueStr);
        setCount(formatNumber(0, prefix, suffix, endValueStr)); // Start at 0, formatted

        let startTime: number | null = null;
        const animate = (timestamp: number) => {
            if (!startTime) startTime = timestamp;
            const progress = timestamp - startTime;
            const percentage = Math.min(progress / duration, 1);
            
            // Ease out function for a smoother stop
            const easedPercentage = 1 - Math.pow(1 - percentage, 3);
            const currentNumber = easedPercentage * endValue;
            
            setCount(formatNumber(currentNumber, prefix, suffix, endValueStr));

            if (progress < duration) {
                animationFrameId.current = requestAnimationFrame(animate);
            } else {
                setCount(formatNumber(endValue, prefix, suffix, endValueStr)); // Ensure it ends on the exact value
                hasAnimated.current = true;
                if (onAnimationEnd) {
                    onAnimationEnd();
                }
            }
        };

        animationFrameId.current = requestAnimationFrame(animate);

        return () => {
            if (animationFrameId.current) {
                cancelAnimationFrame(animationFrameId.current);
            }
        };
    // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [endValueStr, duration]);

    return count;
};


interface StatCardProps {
  icon: React.ReactNode;
  title: string;
  value: string;
  change: string;
  trend: 'up' | 'down';
  onAnimationEnd?: () => void;
}

const StatCard: React.FC<StatCardProps> = ({ icon, title, value, change, trend, onAnimationEnd }) => {
  const animatedValue = useCountUp(value, 2000, onAnimationEnd);
  const trendColor = trend === 'up' ? 'text-green-500' : 'text-red-500';
  
  return (
    <div className="bg-white dark:bg-gray-900/50 border border-gray-200 dark:border-gray-800 rounded-xl p-5 backdrop-blur-sm transition-all duration-300 hover:border-gray-300 dark:hover:border-gray-700 hover:-translate-y-1 hover:shadow-lg hover:shadow-indigo-500/20 hover:bg-gradient-to-br from-white to-gray-50 dark:from-gray-900/50 dark:to-gray-900">
      <div className="flex items-center justify-between">
        <p className="text-sm font-medium text-gray-600 dark:text-gray-400">{title}</p>
        <div className="text-gray-500 dark:text-gray-400">{icon}</div>
      </div>
      <div className="mt-2">
        <p className="text-3xl font-semibold text-gray-900 dark:text-white font-mono tracking-tighter">{animatedValue}</p>
        <p className={`text-xs ${trendColor} mt-1`}>{change}</p>
      </div>
    </div>
  );
};

export default StatCard;