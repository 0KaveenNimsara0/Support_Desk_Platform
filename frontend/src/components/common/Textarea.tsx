import React, { forwardRef } from 'react';

interface TextareaProps extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: string;
  error?: string;
  helperText?: string;
}

export const Textarea = forwardRef<HTMLTextAreaElement, TextareaProps>(
  ({ label, error, helperText, id, rows = 4, className = '', ...props }, ref) => {
    const textareaId = id || (label ? label.toLowerCase().replace(/\s+/g, '-') : undefined);

    return (
      <div className="w-full space-y-1.5 text-left">
        {label && (
          <label htmlFor={textareaId} className="block text-xs font-bold text-slate-700 tracking-wide">
            {label}
            {props.required && <span className="text-rose-500 ml-1">*</span>}
          </label>
        )}
        <textarea
          id={textareaId}
          ref={ref}
          rows={rows}
          className={`w-full rounded-2xl border text-xs sm:text-sm transition-all focus:outline-none focus:ring-2 focus:ring-slate-900/10 disabled:bg-slate-50 disabled:text-slate-400 disabled:cursor-not-allowed p-4 ${
            error
              ? 'border-rose-300 text-rose-900 placeholder-rose-300 focus:border-rose-500 bg-rose-50/30'
              : 'border-slate-200 text-slate-900 placeholder-slate-400 focus:border-slate-900 bg-slate-50/70 hover:bg-slate-50 focus:bg-white'
          } ${className}`}
          {...props}
        />
        {error && <p className="text-xs text-rose-600 font-medium pl-1">{error}</p>}
        {helperText && !error && <p className="text-xs text-slate-400 pl-1">{helperText}</p>}
      </div>
    );
  }
);

Textarea.displayName = 'Textarea';
