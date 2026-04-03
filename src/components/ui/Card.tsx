import React from 'react';

interface CardProps {
  title?: string;
  children: React.ReactNode;
  className?: string;
  footer?: React.ReactNode;
}

const Card: React.FC<CardProps> = ({ title, children, className = '', footer }) => {
  return (
    <div className={`bg-white border border-neutral-gray-300 rounded-md shadow-sm p-6 ${className}`}>
      {title && (
        <div className="border-b-2 border-neutral-gray-100 pb-3 mb-4 text-lg font-semibold text-primary-navy">
          {title}
        </div>
      )}
      <div className="card-body">
        {children}
      </div>
      {footer && (
        <div className="mt-4 pt-4 border-t border-neutral-gray-100">
          {footer}
        </div>
      )}
    </div>
  );
};

export default Card;
