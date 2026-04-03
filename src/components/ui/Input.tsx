import React from 'react';

interface InputProps extends Omit<React.InputHTMLAttributes<HTMLInputElement>, 'prefix'> {
  label?: string;
  error?: string;
  helperText?: string;
  icon?: React.ReactNode;
}

const Input: React.FC<InputProps> = ({ label, error, helperText, icon, className = '', ...props }) => {
  return (
    <div className={`mb-4 ${className}`}>
      {label && (
        <label className="block text-sm font-medium text-primary-navy mb-1">
          {label}
        </label>
      )}
      <div className="relative">
        {icon && (
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-neutral-gray-500">
            {icon}
          </div>
        )}
        <input
          className={`w-full border border-neutral-gray-300 rounded-sm py-2 px-3 focus:outline-none focus:ring-2 focus:ring-primary-light focus:border-transparent transition-all duration-200 
            ${error ? 'border-error focus:ring-error' : ''} 
            ${icon ? 'pl-10' : ''}`}
          {...props}
        />
      </div>
      {error && (
        <p className="mt-1 text-xs text-error">{error}</p>
      )}
      {helperText && !error && (
        <p className="mt-1 text-xs text-neutral-gray-500">{helperText}</p>
      )}
    </div>
  );
};



export default Input;
