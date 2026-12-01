import { forwardRef, useState, type InputHTMLAttributes, type SelectHTMLAttributes, type TextareaHTMLAttributes, type ReactNode } from 'react';
import { Eye, EyeOff } from 'lucide-react';
import { cn } from '@/utils';

const baseField =
  'w-full rounded-lg border bg-slate-900/60 text-slate-100 placeholder:text-slate-500 transition-colors focus:outline-none focus:ring-2 focus:ring-accent-500/50 focus:border-accent-500 disabled:opacity-50';

const errorField = 'border-critical/50 focus:ring-critical/30 focus:border-critical';
const normalField = 'border-slate-700';

interface FieldWrapperProps {
  label?: string;
  error?: string;
  hint?: string;
  required?: boolean;
  id?: string;
  children: ReactNode;
}

function FieldWrapper({ label, error, hint, required, id, children }: FieldWrapperProps) {
  return (
    <div className="space-y-1.5">
      {label && (
        <label htmlFor={id} className="block text-sm font-medium text-slate-300">
          {label}
          {required && <span className="ml-0.5 text-critical">*</span>}
        </label>
      )}
      {children}
      {error ? (
        <p className="text-xs text-critical" role="alert">{error}</p>
      ) : hint ? (
        <p className="text-xs text-slate-500">{hint}</p>
      ) : null}
    </div>
  );
}

interface FormInputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  hint?: string;
}

export const FormInput = forwardRef<HTMLInputElement, FormInputProps>(
  ({ label, error, hint, required, className, id, type = 'text', ...rest }, ref) => {
    const [show, setShow] = useState(false);
    const isPassword = type === 'password';
    const inputType = isPassword ? (show ? 'text' : 'password') : type;
    return (
      <FieldWrapper label={label} error={error} hint={hint} required={required} id={id}>
        <div className="relative">
          <input
            ref={ref}
            id={id}
            type={inputType}
            className={cn(baseField, 'px-3.5 py-2.5 text-sm', error ? errorField : normalField, isPassword && 'pr-10', className)}
            aria-invalid={!!error}
            {...rest}
          />
          {isPassword && (
            <button
              type="button"
              onClick={() => setShow((s) => !s)}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-300"
              aria-label={show ? 'Hide password' : 'Show password'}
              tabIndex={-1}
            >
              {show ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </button>
          )}
        </div>
      </FieldWrapper>
    );
  }
);
FormInput.displayName = 'FormInput';

interface FormSelectProps extends SelectHTMLAttributes<HTMLSelectElement> {
  label?: string;
  error?: string;
  hint?: string;
  options: { value: string; label: string }[];
  placeholder?: string;
}

export const FormSelect = forwardRef<HTMLSelectElement, FormSelectProps>(
  ({ label, error, hint, required, className, id, options, placeholder, ...rest }, ref) => {
    return (
      <FieldWrapper label={label} error={error} hint={hint} required={required} id={id}>
        <select
          ref={ref}
          id={id}
          className={cn(baseField, 'px-3.5 py-2.5 text-sm', error ? errorField : normalField, className)}
          aria-invalid={!!error}
          {...rest}
        >
          {placeholder && <option value="">{placeholder}</option>}
          {options.map((o) => (
            <option key={o.value} value={o.value} className="bg-slate-900 text-slate-100">
              {o.label}
            </option>
          ))}
        </select>
      </FieldWrapper>
    );
  }
);
FormSelect.displayName = 'FormSelect';

interface FormTextareaProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: string;
  error?: string;
  hint?: string;
}

export const FormTextarea = forwardRef<HTMLTextAreaElement, FormTextareaProps>(
  ({ label, error, hint, required, className, id, rows = 4, ...rest }, ref) => {
    return (
      <FieldWrapper label={label} error={error} hint={hint} required={required} id={id}>
        <textarea
          ref={ref}
          id={id}
          rows={rows}
          className={cn(baseField, 'px-3.5 py-2.5 text-sm resize-y', error ? errorField : normalField, className)}
          aria-invalid={!!error}
          {...rest}
        />
      </FieldWrapper>
    );
  }
);
FormTextarea.displayName = 'FormTextarea';
