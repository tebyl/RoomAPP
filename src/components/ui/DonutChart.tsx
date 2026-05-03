import React from 'react';

interface DonutSegment {
  value: number;
  color: string; // hex or hsl
  label: string;
}

interface DonutChartProps {
  segments: DonutSegment[];
  size?: number;
  strokeWidth?: number;
  centerLabel?: string;
  centerSubLabel?: string;
}

export const DonutChart: React.FC<DonutChartProps> = ({
  segments,
  size = 140,
  strokeWidth = 18,
  centerLabel,
  centerSubLabel,
}) => {
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const total = segments.reduce((sum, s) => sum + s.value, 0);

  let cumulativePercent = 0;

  const center = size / 2;

  return (
    <div className="relative inline-flex items-center justify-center">
      <svg width={size} height={size} className="-rotate-90">
        {/* Background track */}
        <circle
          cx={center}
          cy={center}
          r={radius}
          fill="none"
          stroke="currentColor"
          strokeWidth={strokeWidth}
          className="text-slate-100 dark:text-slate-700/60"
        />
        {total === 0 ? (
          <circle
            cx={center}
            cy={center}
            r={radius}
            fill="none"
            stroke="#e2e8f0"
            strokeWidth={strokeWidth}
            strokeDasharray={circumference}
            strokeDashoffset={0}
          />
        ) : (
          segments.map((seg, i) => {
            if (seg.value === 0) return null;
            const percent = seg.value / total;
            const dashArray = percent * circumference;
            const dashOffset = circumference * (1 - cumulativePercent);
            cumulativePercent += percent;

            return (
              <circle
                key={i}
                cx={center}
                cy={center}
                r={radius}
                fill="none"
                stroke={seg.color}
                strokeWidth={strokeWidth}
                strokeDasharray={`${dashArray} ${circumference}`}
                strokeDashoffset={circumference - dashArray * 0 - (circumference - dashOffset)}
                strokeLinecap="butt"
                style={{ transition: 'stroke-dasharray 0.8s ease' }}
              />
            );
          })
        )}
      </svg>
      {(centerLabel || centerSubLabel) && (
        <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
          {centerLabel && (
            <span className="text-2xl font-extrabold text-slate-800 dark:text-white leading-none">
              {centerLabel}
            </span>
          )}
          {centerSubLabel && (
            <span className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider mt-1">
              {centerSubLabel}
            </span>
          )}
        </div>
      )}
    </div>
  );
};
