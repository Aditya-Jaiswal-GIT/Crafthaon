import React from 'react';

interface SkeletonProps {
  width?: string | number;
  height?: string | number;
  borderRadius?: string | number;
  className?: string;
  count?: number;
}

const Skeleton: React.FC<SkeletonProps> = ({
  width,
  height,
  borderRadius,
  className = '',
  count = 1,
}) => {
  const items = Array.from({ length: count });

  return (
    <>
      {items.map((_, i) => (
        <div
          key={i}
          className={`skeleton ${className}`}
          style={{
            width: width ?? '100%',
            height: height ?? '1rem',
            borderRadius: borderRadius ?? '0.5rem',
            marginBottom: i < count - 1 ? '0.5rem' : 0,
          }}
        />
      ))}
    </>
  );
};

export default Skeleton;
