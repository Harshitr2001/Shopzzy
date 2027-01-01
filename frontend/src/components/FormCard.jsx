import { PageTitle } from './PageTitle.jsx';

/** A centred card with one form. onSubmit receives the form element. */
export const FormCard = ({
  title,
  submitLabel,
  isPending,
  onSubmit,
  children,
  footer,
}) => {
  const submit = event => {
    event.preventDefault();
    onSubmit(event.currentTarget);
  };

  return (
    <div className="card form-card">
      <form className="card-body p-4" onSubmit={submit}>
        <PageTitle>{title}</PageTitle>
        {children}
        <button
          type="submit"
          className="btn btn-primary w-100 mt-2"
          disabled={isPending}
        >
          {isPending ? 'Please wait...' : submitLabel}
        </button>
        {footer && (
          <div className="d-flex justify-content-between mt-3 small">
            {footer}
          </div>
        )}
      </form>
    </div>
  );
};
