import React from 'react';

export default function ValidationScoreRing({ score, size = 'lg' }) {
  const radius = size === 'lg' ? 50 : 30;
  const stroke = size === 'lg' ? 8 : 5;
  const normalizedRadius = radius - stroke / 2;
  const circumference = normalizedRadius * 2 * Math.PI;
  const strokeDashoffset = circumference - (score / 100) * circumference;

  const color =
    score >= 70 ? '#16a34a' :
    score >= 40 ? '#ca8a04' :
    '#dc2626';

  const svgSize = radius * 2;

  return (
    <div className="flex flex-col items-center gap-1">
      <svg height={svgSize} width={svgSize}>
        <circle
          stroke="#e5e7eb"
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
          style={{ transition: 'stroke-dashoffset 0.5s ease', transform: 'rotate(-90deg)', transformOrigin: '50% 50%' }}
        />
        <text x="50%" y="50%" dominantBaseline="central" textAnchor="middle" className="text-lg font-bold" fill={color}>
          {Math.round(score)}
        </text>
      </svg>
      {size === 'lg' && <span className="text-xs text-gray-500 font-medium">Validation Score</span>}
    </div>
  );
}
