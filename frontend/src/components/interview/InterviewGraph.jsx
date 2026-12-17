import React from 'react';
import { motion } from "motion/react";
import {
  Radar,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  ResponsiveContainer,
  Tooltip
} from 'recharts';

function CustomTooltip({ active, payload }) {
  if (active && payload?.length) {
    return (
      <div className='bg-[#070910]/95 backdrop-blur-xl border border-blue-500/30 rounded-xl px-3 py-2 text-xs text-white shadow-[0_8px_24px_rgba(0,0,0,0.6)]'>
        <p className='text-zinc-400 text-[10px] mb-0.5'>{payload[0]?.payload?.skill}</p>
        <p className='font-bold text-cyan-300'>{payload[0]?.value}%</p>
      </div>
    );
  }
  return null;
}

function RadarCard({ title, badge, data, color, index }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45, delay: 0.15 + index * 0.1 }}
      whileHover={{ y: -3 }}
      className='relative overflow-hidden bg-[#0A0B0D]/80 backdrop-blur-xl border border-white/10 rounded-2xl p-4 md:p-5 flex flex-col shadow-[0_16px_40px_rgba(0,0,0,0.45)] hover:border-blue-500/35 hover:shadow-[0_0_32px_rgba(59,130,246,0.15)] transition-all'
    >
      <div className='absolute inset-0 bg-gradient-to-br from-white/[0.04] via-transparent to-transparent pointer-events-none' />

      <div className='relative flex items-center justify-between mb-2'>
        <p className='text-white font-semibold text-xs sm:text-sm'>
          {title}
        </p>
        <span className='rounded-full border border-blue-500/25 bg-blue-500/10 px-2.5 py-0.5 text-[10px] font-mono-code text-cyan-300'>
          {badge}
        </span>
      </div>

      <div className='relative'>
        <ResponsiveContainer width="100%" height={205}>
          <RadarChart data={data} cx="50%" cy="50%" outerRadius="68%">
            <PolarGrid stroke="rgba(255,255,255,0.08)" gridType="circle" />
            <PolarAngleAxis
              dataKey="skill"
              tick={{ fill: "rgba(203,213,225,0.65)", fontSize: 10, fontWeight: 500 }}
            />
            <Radar
              name={title}
              dataKey="score"
              stroke={color}
              fill={color}
              fillOpacity={0.22}
              strokeWidth={2}
              dot={{ r: 3, fill: color, strokeWidth: 0 }}
            />
            <Tooltip content={<CustomTooltip />} />
          </RadarChart>
        </ResponsiveContainer>
      </div>
    </motion.div>
  );
}

function InterviewGraph({ technicalData, hrData, technicalCount, hrCount }) {
  return (
    <div className='grid grid-cols-1 md:grid-cols-2 gap-4'>
      <RadarCard
        title={`Technical Interviews (${technicalCount})`}
        badge="Technical"
        data={technicalData}
        color="#22D3EE"
        index={0}
      />
      <RadarCard
        title={`HR Interviews (${hrCount})`}
        badge="Behavioral"
        data={hrData}
        color="#6366F1"
        index={1}
      />
    </div>
  );
}

export default InterviewGraph;
