import { useState } from 'react';

function PasswordInput({ label, ...inputProps }) {
  const [isVisible, setIsVisible] = useState(false);

  return (
    <div className="password-field">
      <label htmlFor={inputProps.id ?? inputProps.name}>
        {label}
        <input
          {...inputProps}
          id={inputProps.id ?? inputProps.name}
          type={isVisible ? 'text' : 'password'}
        />
      </label>
      <button
        type="button"
        className="password-toggle"
        aria-label={isVisible ? 'Hide password' : 'Show password'}
        aria-pressed={isVisible}
        onClick={() => setIsVisible((value) => !value)}
      >
        {isVisible ? 'Hide' : 'Show'}
      </button>
    </div>
  );
}

export default PasswordInput;
