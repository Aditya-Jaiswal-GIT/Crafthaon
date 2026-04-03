import React from 'react';
import Card from './Card';
import { LucideIcon, TrendingUp, TrendingDown } from 'lucide-react';

interface StatsCardProps {
  label: string;
  value: string | number;
  icon: LucideIcon;
  trend?: number; // e.g. 5 for 5% up, -5 for 5% down
  subtitle?: string;
  className?: string;
  iconColor?: string;
}

const StatsCard: React.FC<StatsCardProps> = ({ 
  label, 
  value, 
  icon: Icon, 
  trend, 
  subtitle, 
  className = '',
  iconColor = 'text-md-primary'
}) => {
  return (
    <Card className={`group hover:shadow-xl transition-all cursor-default relative overflow-hidden ${className}`}>
      <div className="flex justify-between items-start">
        <div className="space-y-1 relative z-10">
          <p className="text-[10px] font-black uppercase tracking-[0.2em] text-md-outline/60 group-hover:text-md-primary transition-colors">
            {label}
          </p>
          <h3 className="text-2xl font-black text-md-on-background m-0">
            {value}
          </h3>
          {(trend !== undefined || subtitle) && (
            <div className="flex items-center gap-2 mt-2">
              {trend !== undefined && (
                <span className={`inline-flex items-center text-[10px] font-black ${trend >= 0 ? 'text-emerald-600' : 'text-red-600'}`}>
                  {trend >= 0 ? <TrendingUp size={12} className="mr-1" /> : <TrendingDown size={12} className="mr-1" />}
                  {Math.abs(trend)}%
                </span>
              )}
              {subtitle && (
                <span className="text-[10px] font-bold text-md-outline/40 uppercase tracking-widest">
                  {subtitle}
                </span>
              )}
            </div>
          )}
        </div>
        <div className={`p-3 rounded-2xl bg-md-surface-container-high ${iconColor} group-hover:scale-110 transition-transform relative z-10`}>
          <Icon size={24} />
        </div>
        
        {/* Abstract background shape for premium feel */}
        <div className="absolute top-[-20%] right-[-10%] w-32 h-32 bg-md-primary/5 rounded-full blur-3xl group-hover:scale-150 transition-all duration-1000"></div>
      </div>
    </Card>
  );
};

export default StatsCard;
