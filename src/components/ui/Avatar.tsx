import React from 'react';
import { cn } from '../../utils/cn';

interface AvatarProps extends React.HTMLAttributes<HTMLDivElement> {
  initials: string;
  colorClass: string;
  size?: 'sm' | 'md' | 'lg';
  stacked?: boolean;
}

export const Avatar: React.FC<AvatarProps> = ({
  initials,
  colorClass,
  size = 'md',
  stacked = false,
  className,
  ...props
}) => {
  const sizeClasses = {
    sm: 'w-6 h-6 text-xs',
    md: 'w-8 h-8 text-sm',
    lg: 'w-10 h-10 text-base',
  };

  return (
    <div
      className={cn(
        'flex items-center justify-center rounded-full text-white font-medium shadow-sm border-2 border-white',
        colorClass,
        sizeClasses[size],
        stacked && '-ml-2 first:ml-0 hover:z-10 transition-transform hover:scale-110 z-0',
        className
      )}
      title={props.title}
      {...props}
    >
      {initials}
    </div>
  );
};
