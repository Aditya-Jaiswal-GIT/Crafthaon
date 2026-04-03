import React from 'react';

interface CardProps {
  title?: string;
  children: React.ReactNode;
  className?: string;
  footer?: React.ReactNode;
}

const Card: React.FC<CardProps> = ({ title, children, className = '', footer }) => {
  return (
    <div className={`card ${className}`}>
      {title && (
        <div className="card-header">
          {title}
        </div>
      )}
      <div className="card-body">
        {children}
      </div>
      {footer && (
        <div className="mt-4 pt-4 border-t border-md-outline/20">
          {footer}
        </div>
      )}
    </div>
  );
};

export default Card;
