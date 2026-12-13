import { useState, type InputHTMLAttributes } from 'react'
import { TextField } from '../../../components/ui/TextField'

interface PasswordFieldProps
  extends Omit<InputHTMLAttributes<HTMLInputElement>, 'type'> {
  label: string
  hint?: string
  error?: string
}

export function PasswordField({
  error,
  hint,
  label,
  ...props
}: PasswordFieldProps) {
  const [isVisible, setIsVisible] = useState(false)

  return (
    <div className="password-field">
      <TextField
        {...props}
        className="password-field__input"
        error={error}
        hint={hint}
        label={label}
        type={isVisible ? 'text' : 'password'}
      />
      <button
        aria-label={isVisible ? 'Hide password' : 'Show password'}
        aria-pressed={isVisible}
        className="password-field__toggle"
        onClick={() => setIsVisible((visible) => !visible)}
        type="button"
      >
        {isVisible ? 'Hide' : 'Show'}
      </button>
    </div>
  )
}
