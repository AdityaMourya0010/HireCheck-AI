import React from 'react';
import { PolarAngleAxis, RadialBar, RadialBarChart } from "recharts";

const ScoreRing = ({ score }) => {
  const numericScore = Number(score) || 0;
  const color =
    numericScore >= 75
      ? "#22D3EE"
      : numericScore >= 50
      ? "#3B82F6"
      : "#F59E0B";

  return (
    <div className='relative flex items-center justify-center'>
      <RadialBarChart
        width={120}
        height={120}
        cx={60}
        cy={60}
        innerRadius={44}
        outerRadius={57}
        startAngle={90}
        endAngle={-270}
        data={[{ value: numericScore, fill: color }]}
        barSize={9}
      >
        <PolarAngleAxis type="number" domain={[0, 100]} tick={false} />
        <RadialBar
          background={{ fill: "rgba(255,255,255,0.08)" }}
          dataKey="value"
          cornerRadius={8}
        />
      </RadialBarChart>

      <div className='absolute flex flex-col items-center'>
        <span className='text-2xl font-extrabold text-white leading-none tracking-tight'>
          {numericScore}
        </span>
        <span className='text-[10px] text-zinc-400 mt-0.5 font-mono-code'>/100</span>
      </div>
    </div>
  );
};

export default ScoreRing;
