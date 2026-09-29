import React from 'react';

interface BadgeProps {
  children: React.ReactNode;
  bg?: string;
  text?: string;
  border?: string;
  dotColor?: string;
  size?: 'sm' | 'md';
  className?: string;
}

export const Badge: React.FC<BadgeProps> = ({
  children,
  bg = 'bg-slate-100',
  text = 'text-slate-700',
  border = 'border-slate-200',
  dotColor,
  size = 'md',
  className = '',
}) => {
  const sizeClass = size === 'sm' ? 'px-2 py-0.5 text-xs' : 'px-2.5 py-1 text-xs';

  return (
    <span
      className={`inline-flex items-center gap-1.5 font-medium rounded-full border shadow-2xs ${bg} ${text} ${border} ${sizeClass} ${className}`}
    >
      {dotColor && <span className={`w-1.5 h-1.5 rounded-full shrink-0 ${dotColor}`} />}
      {children}
    </span>
  );
};
