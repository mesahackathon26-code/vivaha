import React from 'react';

const RiskMeter = ({ score, title = "Wedding Stability Score" }) => {
  const getColor = (score) => {
    if (score >= 75) return { bg: 'bg-green-500', text: 'text-green-400', border: 'border-green-500/30' };
    if (score >= 50) return { bg: 'bg-yellow-500', text: 'text-yellow-400', border: 'border-yellow-500/30' };
    return { bg: 'bg-red-500', text: 'text-red-400', border: 'border-red-500/30' };
  };

  const getStatus = (score) => {
    if (score >= 75) return 'Excellent';
    if (score >= 50) return 'Moderate';
    return 'Critical';
  };

  const colors = getColor(score);
  const status = getStatus(score);

  return (
    <div className="glass-card p-6 relative overflow-hidden border-2 border-accent-main/20">
      <div className={`absolute top-0 right-0 w-40 h-40 ${colors.bg} rounded-full blur-3xl opacity-20`}></div>
      <div className="flex items-center justify-between mb-4 relative z-10">
        <h3 className="text-lg font-bold text-gray-900">{title}</h3>
        <div className={`px-3 py-1 rounded-full border ${colors.border} ${colors.text} text-sm font-medium`}>
          {status}
        </div>
      </div>

      {/* Circular progress */}
      <div className="flex items-center justify-center mb-4 relative z-10">
        <div className="relative w-40 h-40">
          <svg className="transform -rotate-90 w-40 h-40">
            {/* Background circle */}
            <circle
              cx="80"
              cy="80"
              r="70"
              stroke="currentColor"
              strokeWidth="12"
              fill="transparent"
              className="text-gray-200"
            />
            {/* Progress circle */}
            <circle
              cx="80"
              cy="80"
              r="70"
              stroke="currentColor"
              strokeWidth="12"
              fill="transparent"
              strokeDasharray={2 * Math.PI * 70}
              strokeDashoffset={2 * Math.PI * 70 * (1 - score / 100)}
              className={colors.text}
              strokeLinecap="round"
            />
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <span className={`text-4xl font-bold ${colors.text}`}>{score}</span>
            <span className="text-gray-600 text-sm">out of 100</span>
          </div>
        </div>
      </div>

      {/* Legend */}
      <div className="flex justify-between text-xs text-gray-600 pt-4 border-t border-gray-200 relative z-10">
        <div className="flex items-center gap-2">
          <div className="w-3 h-3 rounded-full bg-green-500"></div>
          <span>75-100</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-3 h-3 rounded-full bg-yellow-500"></div>
          <span>50-74</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-3 h-3 rounded-full bg-red-500"></div>
          <span>0-49</span>
        </div>
      </div>
    </div>
  );
};

export default RiskMeter;
