import React, { forwardRef } from 'react';
import InputMask, { InputState } from 'react-input-mask';
import { ErrorMessage } from './ErrorMessage';

interface InputProps
  extends Omit<React.InputHTMLAttributes<HTMLInputElement>, 'mask'> {
  label: string;
  error?: string;
  mask?: string;
  maskChar?: string | null;
}

export const Input = forwardRef<HTMLInputElement, InputProps>(
  (
    {
      label,
      error,
      id,
      mask,
      maskChar = null,
      className = '',
      required,
      ...props
    },
    ref
  ) => {
    const inputId = id || `input-${label.toLowerCase().replace(/\s+/g, '-')}`;
    const errorId = error ? `${inputId}-error` : undefined;

    const baseInputStyles =
      'w-full px-3 py-2.5 border border-gray-300 rounded-input shadow-sm focus-visible-ring focus:border-primary-500 focus:ring-primary-500 disabled:bg-gray-100 disabled:cursor-not-allowed transition-colors duration-200 aria-invalid:border-red-500';

    const inputElement = mask ? (
      // @ts-expect-error
      <InputMask
        inputRef={(el: HTMLInputElement | null) => {
          if (typeof ref === 'function') {
            ref(el);
          } else if (ref) {
            (ref as React.MutableRefObject<HTMLInputElement | null>).current = el;
          }
        }}
        id={inputId}
        name={props.name}
        mask={mask}
        maskChar={maskChar}
        value={props.value ?? ''}
        onChange={props.onChange}
        onBlur={props.onBlur}
        className={`${baseInputStyles} ${error ? 'border-red-500' : ''} ${className}`}
        aria-invalid={error ? 'true' : 'false'}
        aria-describedby={errorId}
        disabled={props.disabled}
        placeholder={props.placeholder}
        type="text"
        autoComplete="postal-code"
      />
    ) : (
      <input
        ref={ref}
        id={inputId}
        className={`${baseInputStyles} ${error ? 'border-red-500' : ''} ${className}`}
        aria-invalid={error ? 'true' : 'false'}
        aria-describedby={errorId}
        required={required}
        {...props}
      />
    );

    return (
      <div className="w-full">
        <label
          htmlFor={inputId}
          className="block text-sm font-medium text-gray-700 mb-1"
        >
          {label}
          {required && <span className="text-red-500 ml-1">*</span>}
        </label>
        {inputElement}
        <ErrorMessage id={errorId} message={error} />
      </div>
    );
  }
);

Input.displayName = 'Input';

