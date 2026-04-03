import React from 'react';
import {
  PieChart,
  Pie,
  Cell,
  Tooltip,
  ResponsiveContainer,
  Legend
} from 'recharts';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

interface DonutChartProps {
  data: any[];
  nameKey: string;
  valueKey: string;
  colors?: string[];
  height?: number;
  className?: string;
}

const CustomTooltip = ({ active, payload }: any) => {
  if (active && payload && payload.length) {
    return (
      <div className="bg-white/80 backdrop-blur-xl border border-md-outline/10 p-4 rounded-2xl shadow-2xl overflow-hidden">
        <p className="text-[10px] font-black uppercase tracking-widest text-md-outline/60 mb-2">{payload[0].name}</p>
        <p className="text-sm font-black text-md-primary italic">
          {payload[0].value} <span className="text-[10px] uppercase font-bold text-md-outline/40 tracking-normal ml-1">Composition</span>
        </p>
      </div>
    );
  }
  return null;
};

const DonutChart: React.FC<DonutChartProps> = ({
  data,
  nameKey,
  valueKey,
  colors = ['#1a2b4b', '#4a6fa5', '#16213e', '#0f3460', '#533483'],
  height = 300,
  className
}) => {
  return (
    <div className={cn("w-full relative", className)} style={{ height }}>
      <ResponsiveContainer>
        <PieChart>
          <Pie
            data={data}
            innerRadius={60}
            outerRadius={80}
            paddingAngle={12}
            dataKey={valueKey}
            nameKey={nameKey}
            stroke="none"
          >
            {data.map((_, index) => (
              <Cell 
                key={`cell-${index}`} 
                fill={colors[index % colors.length]} 
                className="hover:opacity-80 transition-opacity outline-none"
              />
            ))}
          </Pie>
          <Tooltip content={<CustomTooltip />} />
          <Legend 
            verticalAlign="bottom" 
            height={36}
            iconType="circle"
            formatter={(value) => (
              <span className="text-[9px] font-black uppercase tracking-widest text-md-outline ml-2">{value}</span>
            )}
          />
        </PieChart>
      </ResponsiveContainer>
      
      {/* Center Label */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 text-center pointer-events-none mt-[-18px]">
        <span className="block text-[8px] font-black text-md-outline/40 uppercase tracking-widest">Total</span>
        <span className="block text-lg font-black text-md-primary italic leading-tight">
          {data.reduce((acc, curr) => acc + curr[valueKey], 0)}
        </span>
      </div>
    </div>
  );
};

export default DonutChart;
