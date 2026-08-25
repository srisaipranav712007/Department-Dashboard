import React from 'react';

interface CircularGaugeProps {
  percentage: number;
  size?: number;
  strokeWidth?: number;
  label?: string;
  sublabel?: string;
  color?: string;
}

export const CircularGauge: React.FC<CircularGaugeProps> = ({
  percentage,
  size = 180,
  strokeWidth = 14,
  label = 'Readiness',
  sublabel = 'Overall Score',
  color = '#6366f1',
}) => {
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const clampedPct = Math.min(100, Math.max(0, percentage));
  const offset = circumference - (clampedPct / 100) * circumference;

  let strokeColor = color;
  if (!color || color === '#6366f1') {
    if (clampedPct >= 85) strokeColor = '#10b981'; // Emerald
    else if (clampedPct >= 70) strokeColor = '#6366f1'; // Indigo
    else if (clampedPct >= 50) strokeColor = '#f59e0b'; // Amber
    else strokeColor = '#ef4444'; // Rose
  }

  return (
    <div className="flex flex-col items-center justify-center relative select-none" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="transform -rotate-90">
        {/* Background Track */}
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          stroke="currentColor"
          strokeWidth={strokeWidth}
          fill="transparent"
          className="text-slate-100 dark:text-slate-800"
        />
        {/* Progress Value */}
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          stroke={strokeColor}
          strokeWidth={strokeWidth}
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          strokeLinecap="round"
          fill="transparent"
          className="transition-all duration-1000 ease-out"
        />
      </svg>
      {/* Center Label */}
      <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
        <span className="text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight font-sans">
          {percentage}%
        </span>
        <span className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mt-0.5">
          {label}
        </span>
        {sublabel && (
          <span className="text-[10px] text-slate-400 dark:text-slate-500">
            {sublabel}
          </span>
        )}
      </div>
    </div>
  );
};
