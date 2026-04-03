import React from 'react';

type StatusType = 'PAID' | 'PENDING' | 'OVERDUE' | 'PRESENT' | 'ABSENT' | 'LATE' | 'EXCUSED' | 'ACTIVE' | 'INACTIVE' | 'GRADUATED';

interface StatusBadgeProps {
  status: string | StatusType;
  className?: string;
}

const StatusBadge: React.FC<StatusBadgeProps> = ({ status, className = '' }) => {
  const s = status.toUpperCase();
  
  const getColors = () => {
    switch (s) {
      case 'PAID':
      case 'PRESENT':
      case 'ACTIVE':
        return 'bg-emerald-500/10 text-emerald-600 border-emerald-500/20';
      case 'PENDING':
      case 'LATE':
        return 'bg-amber-500/10 text-amber-600 border-amber-500/20';
      case 'OVERDUE':
      case 'ABSENT':
      case 'INACTIVE':
        return 'bg-red-500/10 text-red-600 border-red-500/20';
      case 'EXCUSED':
      case 'GRADUATED':
        return 'bg-blue-500/10 text-blue-600 border-blue-500/20';
      default:
        return 'bg-md-outline/10 text-md-outline border-md-outline/20';
    }
  };

  return (
    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase tracking-widest border ${getColors()} ${className}`}>
      {status}
    </span>
  );
};

export default StatusBadge;
