import React from 'react'
import { PolarAngleAxis, RadialBar, RadialBarChart } from "recharts";

const ScoreRing = ({ score }) => {
  const color = score >= 75 ? "#7c3aed" : score >= 50 ? "#f59e0b" : "#ef4444";

  return (
    <div className='relative flex items-center justify-center'>
      <RadialBarChart
        width={110}
        height={110}
        cx={55}
        cy={55}
        innerRadius={40}
        outerRadius={53}
        startAngle={90}
        endAngle={-270}
        data={[{ value: score, fill: color }]}
        barSize={8}
      >
        <PolarAngleAxis type="number" domain={[0, 100]} tick={false} />
        <RadialBar
          background={{ fill: "#e5e7eb" }}
          dataKey="value"
          cornerRadius={8}
        />
      </RadialBarChart>

      <div className='absolute flex items-center'>
        <span className='text-lg font-bold text-white leading-none'>
          {score}
        </span>
        <span className='text-[9px] text-gray-200 mt-0.5'>/100</span>
      </div>
    </div>
  );
};

export default ScoreRing