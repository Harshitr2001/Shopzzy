import { useId } from 'react';

/** A labelled input. Pass as="select" or as="textarea" for the other kinds. */
export const Field = ({ label, hint, as: Control = 'input', ...props }) => {
  const id = useId();
  const className = Control === 'select' ? 'form-select' : 'form-control';
  return (
    <div className="mb-3">
      <label htmlFor={id} className="form-label">
        {label}
      </label>
      <Control
        id={id}
        className={className}
        aria-describedby={hint && `${id}-hint`}
        {...props}
      />
      {hint && (
        <div id={`${id}-hint`} className="form-text">
          {hint}
        </div>
      )}
    </div>
  );
};

export const NewPasswordField = props => (
  <Field
    type="password"
    name="password"
    autoComplete="new-password"
    minLength={8}
    maxLength={72}
    hint="At least 8 characters"
    required
    {...props}
  />
);
