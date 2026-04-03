import React from 'react';
import {
  BarChart as ReBarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Cell
} from 'recharts';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

interface BarChartProps {
  data: any[];
  xKey: string;
  yKey: string;
  colors?: string[];
  height?: number;
  className?: string;
  title?: string;
}

const CustomTooltip = ({ active, payload, label }: any) => {
  if (active && payload && payload.length) {
    return (
      <div className="bg-white/80 backdrop-blur-xl border border-md-outline/10 p-4 rounded-2xl shadow-2xl overflow-hidden">
        <p className="text-[10px] font-black uppercase tracking-widest text-md-outline/60 mb-2">{label}</p>
        <p className="text-sm font-black text-md-primary italic">
          {payload[0].value} <span className="text-[10px] uppercase font-bold text-md-outline/40 tracking-normal ml-1">Metrics</span>
        </p>
      </div>
    );
  }
  return null;
};

const BarChart: React.FC<BarChartProps> = ({
  data,
  xKey,
  yKey,
  colors = ['#1a2b4b', '#4a6fa5', '#16213e', '#0f3460'],
  height = 300,
  className,
  title
}) => {
  return (
    <div className={cn("w-full space-y-4", className)}>
      {title && (
        <h4 className="text-[10px] font-black uppercase tracking-[0.2em] text-md-outline/60 ml-2">
          {title}
        </h4>
      )}
      <div style={{ width: '100%', height }}>
        <ResponsiveContainer>
          <ReBarChart data={data} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
            <defs>
              <linearGradient id="barGradient" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#1a2b4b" stopOpacity={1} />
                <stop offset="100%" stopColor="#4a6fa5" stopOpacity={0.8} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E5E7EB" />
            <XAxis 
              dataKey={xKey} 
              axisLine={false} 
              tickLine={false} 
              tick={{ fontSize: 9, fontWeight: 900, fill: '#6B7280' }}
              dy={10}
            />
            <YAxis 
              axisLine={false} 
              tickLine={false} 
              tick={{ fontSize: 9, fontWeight: 900, fill: '#6B7280' }}
            />
            <Tooltip content={<CustomTooltip />} cursor={{ fill: 'rgba(26, 43, 75, 0.03)' }} />
            <Bar 
              dataKey={yKey} 
              radius={[6, 6, 0, 0]} 
              barSize={32}
            >
              {data.map((_, index) => (
                <Cell key={`cell-${index}`} fill={colors[index % colors.length]} />
              ))}
            </Bar>
          </ReBarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};

export default BarChart;
