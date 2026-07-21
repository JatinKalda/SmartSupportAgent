import React from 'react';

export default function LoadingSpinner({ size = 'md' }) {
  const sizeClasses = {
    sm: 'w-5 h-5 border-2',
    md: 'w-8 h-8 border-3',
    lg: 'w-12 h-12 border-4',
  };

  return (
    <div className="flex justify-center items-center">
      <div className={`animate-spin rounded-full border-solid border-primary-500/10 border-t-primary-500 ${sizeClasses[size]}`} />
    </div>
  );
}