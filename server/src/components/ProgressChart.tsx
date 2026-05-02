import React from 'react';

interface DataPoint {
  date: string;
  count: number;
}

interface ProgressChartProps {
  data: DataPoint[];
}

export default function ProgressChart({ data }: ProgressChartProps) {
  if (data.length === 0) return null;

  const maxVal = Math.max(...data.map(d => d.count), 5);
  const width = 800;
  const height = 200;
  const padding = 20;
  
  const points = data.map((d, i) => {
    const x = (i / (data.length - 1)) * (width - padding * 2) + padding;
    const y = height - ((d.count / maxVal) * (height - padding * 2) + padding);
    return `${x},${y}`;
  }).join(' ');

  return (
    <div className="w-full h-[240px] bg-white rounded-3xl border border-slate-100 p-6 shadow-sm overflow-hidden flex flex-col">
      <div className="flex justify-between items-center mb-4">
        <h4 className="text-sm font-black text-slate-900 uppercase tracking-tight">Literacy Mastery Trend</h4>
        <span className="text-[10px] font-bold text-emerald-600 bg-emerald-50 px-2 py-1 rounded-md border border-emerald-100 uppercase tracking-widest">
          +12% vs Last Week
        </span>
      </div>
      
      <div className="flex-1 relative mt-2">
        <svg viewBox={`0 0 ${width} ${height}`} className="w-full h-full drop-shadow-md overflow-visible">
          {/* Background Grid */}
          {[0, 0.5, 1].map((p) => (
             <line 
                key={p}
                x1={padding} 
                y1={padding + p * (height - padding * 2)} 
                x2={width - padding} 
                y2={padding + p * (height - padding * 2)} 
                stroke="#F1F5F9" 
                strokeWidth="1" 
             />
          ))}

          {/* Area under the line */}
          <path
            d={`M ${padding},${height - padding} L ${points} L ${width - padding},${height - padding} Z`}
            fill="url(#gradient)"
            className="opacity-20"
          />

          {/* The Line */}
          <polyline
            fill="none"
            stroke="#6366F1"
            strokeWidth="4"
            strokeLinecap="round"
            strokeLinejoin="round"
            points={points}
          />

          {/* Data Points */}
          {data.map((d, i) => {
            const x = (i / (data.length - 1)) * (width - padding * 2) + padding;
            const y = height - ((d.count / maxVal) * (height - padding * 2) + padding);
            return (
              <circle
                key={i}
                cx={x}
                cy={y}
                r="6"
                fill="#FFF"
                stroke="#6366F1"
                strokeWidth="3"
                className="hover:r-8 transition-all cursor-pointer"
              />
            );
          })}

          <defs>
            <linearGradient id="gradient" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#6366F1" />
              <stop offset="100%" stopColor="#FFF" />
            </linearGradient>
          </defs>
        </svg>
      </div>

      <div className="flex justify-between mt-4 px-2">
        {data.map((d, i) => (
          <span key={i} className="text-[10px] font-bold text-slate-400 uppercase tracking-tighter">
            {d.date}
          </span>
        ))}
      </div>
    </div>
  );
}
