import React from 'react';

export default function ValidationScoreRing({ score, size = 'lg' }) {
  const radius = size === 'lg' ? 50 : 30;
  const stroke = size === 'lg' ? 6 : 4;
  const normalizedRadius = radius - stroke / 2;
  const circumference = normalizedRadius * 2 * Math.PI;
  const strokeDashoffset = circumference - (score / 100) * circumference;

  const color =
    score >= 70 ? '#2dd4bf' :
    score >= 40 ? '#f59e0b' :
    '#f87171';

  const glowColor =
    score >= 70 ? 'rgba(45,212,191,0.3)' :
    score >= 40 ? 'rgba(245,158,11,0.3)' :
    'rgba(248,113,113,0.3)';

  const svgSize = radius * 2;

  return (
    <div className="flex flex-col items-center gap-1">
      <svg height={svgSize} width={svgSize} style={{ filter: `drop-shadow(0 0 8px ${glowColor})` }}>
        <circle
          stroke="#1e293b"
          fill="transparent"
          strokeWidth={stroke}
          r={normalizedRadius}
          cx={radius}
          cy={radius}
        />
        <circle
          stroke={color}
          fill="transparent"
          strokeWidth={stroke}
          strokeDasharray={circumference + ' ' + circumference}
          strokeDashoffset={strokeDashoffset}
          strokeLinecap="round"
          r={normalizedRadius}
          cx={radius}
          cy={radius}
          style={{ transition: 'stroke-dashoffset 0.8s cubic-bezier(0.4,0,0.2,1)', transform: 'rotate(-90deg)', transformOrigin: '50% 50%' }}
        />
        <text x="50%" y="50%" dominantBaseline="central" textAnchor="middle" className="font-bold font-mono" fontSize={size === 'lg' ? '18' : '12'} fill={color}>
          {Math.round(score)}
        </text>
      </svg>
      {size === 'lg' && <span className="text-xs text-surface-500 font-medium">Validation Score</span>}
    </div>
  );
}
