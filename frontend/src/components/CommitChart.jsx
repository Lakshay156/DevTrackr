import React from 'react';
import {
  BarChart,
  Bar,
  XAxis,
  Tooltip,
  ResponsiveContainer,
  Cell
} from 'recharts';

const CustomTooltip = ({ active, payload, label }) => {
  if (active && payload && payload.length) {
    return (
      <div className="bg-[#121216] border-[0.5px] border-white/5 rounded-lg p-3 shadow-xl">
        <p className="text-white/40 text-[11px] uppercase tracking-wider mb-1">{label}</p>
        <p className="text-brand font-display font-bold text-lg leading-none">
          {payload[0].value} <span className="text-white/50 text-[13px] font-sans font-medium">commits</span>
        </p>
      </div>
    );
  }
  return null;
};

const CommitChart = ({ commitActivity }) => {
  if (!commitActivity || commitActivity.length === 0) {
    return (
      <div className="w-full h-full flex items-center justify-center text-white/30 text-[13px]">
        <p>No commit data available</p>
      </div>
    );
  }

  return (
    <ResponsiveContainer width="100%" height="100%">
      <BarChart data={commitActivity} margin={{ top: 10, right: 10, left: 10, bottom: 0 }}>
        <XAxis 
          dataKey="week" 
          stroke="rgba(255,255,255,0.3)" 
          fontSize={11} 
          tickLine={false} 
          axisLine={false}
          dy={10}
        />
        <Tooltip content={<CustomTooltip />} cursor={{ fill: 'rgba(255,255,255,0.04)' }} />
        <Bar dataKey="count" radius={[4, 4, 0, 0]} maxBarSize={48}>
          {commitActivity.map((entry, index) => {
            // Older weeks are slightly transparent, latest weeks are solid purple
            const opacity = 0.4 + (index / Math.max(1, commitActivity.length - 1)) * 0.6;
            return <Cell key={`cell-${index}`} fill={`rgba(124, 106, 247, ${opacity})`} />;
          })}
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  );
};

export default CommitChart;
