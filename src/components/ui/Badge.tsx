import React from 'react';
import { cn } from '../../utils/cn';
import { Priority, Status } from '../../types';

interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  type: 'priority' | 'status';
  value: Priority | Status;
}

export const Badge: React.FC<BadgeProps> = ({ type, value, className, ...props }) => {
  let colorClass = '';

  if (type === 'priority') {
    switch (value as Priority) {
      case 'Critical':
        colorClass = 'bg-rose-100 text-rose-800 border-rose-200';
        break;
      case 'High':
        colorClass = 'bg-orange-100 text-orange-800 border-orange-200';
        break;
      case 'Medium':
        colorClass = 'bg-yellow-100 text-yellow-800 border-yellow-200';
        break;
      case 'Low':
        colorClass = 'bg-emerald-100 text-emerald-800 border-emerald-200';
        break;
    }
  } else {
    switch (value as Status) {
      case 'To Do':
        colorClass = 'bg-slate-100 text-slate-700 border-slate-200';
        break;
      case 'In Progress':
        colorClass = 'bg-blue-100 text-blue-700 border-blue-200';
        break;
      case 'In Review':
        colorClass = 'bg-indigo-100 text-indigo-700 border-indigo-200';
        break;
      case 'Done':
        colorClass = 'bg-green-100 text-green-700 border-green-200';
        break;
    }
  }

  return (
    <span
      className={cn(
        'inline-flex items-center px-2 py-0.5 rounded-full text-xs font-semibold border',
        colorClass,
        className
      )}
      {...props}
    >
      {value}
    </span>
  );
};
