import React from 'react';

interface ErrorMessageProps {
  id?: string;
  message?: string;
  className?: string;
}

export function ErrorMessage({
  id,
  message,
  className = '',
}: ErrorMessageProps) {
  if (!message) return null;

  return (
    <p
      id={id}
      role="alert"
      className={`text-sm text-red-600 mt-1 ${className}`}
      aria-live="polite"
    >
      {message}
    </p>
  );
}

